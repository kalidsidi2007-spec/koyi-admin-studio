import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Flame, Zap, Medal, Settings, User, LogOut, Star, Sparkles, Target, Loader2 } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useCompletedLessons } from '@/hooks/useLessonProgress';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export default function ProfilePage() {
  const { xp, streak } = useGame();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const completedLessonIds = useCompletedLessons();

  // Fetch user profile from database
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch user badges
  const { data: userBadges } = useQuery({
    queryKey: ['user-badges', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch all badges
  const { data: allBadges } = useQuery({
    queryKey: ['all-badges'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('badges')
        .select('*')
        .eq('is_active', true);
      
      if (error) throw error;
      return data || [];
    },
  });

  const handleSignOut = async () => {
    await signOut();
    localStorage.removeItem('koyi_source_lang');
    localStorage.removeItem('koyi_target_lang');
    localStorage.removeItem('koyi-game-state');
    navigate('/app');
  };

  const earnedBadgeIds = userBadges?.map(ub => ub.badge_id) || [];
  const displayXp = profile?.xp_total || xp;
  const displayStreak = profile?.current_streak || streak;
  const displayLessons = profile?.lessons_completed || completedLessonIds.length;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/10 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background pb-32">
      <GameHeader />

      <div className="pt-20 px-4">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
            <User className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {profile?.display_name || user?.email?.split('@')[0] || 'Apprenant'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {user?.email}
          </p>
          <div className="inline-flex items-center gap-1 mt-2 bg-primary/10 px-3 py-1 rounded-full">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {profile?.league || 'Bronze'}
            </span>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Zap className="w-6 h-6 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayXp}</p>
            <p className="text-xs text-muted-foreground">XP Total</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Flame className="w-6 h-6 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayStreak}</p>
            <p className="text-xs text-muted-foreground">Jours de série</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Target className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayLessons}</p>
            <p className="text-xs text-muted-foreground">Leçons</p>
          </div>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border p-4 mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Medal className="w-5 h-5 text-yellow-500" />
            <h2 className="font-bold text-foreground">Médailles</h2>
            <span className="text-xs text-muted-foreground ml-auto">
              {earnedBadgeIds.length}/{allBadges?.length || 0}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {allBadges?.slice(0, 6).map((badge, index) => {
              const isEarned = earnedBadgeIds.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className={`text-center p-3 rounded-xl ${
                    isEarned
                      ? 'bg-primary/10'
                      : 'bg-muted opacity-50 grayscale'
                  }`}
                >
                  <span className="text-2xl block mb-1">{badge.emoji}</span>
                  <p className="text-xs font-medium truncate">{badge.name}</p>
                </motion.div>
              );
            })}
            {(!allBadges || allBadges.length === 0) && (
              <>
                <div className="text-center p-3 rounded-xl bg-muted opacity-50">
                  <Flame className="w-6 h-6 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs font-medium">Première flamme</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-muted opacity-50">
                  <Target className="w-6 h-6 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs font-medium">Lecteur</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-muted opacity-50">
                  <Star className="w-6 h-6 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs font-medium">Étoile</p>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <Button
            variant="outline"
            onClick={() => navigate('/app/select-language')}
            className="w-full justify-start gap-3 py-6 rounded-2xl"
          >
            <Sparkles className="w-5 h-5" />
            Changer de langue
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 py-6 rounded-2xl"
          >
            <Settings className="w-5 h-5" />
            Paramètres
          </Button>
          <Button
            variant="outline"
            onClick={handleSignOut}
            className="w-full justify-start gap-3 py-6 rounded-2xl text-destructive hover:text-destructive"
          >
            <LogOut className="w-5 h-5" />
            Se déconnecter
          </Button>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}
