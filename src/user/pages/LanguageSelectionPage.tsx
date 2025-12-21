import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserLanguages } from '@/hooks/useUserCourses';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import koyiIcon from '@/assets/koyi-icon.png';
import { IakoMascot, IakoReaction } from '@/user/components/IakoMascot';

export default function LanguageSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: dbLanguages, isLoading: languagesLoading } = useUserLanguages();
  
  // Check if we're adding a new language or first time setup
  const isAddingLanguage = location.state?.addLanguage === true;
  const isChangingLanguage = location.state?.changeLanguage === true;
  
  const [step, setStep] = useState<'source' | 'target' | 'level'>('source');
  const [sourceLanguage, setSourceLanguage] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showReaction, setShowReaction] = useState(false);
  const [reactionType, setReactionType] = useState<'nod' | 'bounce'>('nod');
  const [existingLanguages, setExistingLanguages] = useState<string[]>([]);

  const LEVELS = [
    { id: 'débutant', name: 'Débutant', icon: '🌱', desc: 'Je découvre cette langue' },
    { id: 'intermédiaire', name: 'Intermédiaire', icon: '🌿', desc: 'Je connais les bases' },
    { id: 'avancé', name: 'Avancé', icon: '🌳', desc: 'Je suis expérimenté' },
  ];

  // Use database languages or fallback to defaults
  const LANGUAGES = dbLanguages?.map(lang => ({
    code: lang.code,
    name: lang.name,
    icon: lang.flag_emoji || lang.code.toUpperCase().slice(0, 2),
  })) || [
    { code: 'fr', name: 'Français', icon: '🇫🇷' },
    { code: 'en', name: 'English', icon: '🇬🇧' },
    { code: 'ha', name: 'Haoussa', icon: '🇳🇪' },
    { code: 'za', name: 'Zarma', icon: '🇳🇪' },
    { code: 'ta', name: 'Tamashek', icon: '🏜️' },
  ];

  // Fetch user's existing languages and check for redirect
  useEffect(() => {
    const checkExistingPrefs = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from('user_language_preferences')
        .select('target_language, source_language')
        .eq('user_id', user.id);
      
      if (data && data.length > 0) {
        setExistingLanguages(data.map(d => d.target_language));
        
        // Only redirect if NOT adding/changing language AND state is not set
        // Check location.state directly to avoid timing issues
        const locationState = location.state as { addLanguage?: boolean; changeLanguage?: boolean } | null;
        const shouldRedirect = !locationState?.addLanguage && !locationState?.changeLanguage;
        
        if (shouldRedirect) {
          // Use the first language preference found
          const firstPref = data[0];
          localStorage.setItem('koyi_source_lang', firstPref.source_language);
          localStorage.setItem('koyi_target_lang', firstPref.target_language);
          navigate('/app/home');
        }
      }
    };
    checkExistingPrefs();
  }, [user, navigate, location.state]);

  const handleSourceSelect = (code: string) => {
    setSourceLanguage(code);
    // Trigger Iako reaction
    setReactionType('nod');
    setShowReaction(true);
    setTimeout(() => {
      setShowReaction(false);
      setStep('target');
    }, 600);
  };

  const handleTargetSelect = (code: string) => {
    if (code === sourceLanguage) {
      toast.error('Veuillez choisir une langue différente');
      return;
    }
    
    // Check if user already learns this language
    if (existingLanguages.includes(code)) {
      toast.error('Vous apprenez déjà cette langue !');
      return;
    }
    
    setTargetLanguage(code);
    // Trigger Iako reaction
    setReactionType('bounce');
    setShowReaction(true);
    setTimeout(() => {
      setShowReaction(false);
      setStep('level');
    }, 600);
  };

  const handleLevelSelect = async (selectedLevel: string) => {
    setLevel(selectedLevel);
    setIsLoading(true);

    try {
      if (user) {
        if (isAddingLanguage) {
          // ADD new language (don't delete existing ones)
          const { error: insertError } = await supabase
            .from('user_language_preferences')
            .insert({
              user_id: user.id,
              source_language: sourceLanguage!,
              target_language: targetLanguage!,
              level: selectedLevel,
            });

          if (insertError) {
            console.error('Insert error:', insertError);
            throw insertError;
          }
        } else {
          // First time setup OR changing language - replace all
          await supabase
            .from('user_language_preferences')
            .delete()
            .eq('user_id', user.id);

          const { error: insertError } = await supabase
            .from('user_language_preferences')
            .insert({
              user_id: user.id,
              source_language: sourceLanguage!,
              target_language: targetLanguage!,
              level: selectedLevel,
            });

          if (insertError) {
            console.error('Insert error:', insertError);
            throw insertError;
          }
        }

        // Create user profile if it doesn't exist
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (!profile) {
          await supabase
            .from('user_profiles')
            .insert({
              user_id: user.id,
              display_name: user.email?.split('@')[0] || 'Apprenant',
            });
        }
      }

      // Store in localStorage for quick access (use the new language)
      localStorage.setItem('koyi_source_lang', sourceLanguage!);
      localStorage.setItem('koyi_target_lang', targetLanguage!);
      localStorage.setItem('koyi_level', selectedLevel);
      
      // Rafraîchir les listes basées sur la paire de langues
      queryClient.invalidateQueries({ queryKey: ['user-courses'] });
      queryClient.invalidateQueries({ queryKey: ['user-lessons'] });
      queryClient.invalidateQueries({ queryKey: ['userLearnedLanguages'] });
      queryClient.invalidateQueries({ queryKey: ['userLanguagePreferences'] });
      
      toast.success(isAddingLanguage ? 'Nouvelle langue ajoutée !' : 'Préférences enregistrées !');
      navigate('/app/home');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Erreur lors de la sauvegarde');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter languages: remove source language from target, and already learned languages when adding
  const filteredLanguages = step === 'target' 
    ? LANGUAGES.filter(l => l.code !== sourceLanguage && (isAddingLanguage ? !existingLanguages.includes(l.code) : true))
    : LANGUAGES;

  const sourceLang = LANGUAGES.find(l => l.code === sourceLanguage);
  const targetLang = LANGUAGES.find(l => l.code === targetLanguage);

  if (languagesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 text-center relative"
      >
        {/* Back button */}
        {(isAddingLanguage || isChangingLanguage || step !== 'source') && step === 'source' && (
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate(-1)}
            className="absolute left-4 top-6 p-2 rounded-full hover:bg-muted transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-foreground" />
          </motion.button>
        )}
        
        <div className="flex items-center justify-center gap-2 mb-2">
          <img src={koyiIcon} alt="Koyi" className="h-10 w-10 rounded-lg" />
          <h1 className="text-3xl font-bold text-foreground">
            <span className="text-primary">K</span>oyi
          </h1>
        </div>
        <p className="text-muted-foreground">
          {isAddingLanguage ? 'Ajouter une nouvelle langue' : isChangingLanguage ? 'Changer ma langue' : 'Apprenez les langues du Niger'}
        </p>
      </motion.div>

      {/* Progress indicator */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-2 justify-center">
          <div className={`h-2 w-12 rounded-full transition-colors ${step === 'source' ? 'bg-primary' : 'bg-primary/30'}`} />
          <div className={`h-2 w-12 rounded-full transition-colors ${step === 'target' ? 'bg-primary' : step === 'level' ? 'bg-primary/30' : 'bg-muted'}`} />
          <div className={`h-2 w-12 rounded-full transition-colors ${step === 'level' ? 'bg-primary' : 'bg-muted'}`} />
        </div>
      </div>

      {/* Iako with speech bubble */}
      <motion.div 
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="px-6 mb-6"
      >
        <div className="flex items-center gap-4">
          {/* Iako mascot with reactions */}
          <div className="flex-shrink-0">
            {showReaction ? (
              <IakoReaction 
                type={reactionType} 
                size="md" 
                onComplete={() => setShowReaction(false)}
              />
            ) : (
              <IakoMascot 
                mood={step === 'level' ? 'excited' : 'happy'} 
                size="md"
                animate={true}
              />
            )}
          </div>

          {/* Speech bubble */}
          <div className="relative flex-1">
            <div className="bg-foreground/90 dark:bg-foreground/80 rounded-2xl px-4 py-3 shadow-lg">
              {step === 'source' ? (
                <>
                  <h2 className="text-xl font-bold text-background mb-1">
                    Je parle...
                  </h2>
                  <p className="text-background/70 text-sm">
                    Choisissez votre langue maternelle
                  </p>
                </>
              ) : step === 'target' ? (
                <>
                  <h2 className="text-xl font-bold text-background mb-1">
                    {isAddingLanguage ? 'Nouvelle langue à apprendre...' : 'Je veux apprendre...'}
                  </h2>
                  <p className="text-background/70 text-sm flex items-center gap-2">
                    <span className="bg-background/20 px-2 py-0.5 rounded font-bold">{sourceLang?.icon}</span>
                    <span>à partir du {sourceLang?.name}</span>
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-background mb-1">
                    Mon niveau en {targetLang?.name}
                  </h2>
                  <p className="text-background/70 text-sm flex items-center gap-2">
                    <span className="bg-background/20 px-2 py-0.5 rounded font-bold">{sourceLang?.icon}</span>
                    <span>→</span>
                    <span className="bg-background/20 px-2 py-0.5 rounded font-bold">{targetLang?.icon}</span>
                  </p>
                </>
              )}
            </div>
            {/* Speech bubble tail */}
            <div className="absolute top-1/2 -left-2 transform -translate-y-1/2 w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[10px] border-r-foreground/90 dark:border-r-foreground/80" />
          </div>
        </div>
      </motion.div>

      {/* Language List or Level Selection */}
      <div className="flex-1 px-6 overflow-y-auto pb-24">
        {step === 'level' ? (
          <div className="space-y-3">
            {LEVELS.map((lvl, index) => (
              <motion.button
                key={lvl.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleLevelSelect(lvl.id)}
                disabled={isLoading}
                className="w-full bg-card hover:bg-accent/50 border border-border rounded-2xl p-4 flex items-center justify-between transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl">{lvl.icon}</span>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{lvl.name}</p>
                    <p className="text-sm text-muted-foreground">{lvl.desc}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLanguages.map((lang, index) => {
              const isAlreadyLearned = existingLanguages.includes(lang.code) && step === 'target';
              
              return (
                <motion.button
                  key={lang.code}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => step === 'source' ? handleSourceSelect(lang.code) : handleTargetSelect(lang.code)}
                  disabled={isLoading || isAlreadyLearned}
                  className={`w-full bg-card hover:bg-accent/50 border border-border rounded-2xl p-4 flex items-center justify-between transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 ${isAlreadyLearned ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-2xl">{lang.icon}</span>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">{lang.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {isAlreadyLearned ? 'Déjà en cours d\'apprentissage' : lang.code.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Back button for step 2 and 3 */}
      {(step === 'target' || step === 'level') && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-6 right-6"
        >
          <Button
            variant="outline"
            onClick={() => setStep(step === 'level' ? 'target' : 'source')}
            className="w-full rounded-xl h-12"
          >
            ← Retour
          </Button>
        </motion.div>
      )}

      {/* Decorative elements */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="fixed top-20 right-4 opacity-20 pointer-events-none"
      >
        <Sparkles className="h-12 w-12 text-accent" />
      </motion.div>
    </div>
  );
}
