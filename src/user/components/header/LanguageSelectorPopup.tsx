import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguages } from '@/hooks/useLanguages';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';

// Mapping emoji vers code pays pour les drapeaux
const FLAG_EMOJI_TO_CODE: Record<string, string> = {
  '🇳🇪': 'ne', '🇳🇬': 'ng', '🇧🇫': 'bf', '🇲🇱': 'ml', '🇹🇩': 'td',
  '🇸🇳': 'sn', '🇨🇮': 'ci', '🇨🇲': 'cm', '🇧🇯': 'bj', '🇹🇬': 'tg',
  '🇬🇳': 'gn', '🇬🇭': 'gh', '🇩🇿': 'dz', '🇲🇦': 'ma', '🇫🇷': 'fr',
  '🇬🇧': 'gb', '🇺🇸': 'us', '🇪🇸': 'es', '🇵🇹': 'pt', '🇩🇪': 'de',
  '🇮🇹': 'it', '🇸🇦': 'sa', '🇪🇬': 'eg', '🇨🇳': 'cn', '🇯🇵': 'jp',
  '🇮🇳': 'in', '🇧🇷': 'br', '🇷🇺': 'ru',
};

const getFlagUrl = (emoji: string) => {
  const code = FLAG_EMOJI_TO_CODE[emoji];
  return code ? `https://flagcdn.com/w80/${code}.png` : null;
};

interface LanguageSelectorPopupProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguageCode: string;
}

export function LanguageSelectorPopup({ isOpen, onClose, currentLanguageCode }: LanguageSelectorPopupProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: languages, isLoading } = useLanguages();
  const [switching, setSwitching] = useState<string | null>(null);

  const currentLanguage = languages?.find(l => l.code === currentLanguageCode);
  const activeLanguages = languages?.filter(l => l.is_active) || [];

  const handleSelectLanguage = async (languageCode: string) => {
    if (languageCode === currentLanguageCode || !user) return;
    
    setSwitching(languageCode);
    
    try {
      // Update user language preference
      const { error } = await supabase
        .from('user_language_preferences')
        .update({ target_language: languageCode })
        .eq('user_id', user.id);

      if (error) throw error;

      // Update localStorage
      localStorage.setItem('koyi_target_lang', languageCode);
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['userLanguagePreferences'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      
      onClose();
      
      // Reload page to refresh data
      window.location.reload();
    } catch (error) {
      console.error('Error switching language:', error);
    } finally {
      setSwitching(null);
    }
  };

  const handleAddLanguage = () => {
    onClose();
    navigate('/language-selection?change=true');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            onClick={onClose}
          />
          
          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-20 left-4 right-4 max-w-sm mx-auto bg-card border border-border/50 rounded-2xl shadow-2xl z-[70] overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 px-4 py-3 border-b border-border/30">
              <h3 className="font-semibold text-foreground">Changer de langue</h3>
              <p className="text-xs text-muted-foreground">Sélectionnez la langue que vous apprenez</p>
            </div>

            {/* Current Language */}
            {currentLanguage && (
              <div className="p-3 border-b border-border/30">
                <p className="text-xs text-muted-foreground mb-2">Langue actuelle</p>
                <div className="flex items-center gap-3 bg-primary/10 rounded-xl p-3">
                  {getFlagUrl(currentLanguage.flag_emoji || '') ? (
                    <img 
                      src={getFlagUrl(currentLanguage.flag_emoji || '')!} 
                      alt={currentLanguage.name}
                      className="w-10 h-8 rounded-md object-cover shadow-sm"
                    />
                  ) : (
                    <span className="text-3xl">{currentLanguage.flag_emoji || '🏳️'}</span>
                  )}
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{currentLanguage.name}</p>
                    <p className="text-xs text-muted-foreground uppercase">{currentLanguage.code}</p>
                  </div>
                  <Check className="w-5 h-5 text-primary" />
                </div>
              </div>
            )}

            {/* Other Languages */}
            <div className="max-h-60 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-muted-foreground">
                  Chargement...
                </div>
              ) : activeLanguages.length > 1 ? (
                <div className="p-2 space-y-1">
                  <p className="text-xs text-muted-foreground px-2 py-1">Autres langues</p>
                  {activeLanguages
                    .filter(l => l.code !== currentLanguageCode)
                    .map((language) => (
                      <motion.button
                        key={language.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelectLanguage(language.code)}
                        disabled={switching === language.code}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors disabled:opacity-50"
                      >
                        {getFlagUrl(language.flag_emoji || '') ? (
                          <img 
                            src={getFlagUrl(language.flag_emoji || '')!} 
                            alt={language.name}
                            className="w-8 h-6 rounded object-cover shadow-sm"
                          />
                        ) : (
                          <span className="text-2xl">{language.flag_emoji || '🏳️'}</span>
                        )}
                        <div className="flex-1 text-left">
                          <p className="font-medium text-foreground">{language.name}</p>
                          <p className="text-xs text-muted-foreground uppercase">{language.code}</p>
                        </div>
                        {switching === language.code ? (
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </motion.button>
                    ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  Aucune autre langue disponible
                </div>
              )}
            </div>

            {/* Add Language Button */}
            <div className="p-3 border-t border-border/30">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddLanguage}
                className="w-full flex items-center justify-center gap-2 p-3 bg-primary/10 hover:bg-primary/20 rounded-xl text-primary font-medium transition-colors"
              >
                <Plus className="w-5 h-5" />
                Apprendre une nouvelle langue
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

