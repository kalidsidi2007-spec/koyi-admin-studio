import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

interface GenerateCourseParams {
  courseTitle: string;
  sourceLanguage: string;
  targetLanguage: string;
  level: string;
  contentText: string;
}

export function useGenerateCourse() {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const generateCourse = async (params: GenerateCourseParams): Promise<boolean> => {
    setIsGenerating(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('Vous devez être connecté');
      }

      const { data, error } = await supabase.functions.invoke('generate-course', {
        body: {
          ...params,
          userId: user.id,
        },
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      toast({
        title: 'Cours généré avec succès !',
        description: `${data.lessonsCount} leçons ont été créées avec leurs exercices.`,
      });

      // Invalidate queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['user-courses'] });
      queryClient.invalidateQueries({ queryKey: ['user-lessons'] });

      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur de génération';
      
      toast({
        title: 'Erreur de génération',
        description: message,
        variant: 'destructive',
      });
      
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateCourse,
    isGenerating,
  };
}
