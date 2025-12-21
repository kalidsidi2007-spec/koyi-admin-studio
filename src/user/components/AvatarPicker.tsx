import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Import all avatar images
import avatarTuaregMan from '@/assets/avatars/avatar-tuareg-man.png';
import avatarSaharaMan from '@/assets/avatars/avatar-sahara-man.png';
import avatarBoyBrown from '@/assets/avatars/avatar-boy-brown.png';
import avatarBoyBlue from '@/assets/avatars/avatar-boy-blue.png';
import avatarManBlueCap from '@/assets/avatars/avatar-man-blue-cap.png';
import avatarFulaniMan from '@/assets/avatars/avatar-fulani-man.png';
import avatarWomanBlueHijab from '@/assets/avatars/avatar-woman-blue-hijab.png';
import avatarWomanColorful from '@/assets/avatars/avatar-woman-colorful.png';
import avatarGirlBraids from '@/assets/avatars/avatar-girl-braids.png';
import avatarWomanElegant from '@/assets/avatars/avatar-woman-elegant.png';
import avatarWomanBeige from '@/assets/avatars/avatar-woman-beige.png';
import avatarManBoubou from '@/assets/avatars/avatar-man-boubou.png';

interface AvatarPickerProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar?: string | null;
}

// Character avatars with background colors matching Duolingo style
const characterAvatars = [
  { id: 'tuareg-man', src: avatarTuaregMan, label: 'Tuareg', bgColor: 'from-blue-900 to-blue-700' },
  { id: 'sahara-man', src: avatarSaharaMan, label: 'Sahara', bgColor: 'from-amber-200 to-amber-100' },
  { id: 'boy-brown', src: avatarBoyBrown, label: 'Garçon', bgColor: 'from-orange-200 to-amber-100' },
  { id: 'boy-blue', src: avatarBoyBlue, label: 'Jeune', bgColor: 'from-sky-200 to-blue-100' },
  { id: 'man-blue-cap', src: avatarManBlueCap, label: 'Noble', bgColor: 'from-blue-500 to-blue-400' },
  { id: 'fulani-man', src: avatarFulaniMan, label: 'Peul', bgColor: 'from-red-400 to-orange-300' },
  { id: 'woman-blue-hijab', src: avatarWomanBlueHijab, label: 'Élégante', bgColor: 'from-indigo-500 to-purple-400' },
  { id: 'woman-colorful', src: avatarWomanColorful, label: 'Colorée', bgColor: 'from-yellow-400 to-green-400' },
  { id: 'girl-braids', src: avatarGirlBraids, label: 'Fille', bgColor: 'from-teal-400 to-cyan-300' },
  { id: 'woman-elegant', src: avatarWomanElegant, label: 'Touareg', bgColor: 'from-blue-800 to-indigo-700' },
  { id: 'woman-beige', src: avatarWomanBeige, label: 'Douce', bgColor: 'from-orange-100 to-amber-50' },
  { id: 'man-boubou', src: avatarManBoubou, label: 'Boubou', bgColor: 'from-blue-500 to-cyan-400' },
];

export function AvatarPicker({ isOpen, onClose, currentAvatar }: AvatarPickerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatar || null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!user || !selectedAvatar) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ avatar_url: selectedAvatar })
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      toast.success('Avatar mis à jour!');
      onClose();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setIsSaving(false);
    }
  };

  const getAvatarSrc = (avatarId: string) => {
    const avatar = characterAvatars.find(a => a.id === avatarId);
    return avatar?.src || null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden bg-gradient-to-br from-primary to-emerald-500"
            >
              {selectedAvatar ? (
                <img 
                  src={getAvatarSrc(selectedAvatar) || ''} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-7 h-7 text-white" />
              )}
            </motion.div>
            <div>
              <span className="block text-lg font-bold">Choisir un avatar</span>
              <span className="text-xs font-normal text-muted-foreground">Personnalisez votre profil</span>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-3 gap-4">
            {characterAvatars.map((avatar, index) => (
              <motion.button
                key={avatar.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05, type: 'spring' }}
                whileHover={{ scale: 1.08, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedAvatar(avatar.id)}
                className={`relative aspect-square rounded-2xl overflow-hidden transition-all ${
                  selectedAvatar === avatar.id
                    ? 'ring-4 ring-primary ring-offset-2 ring-offset-background shadow-xl'
                    : 'shadow-md hover:shadow-lg border-2 border-transparent hover:border-primary/30'
                }`}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${avatar.bgColor}`} />
                
                {/* Avatar image */}
                <img 
                  src={avatar.src} 
                  alt={avatar.label}
                  className="relative w-full h-full object-cover object-top"
                />
                
                {/* Selection check */}
                <AnimatePresence>
                  {selectedAvatar === avatar.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1 right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Check className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Label */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                  <span className="text-xs font-medium text-white drop-shadow-lg">{avatar.label}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
        
        <div className="p-6 pt-4 border-t bg-background">
          <Button
            onClick={handleSave}
            disabled={!selectedAvatar || isSaving}
            className="w-full py-6 rounded-2xl font-bold text-lg bg-gradient-to-r from-primary to-emerald-500 hover:opacity-90"
          >
            {isSaving ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
            ) : (
              'Enregistrer'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
