import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Globe, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserLanguages } from '@/hooks/useUserCourses';
import { toast } from 'sonner';

export default function LanguageSelectionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: dbLanguages, isLoading: languagesLoading } = useUserLanguages();
  
  const [step, setStep] = useState<'source' | 'target'>('source');
  const [sourceLanguage, setSourceLanguage] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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

  // Check if user already has language preferences
  useEffect(() => {
    const checkExistingPrefs = async () => {
      if (user) {
        const { data } = await supabase
          .from('user_language_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (data) {
          localStorage.setItem('koyi_source_lang', data.source_language);
          localStorage.setItem('koyi_target_lang', data.target_language);
          navigate('/app/home');
        }
      }
    };
    checkExistingPrefs();
  }, [user, navigate]);

  const handleSourceSelect = (code: string) => {
    setSourceLanguage(code);
    setStep('target');
  };

  const handleTargetSelect = async (code: string) => {
    if (code === sourceLanguage) {
      toast.error('Veuillez choisir une langue différente');
      return;
    }
    
    setTargetLanguage(code);
    setIsLoading(true);

    try {
      if (user) {
        // Check if preferences already exist
        const { data: existing } = await supabase
          .from('user_language_preferences')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (existing) {
          await supabase
            .from('user_language_preferences')
            .update({
              source_language: sourceLanguage!,
              target_language: code,
            })
            .eq('user_id', user.id);
        } else {
          await supabase
            .from('user_language_preferences')
            .insert({
              user_id: user.id,
              source_language: sourceLanguage!,
              target_language: code,
            });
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

      // Store in localStorage for quick access
      localStorage.setItem('koyi_source_lang', sourceLanguage!);
      localStorage.setItem('koyi_target_lang', code);
      
      toast.success('Langues sélectionnées !');
      navigate('/app/home');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Erreur lors de la sauvegarde');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredLanguages = step === 'target' 
    ? LANGUAGES.filter(l => l.code !== sourceLanguage)
    : LANGUAGES;

  const sourceLang = LANGUAGES.find(l => l.code === sourceLanguage);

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
        className="p-6 text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <Globe className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">
            <span className="text-primary">K</span>oyi
          </h1>
        </div>
        <p className="text-muted-foreground">Apprenez les langues du Niger</p>
      </motion.div>

      {/* Progress indicator */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-2 justify-center">
          <div className={`h-2 w-16 rounded-full transition-colors ${step === 'source' ? 'bg-primary' : 'bg-primary/30'}`} />
          <div className={`h-2 w-16 rounded-full transition-colors ${step === 'target' ? 'bg-primary' : 'bg-muted'}`} />
        </div>
      </div>

      {/* Title */}
      <motion.div 
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="px-6 mb-6"
      >
        {step === 'source' ? (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Je parle...
            </h2>
            <p className="text-muted-foreground">
              Choisissez votre langue maternelle
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Je veux apprendre...
            </h2>
            <p className="text-muted-foreground flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded font-bold text-sm">{sourceLang?.icon}</span>
              <span>à partir du {sourceLang?.name}</span>
            </p>
          </>
        )}
      </motion.div>

      {/* Language List */}
      <div className="flex-1 px-6 overflow-y-auto pb-24">
        <div className="space-y-3">
          {filteredLanguages.map((lang, index) => (
            <motion.button
              key={lang.code}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => step === 'source' ? handleSourceSelect(lang.code) : handleTargetSelect(lang.code)}
              disabled={isLoading}
              className="w-full bg-card hover:bg-accent/50 border border-border rounded-2xl p-4 flex items-center justify-between transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl">{lang.icon}</span>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">{lang.name}</p>
                  <p className="text-sm text-muted-foreground">{lang.code.toUpperCase()}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Back button for step 2 */}
      {step === 'target' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-6 right-6"
        >
          <Button
            variant="outline"
            onClick={() => setStep('source')}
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
