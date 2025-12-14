import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Swords, Brain, AlertCircle, Loader2, RefreshCw, Users, ChevronLeft, Play, ArrowLeft, Timer, Target, Trophy, Shield, Crown, Info, HelpCircle, X } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useFriends } from '@/hooks/useFriends';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function DojoPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showFriendsProgress, setShowFriendsProgress] = useState(false);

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

  // Use centralized useFriends hook
  const { data: friends = [] } = useFriends();

  // Fetch shared courses with friends
  const { data: sharedCourses } = useQuery({
    queryKey: ['shared-courses-dojo', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('course_shares')
        .select('*, user_created_courses(*)')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .eq('status', 'accepted');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch friend progress on shared courses
  const { data: friendProgress } = useQuery({
    queryKey: ['friend-progress-dojo', user?.id],
    queryFn: async () => {
      if (!user || friends.length === 0) return [];
      const friendIds = friends.map(f => f.user_id);
      
      const { data, error } = await supabase
        .from('user_course_progress')
        .select('*')
        .in('user_id', friendIds);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user && friends.length > 0,
  });

  const errorsToReview = errors?.filter(e => 
    new Date(e.next_review_at) <= new Date()
  ) || [];

  const handleHardMode = () => {
    if (errorsToReview.length === 0) {
      toast.info('Aucune erreur à réviser. Continuez vos leçons !');
      return;
    }
    navigate('/app/hard-mode');
  };

  const handleQuickReview = () => {
    navigate('/app/quick-review');
  };

  const getFriendCourseProgress = (friendId: string, courseId: string) => {
    const progress = friendProgress?.find(p => p.user_id === friendId && p.course_id === courseId);
    if (!progress) return 0;
    return progress.total_lessons > 0 
      ? Math.round((progress.lessons_completed / progress.total_lessons) * 100) 
      : 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-background">
      <GameHeader />

      <div className="pt-20 px-4 pb-28 overflow-y-auto" style={{ minHeight: 'calc(100vh - 70px)' }}>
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

        {/* Practice Modes - Row 1 */}
        <div className="grid grid-cols-2 gap-3 mb-3">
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
            transition={{ delay: 0.15 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleQuickReview}
            className="bg-gradient-to-br from-primary to-emerald-600 rounded-2xl p-4 text-white text-left"
          >
            <Swords className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Révision Rapide</h3>
            <p className="text-sm opacity-80">5 questions éclair</p>
          </motion.button>
        </div>

        {/* Practice Modes - Row 2 */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/app/timed-mode')}
            className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-4 text-white text-left"
          >
            <Timer className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Mode Chrono</h3>
            <p className="text-sm opacity-80">Contre la montre</p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/app/daily-challenges')}
            className="bg-gradient-to-br from-amber-500 to-yellow-500 rounded-2xl p-4 text-white text-left"
          >
            <Target className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Défis du Jour</h3>
            <p className="text-sm opacity-80">Objectifs quotidiens</p>
          </motion.button>
        </div>

        {/* Practice Modes - Row 3 */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/app/friend-challenge')}
            className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white text-left"
          >
            <Users className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Défier un Ami</h3>
            <p className="text-sm opacity-80">Défi multi-joueurs</p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/app/boss-battle')}
            className="bg-gradient-to-br from-rose-600 to-pink-600 rounded-2xl p-4 text-white text-left"
          >
            <Shield className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Boss Solo</h3>
            <p className="text-sm opacity-80">Affronter seul</p>
          </motion.button>
        </div>

        {/* Coop Boss Battle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38 }}
          className="relative"
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/30 text-white h-7 w-7"
              >
                <HelpCircle className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-purple-500" />
                  Boss Battle Coop
                </h4>
                <p className="text-sm text-muted-foreground">
                  Créez un boss personnalisé et invitez un ami à le combattre ensemble! 
                  Répondez correctement pour infliger des dégâts au boss. Si vous faites tous les deux des erreurs, le boss gagne!
                </p>
              </div>
            </PopoverContent>
          </Popover>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/app/coop-boss')}
            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-2xl p-4 text-white text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Boss Battle Coop</h3>
              <p className="text-sm opacity-80">Combats un boss avec un ami en temps réel</p>
            </div>
            <Shield className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {/* Dojo Friends Leaderboard Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative mt-3"
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/30 text-white h-7 w-7"
              >
                <HelpCircle className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-indigo-500" />
                  Classement Amis
                </h4>
                <p className="text-sm text-muted-foreground">
                  Gagnez des points Dojo en faisant des exercices (10pts), défis (50pts) et cours d'amis (25pts). 
                  Le top 3 de la semaine gagne des bonus!
                </p>
              </div>
            </PopoverContent>
          </Popover>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/app/dojo-friends-leaderboard')}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl p-4 text-white text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Classement Amis</h3>
              <p className="text-sm opacity-80">Points Dojo entre amis</p>
            </div>
            <Trophy className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {/* Global Dojo Leaderboard Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          className="relative mt-3"
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/30 text-white h-7 w-7"
              >
                <HelpCircle className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-yellow-500" />
                  Classement Global
                </h4>
                <p className="text-sm text-muted-foreground">
                  Comparez-vous à tous les utilisateurs du Dojo! Le classement est basé sur vos performances 
                  dans tous les modes de pratique.
                </p>
              </div>
            </PopoverContent>
          </Popover>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/app/dojo-leaderboard')}
            className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-2xl p-4 text-white text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Crown className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Classement Global</h3>
              <p className="text-sm opacity-80">Top combattants mondial</p>
            </div>
            <Trophy className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {/* Courses with Friends Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="relative mt-3 mb-6"
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/30 text-white h-7 w-7"
              >
                <HelpCircle className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-cyan-500" />
                  Cours avec amis
                </h4>
                <p className="text-sm text-muted-foreground">
                  Créez des cours spécialement pour vos amis et suivez leur progression en temps réel! 
                  Vous gagnez 25 points Dojo par cours d'ami complété.
                </p>
              </div>
            </PopoverContent>
          </Popover>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/app/friend-courses')}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl p-4 text-white text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Cours avec amis</h3>
              <p className="text-sm opacity-80">Créer et voir la progression en temps réel</p>
            </div>
            <ChevronLeft className="w-5 h-5 rotate-180" />
          </motion.button>
        </motion.div>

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

      {/* Friends Progress Modal */}
      <Dialog open={showFriendsProgress} onOpenChange={setShowFriendsProgress}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowFriendsProgress(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Users className="w-5 h-5 text-blue-500" />
              Progression avec amis
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Shared Courses */}
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground mb-3">COURS PARTAGÉS</h3>
              {sharedCourses?.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Aucun cours partagé</p>
                  <p className="text-sm text-muted-foreground">Partagez des cours avec vos amis dans l'onglet Création</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sharedCourses?.map((share: any) => (
                    <motion.div
                      key={share.id}
                      whileTap={{ scale: 0.98 }}
                      className="p-4 bg-muted rounded-xl"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div 
                          className="w-3 h-10 rounded-full" 
                          style={{ backgroundColor: share.user_created_courses?.color || '#10b981' }}
                        />
                        <div className="flex-1">
                          <p className="font-semibold">{share.user_created_courses?.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {share.user_created_courses?.source_language} → {share.user_created_courses?.target_language}
                          </p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => navigate(`/app/practice/${share.course_id}`)}
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Pratiquer
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Friends Progress */}
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground mb-3">PROGRESSION DES AMIS</h3>
              {friends?.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Aucun ami</p>
                  <p className="text-sm text-muted-foreground">Ajoutez des amis depuis votre profil</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {friends?.map((friend: any) => (
                    <motion.div
                      key={friend.user_id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 bg-muted rounded-xl"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={friend.avatar_url} />
                          <AvatarFallback>{friend.display_name?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-semibold">{friend.display_name || 'Anonyme'}</p>
                          <p className="text-sm text-muted-foreground">{friend.xp_total || 0} XP</p>
                        </div>
                      </div>
                      
                      {/* Progress on shared courses */}
                      {sharedCourses?.slice(0, 3).map((share: any) => (
                        <div key={share.id} className="mt-2">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-muted-foreground truncate">{share.user_created_courses?.title}</span>
                            <span className="font-medium">{getFriendCourseProgress(friend.user_id, share.course_id)}%</span>
                          </div>
                          <Progress value={getFriendCourseProgress(friend.user_id, share.course_id)} className="h-1.5" />
                        </div>
                      ))}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <BottomTabBar />
    </div>
  );
}
