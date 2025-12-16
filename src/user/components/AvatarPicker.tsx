import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Globe, Smile, Check, Crown, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getPurchasedAvatars, PREMIUM_AVATARS } from '@/user/pages/ShopPage';

interface AvatarPickerProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar?: string | null;
}

// Professional people avatars (using emoji-style representations)
const peopleAvatars = [
  { id: 'person-1', emoji: '👨', label: 'Homme' },
  { id: 'person-2', emoji: '👩', label: 'Femme' },
  { id: 'person-3', emoji: '👦', label: 'Garçon' },
  { id: 'person-4', emoji: '👧', label: 'Fille' },
  { id: 'person-5', emoji: '🧑', label: 'Personne' },
  { id: 'person-6', emoji: '👨‍🎓', label: 'Étudiant' },
  { id: 'person-7', emoji: '👩‍🎓', label: 'Étudiante' },
  { id: 'person-8', emoji: '🧑‍🏫', label: 'Professeur' },
  { id: 'person-9', emoji: '👨‍💻', label: 'Développeur' },
  { id: 'person-10', emoji: '👩‍💻', label: 'Développeuse' },
  { id: 'person-11', emoji: '🧑‍🎨', label: 'Artiste' },
  { id: 'person-12', emoji: '🦸', label: 'Super-héros' },
  { id: 'person-13', emoji: '🦹', label: 'Super-vilain' },
  { id: 'person-14', emoji: '🧙', label: 'Mage' },
  { id: 'person-15', emoji: '🧝', label: 'Elfe' },
  { id: 'person-16', emoji: '🧚', label: 'Fée' },
  { id: 'person-17', emoji: '🥷', label: 'Ninja' },
  { id: 'person-18', emoji: '🤴', label: 'Prince' },
  { id: 'person-19', emoji: '👸', label: 'Princesse' },
  { id: 'person-20', emoji: '🧑‍🚀', label: 'Astronaute' },
];

// Country flags (Africa focus + World)
const countryFlags = [
  { id: 'flag-ne', emoji: '🇳🇪', label: 'Niger' },
  { id: 'flag-ng', emoji: '🇳🇬', label: 'Nigeria' },
  { id: 'flag-ml', emoji: '🇲🇱', label: 'Mali' },
  { id: 'flag-bf', emoji: '🇧🇫', label: 'Burkina Faso' },
  { id: 'flag-td', emoji: '🇹🇩', label: 'Tchad' },
  { id: 'flag-cm', emoji: '🇨🇲', label: 'Cameroun' },
  { id: 'flag-sn', emoji: '🇸🇳', label: 'Sénégal' },
  { id: 'flag-ci', emoji: '🇨🇮', label: 'Côte d\'Ivoire' },
  { id: 'flag-gh', emoji: '🇬🇭', label: 'Ghana' },
  { id: 'flag-za', emoji: '🇿🇦', label: 'Afrique du Sud' },
  { id: 'flag-eg', emoji: '🇪🇬', label: 'Égypte' },
  { id: 'flag-ma', emoji: '🇲🇦', label: 'Maroc' },
  { id: 'flag-dz', emoji: '🇩🇿', label: 'Algérie' },
  { id: 'flag-et', emoji: '🇪🇹', label: 'Éthiopie' },
  { id: 'flag-ke', emoji: '🇰🇪', label: 'Kenya' },
  { id: 'flag-fr', emoji: '🇫🇷', label: 'France' },
  { id: 'flag-us', emoji: '🇺🇸', label: 'États-Unis' },
  { id: 'flag-gb', emoji: '🇬🇧', label: 'Royaume-Uni' },
  { id: 'flag-de', emoji: '🇩🇪', label: 'Allemagne' },
  { id: 'flag-es', emoji: '🇪🇸', label: 'Espagne' },
  { id: 'flag-it', emoji: '🇮🇹', label: 'Italie' },
  { id: 'flag-pt', emoji: '🇵🇹', label: 'Portugal' },
  { id: 'flag-br', emoji: '🇧🇷', label: 'Brésil' },
  { id: 'flag-jp', emoji: '🇯🇵', label: 'Japon' },
  { id: 'flag-cn', emoji: '🇨🇳', label: 'Chine' },
  { id: 'flag-in', emoji: '🇮🇳', label: 'Inde' },
  { id: 'flag-ae', emoji: '🇦🇪', label: 'Émirats' },
  { id: 'flag-sa', emoji: '🇸🇦', label: 'Arabie' },
  { id: 'flag-tr', emoji: '🇹🇷', label: 'Turquie' },
  { id: 'flag-world', emoji: '🌍', label: 'Terre' },
];

