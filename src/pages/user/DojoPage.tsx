import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Swords, Brain, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function DojoPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch user's exercise errors for spaced repetition
  const { data: errors, isLoading, refetch } = useQuery({
    queryKey: ['user-exercise-errors', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('user_exercise_errors')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_mastered', false)
        .order('next_review_at', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const errorsToReview = errors?.filter(e => 
    new Date(e.next_review_at) <= new Date()
  ) || [];

  const handleHardMode = () => {
    if (errorsToReview.length === 0) {
      toast.info('Aucune erreur à réviser. Continuez vos leçons !');
      return;
    }
    // TODO: Navigate to hard mode lesson with errors
    toast.info('Mode difficile - Bientôt disponible !');
  };

  const handleQuickReview = () => {
    toast.info('Révision rapide - Bientôt disponible !');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-background pb-32">
      <GameHeader />

      <div className="pt-20 px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <Swords className="w-6 h-6 text-purple-500" />
            Le Dojo
          </h1>
          <p className="text-muted-foreground">Entraîne-toi et maîtrise tes erreurs</p>
        </motion.div>

        {/* Error Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-card rounded-2xl border p-4 mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Erreurs à réviser</p>
              <p className="text-3xl font-bold text-foreground">{errorsToReview.length}</p>
            </div>
            <div className="flex items-center gap-2">
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <Button variant="ghost" size="icon" onClick={() => refetch()}>
                  <RefreshCw className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
          {errorsToReview.length > 0 && (
            <div className="mt-3 flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-2 rounded-lg">
              <AlertCircle className="w-4 h-4" />
              <span>Des révisions t'attendent !</span>
            </div>
          )}
        </motion.div>

        {/* Practice Modes */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleHardMode}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-4 text-white text-left"
          >
            <Brain className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Hard Mode</h3>
            <p className="text-sm opacity-80">Révise tes {errorsToReview.length} erreurs</p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleQuickReview}
            className="bg-gradient-to-br from-primary to-emerald-600 rounded-2xl p-4 text-white text-left"
          >
            <Swords className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Révision Rapide</h3>
            <p className="text-sm opacity-80">5 questions éclair</p>
          </motion.button>
        </div>

        {/* Recent Errors */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border"
        >
          <div className="p-4 border-b">
            <h2 className="font-bold text-foreground">Erreurs récentes</h2>
          </div>
          <div className="divide-y max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
              </div>
            ) : errors && errors.length > 0 ? (
              errors.slice(0, 5).map((error) => (
                <div key={error.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">
                      Exercice à réviser
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {error.error_count} erreur{(error.error_count || 0) > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(error.next_review_at) <= new Date() ? (
                      <span className="text-primary font-medium">À réviser</span>
                    ) : (
                      `Dans ${Math.ceil((new Date(error.next_review_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))}j`
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p>Aucune erreur enregistrée</p>
                <p className="text-sm">Continue tes leçons !</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}
