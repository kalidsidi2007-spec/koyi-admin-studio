import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: 'Enregistrement...',
        description: 'Parlez maintenant.',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'accéder au microphone.',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      toast({
        title: 'Enregistrement terminé',
        description: 'Vous pouvez écouter ou uploader l\'audio.',
      });
    }
  }, [isRecording, toast]);

  const uploadAudio = useCallback(async (fileName?: string): Promise<string | null> => {
    if (!audioBlob) {
      toast({
        title: 'Erreur',
        description: 'Aucun audio à uploader.',
        variant: 'destructive',
      });
      return null;
    }

    setIsUploading(true);
    
    try {
      const finalFileName = fileName || `audio_${Date.now()}.webm`;
      
      const { data, error } = await supabase.storage
        .from('audio-files')
        .upload(finalFileName, audioBlob, {
          contentType: 'audio/webm',
          upsert: true,
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('audio-files')
        .getPublicUrl(data.path);

      toast({
        title: 'Upload réussi',
        description: 'L\'audio a été enregistré.',
      });

      return publicUrl;
    } catch (error) {
      toast({
        title: 'Erreur d\'upload',
        description: error instanceof Error ? error.message : 'Erreur inconnue',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [audioBlob, toast]);

  const clearRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
  }, [audioUrl]);

  return {
    isRecording,
    audioBlob,
    audioUrl,
    isUploading,
    startRecording,
    stopRecording,
    uploadAudio,
    clearRecording,
  };
}