// Fun icons / emojis
const funIcons = [
  { id: 'fun-1', emoji: '🦁', label: 'Lion' },
  { id: 'fun-2', emoji: '🐯', label: 'Tigre' },
  { id: 'fun-3', emoji: '🦊', label: 'Renard' },
  { id: 'fun-4', emoji: '🐺', label: 'Loup' },
  { id: 'fun-5', emoji: '🦅', label: 'Aigle' },
  { id: 'fun-6', emoji: '🦉', label: 'Hibou' },
  { id: 'fun-7', emoji: '🐉', label: 'Dragon' },
  { id: 'fun-8', emoji: '🦄', label: 'Licorne' },
  { id: 'fun-9', emoji: '🔥', label: 'Feu' },
  { id: 'fun-10', emoji: '⭐', label: 'Étoile' },
  { id: 'fun-11', emoji: '💎', label: 'Diamant' },
  { id: 'fun-12', emoji: '🏆', label: 'Trophée' },
  { id: 'fun-13', emoji: '🎯', label: 'Cible' },
  { id: 'fun-14', emoji: '🚀', label: 'Fusée' },
  { id: 'fun-15', emoji: '⚡', label: 'Éclair' },
  { id: 'fun-16', emoji: '🌟', label: 'Brillant' },
  { id: 'fun-17', emoji: '🎮', label: 'Jeux' },
  { id: 'fun-18', emoji: '📚', label: 'Livres' },
  { id: 'fun-19', emoji: '🎓', label: 'Diplôme' },
  { id: 'fun-20', emoji: '💪', label: 'Force' },
];

export function AvatarPicker({ isOpen, onClose, currentAvatar }: AvatarPickerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatar || null);
  const [isSaving, setIsSaving] = useState(false);
  const purchasedAvatars = getPurchasedAvatars();

  // Get purchased premium avatars for the premium tab
  const purchasedPremiumAvatars = PREMIUM_AVATARS.filter(a => purchasedAvatars.includes(a.id));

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
      toast.success('Avatar mis à jour!');
      onClose();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setIsSaving(false);
    }
  };

  const renderAvatarGrid = (avatars: typeof peopleAvatars, isPremiumTab = false) => (
    <div className="grid grid-cols-5 gap-3">
      {avatars.map((avatar, index) => (
        <motion.button
          key={avatar.id}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.02, type: 'spring' }}
          whileHover={{ scale: 1.15, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSelectedAvatar(avatar.emoji)}
          className={`relative aspect-square rounded-2xl flex items-center justify-center text-3xl transition-all ${
            selectedAvatar === avatar.emoji
              ? 'bg-gradient-to-br from-primary to-emerald-500 ring-4 ring-primary/50 shadow-lg'
              : isPremiumTab
                ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-300/50 hover:border-purple-400'
                : 'bg-muted hover:bg-muted/80 border border-border/50'
          }`}
        >
          <span className={selectedAvatar === avatar.emoji ? 'drop-shadow-lg' : ''}>{avatar.emoji}</span>
          <AnimatePresence>
            {selectedAvatar === avatar.emoji && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow-lg"
              >
                <Check className="w-3 h-3 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
          {isPremiumTab && (
            <div className="absolute -top-1 -left-1 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <Crown className="w-2.5 h-2.5 text-white" />
            </div>
          )}
        </motion.button>
      ))}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 bg-gradient-to-br from-primary to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg"
            >
              {selectedAvatar ? (
                <span className="text-2xl">{selectedAvatar}</span>
              ) : (
                <User className="w-6 h-6 text-white" />
              )}
            </motion.div>
            <div>
              <span className="block text-lg">Choisir un avatar</span>
              <span className="text-xs font-normal text-muted-foreground">Personnalisez votre profil</span>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="people" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-6 mt-4 grid grid-cols-4">
            <TabsTrigger value="people" className="gap-1.5">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Gens</span>
            </TabsTrigger>
            <TabsTrigger value="flags" className="gap-1.5">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">Pays</span>
            </TabsTrigger>
            <TabsTrigger value="fun" className="gap-1.5">
              <Smile className="w-4 h-4" />
              <span className="hidden sm:inline">Fun</span>
            </TabsTrigger>
            <TabsTrigger value="premium" className="gap-1.5 relative">
              <Crown className="w-4 h-4 text-yellow-500" />
              <span className="hidden sm:inline">VIP</span>
              {purchasedPremiumAvatars.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {purchasedPremiumAvatars.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-y-auto p-6 pt-4">
            <TabsContent value="people" className="mt-0">
              {renderAvatarGrid(peopleAvatars)}
            </TabsContent>
            
            <TabsContent value="flags" className="mt-0">
              {renderAvatarGrid(countryFlags)}
            </TabsContent>
            
            <TabsContent value="fun" className="mt-0">
              {renderAvatarGrid(funIcons)}
            </TabsContent>

            <TabsContent value="premium" className="mt-0">
              {purchasedPremiumAvatars.length > 0 ? (
                renderAvatarGrid(purchasedPremiumAvatars, true)
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Lock className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Aucun avatar premium</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Achetez des avatars premium dans la boutique pour les utiliser ici !
                  </p>
                  <Button
                    variant="outline"
                    onClick={onClose}
                    className="gap-2"
                  >
                    <Crown className="w-4 h-4 text-yellow-500" />
                    Aller à la boutique
                  </Button>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
        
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
