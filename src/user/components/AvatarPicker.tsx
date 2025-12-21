import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CHARACTER_AVATARS, AVATAR_CATEGORIES, getAvatarsByCategory } from '@/user/utils/avatarHelpers';

interface AvatarPickerProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar?: string | null;
}

export function AvatarPicker({ isOpen, onClose, currentAvatar }: AvatarPickerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatar || null);
  const [selectedCategory, setSelectedCategory] = useState<string>('men');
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
    return CHARACTER_AVATARS[avatarId]?.src || null;
  };

  const avatarsInCategory = getAvatarsByCategory(selectedCategory);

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
        
        {/* Category tabs */}
        <div className="px-4 pt-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
          {AVATAR_CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-3 gap-3">
            <AnimatePresence mode="popLayout">
              {avatarsInCategory.map((avatar, index) => (
                <motion.button
                  key={avatar.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.03, type: 'spring' }}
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
                    alt="Avatar"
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
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="p-4 border-t bg-background">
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
