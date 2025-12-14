import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Crown, Medal, Zap, Users, Target, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useFriends } from '@/hooks/useFriends';

interface FriendDojoScore {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  dojo_points: number;
  challenges_completed: number;
  friend_courses_played: number;
  rank: number;
}

export default function DojoFriendsLeaderboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: friends } = useFriends();

  // Get current week start
  const getWeekStart = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    return weekStart.toISOString().split('T')[0];
  };

  // Fetch friends dojo scores
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['dojo-friends-leaderboard', user?.id, friends?.length],
    queryFn: async () => {
      if (!user || !friends) return [];
      
      const weekStart = getWeekStart();
      const friendIds = friends.map(f => f.user_id);
      const allUserIds = [user.id, ...friendIds];
      
      // Get dojo scores for friends
      const { data: dojoScores } = await supabase
        .from('dojo_scores')
        .select('*')
        .eq('week_start', weekStart)
        .in('user_id', allUserIds);
      
      // Get completed challenges count
      const { data: challenges } = await supabase
        .from('dojo_challenges')
        .select('user_id')
        .eq('is_completed', true)
        .gte('challenge_date', weekStart)
        .in('user_id', allUserIds);
      
      // Get friend courses played count
      const { data: coursePlays } = await supabase
        .from('course_plays')
        .select('user_id, course_id')
        .gte('created_at', weekStart)
        .in('user_id', allUserIds);
      
      // Get user profiles
      const { data: profiles } = await supabase
        .from('leaderboard_profiles')
        .select('*')
        .in('user_id', allUserIds);
      
      // Calculate points for each user
      const userScores: FriendDojoScore[] = allUserIds.map(userId => {
        const profile = profiles?.find(p => p.user_id === userId);
        const dojoScore = dojoScores?.find(s => s.user_id === userId);
        const userChallenges = challenges?.filter(c => c.user_id === userId) || [];
        const userCoursePlays = coursePlays?.filter(p => p.user_id === userId) || [];
        
        // Points calculation:
        // - Dojo XP: 1 point per XP
        // - Challenge completed: 50 points
        // - Friend course played: 25 points
        const dojoPoints = (dojoScore?.xp_earned || 0) + 
                          (userChallenges.length * 50) + 
                          (userCoursePlays.length * 25);
        
        return {
          user_id: userId,
          display_name: profile?.display_name || 'Anonyme',
          avatar_url: profile?.avatar_url || null,
          dojo_points: dojoPoints,
          challenges_completed: userChallenges.length,
          friend_courses_played: userCoursePlays.length,
          rank: 0
        };
      });
      
      // Sort by points and assign ranks
      userScores.sort((a, b) => b.dojo_points - a.dojo_points);
      userScores.forEach((score, index) => {
        score.rank = index + 1;
      });
      
      return userScores;
    },
    enabled: !!user && !!friends
  });

  const currentUserScore = leaderboard?.find(l => l.user_id === user?.id);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Medal className="w-6 h-6 text-amber-600" />;
      default: return <span className="w-6 h-6 flex items-center justify-center font-bold text-muted-foreground">{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b px-4 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/app/dojo')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              Classement Amis
            </h1>
            <p className="text-sm text-muted-foreground">Points Dojo cette semaine</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Points Explanation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-100 to-purple-100 rounded-2xl p-4 mb-6"
        >
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-indigo-600" />
            Comment gagner des points
          </h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <Zap className="w-3 h-3" /> XP Dojo = 1 point
            </p>
            <p className="flex items-center gap-2">
              <Target className="w-3 h-3" /> Défi complété = 50 points
            </p>
            <p className="flex items-center gap-2">
              <BookOpen className="w-3 h-3" /> Cours d'ami joué = 25 points
            </p>
          </div>
        </motion.div>

        {/* Current User Position */}
        {currentUserScore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl p-4 mb-6 text-white"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold">#{currentUserScore.rank}</span>
              </div>
              <div className="flex-1">
                <p className="font-bold">Ta position</p>
                <div className="flex items-center gap-3 text-sm">
                  <span className="flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    {currentUserScore.dojo_points} pts
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {currentUserScore.challenges_completed}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {currentUserScore.friend_courses_played}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top 3 Podium */}
        {leaderboard && leaderboard.length >= 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-end justify-center gap-2 mb-8"
          >
            {/* 2nd Place */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              <Avatar className="h-16 w-16 mb-2 border-4 border-gray-400">
                <AvatarImage src={leaderboard[1]?.avatar_url || undefined} />
                <AvatarFallback>{leaderboard[1]?.display_name?.[0] || '2'}</AvatarFallback>
              </Avatar>
              <div className="bg-gray-400 w-20 h-20 rounded-t-xl flex flex-col items-center justify-center text-white">
                <Medal className="w-6 h-6" />
                <span className="font-bold">2</span>
              </div>
              <p className="text-xs mt-1 text-center truncate w-20">{leaderboard[1]?.display_name}</p>
              <p className="text-xs text-indigo-600 font-bold">{leaderboard[1]?.dojo_points} pts</p>
            </motion.div>

            {/* 1st Place */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <Avatar className="h-20 w-20 mb-2 border-4 border-yellow-500">
                <AvatarImage src={leaderboard[0]?.avatar_url || undefined} />
                <AvatarFallback>{leaderboard[0]?.display_name?.[0] || '1'}</AvatarFallback>
              </Avatar>
              <div className="bg-gradient-to-br from-yellow-400 to-amber-500 w-24 h-28 rounded-t-xl flex flex-col items-center justify-center text-white">
                <Crown className="w-8 h-8" />
                <span className="font-bold text-xl">1</span>
              </div>
              <p className="text-sm font-bold mt-1 text-center truncate w-24">{leaderboard[0]?.display_name}</p>
              <p className="text-xs text-indigo-600 font-bold">{leaderboard[0]?.dojo_points} pts</p>
            </motion.div>

            {/* 3rd Place */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <Avatar className="h-14 w-14 mb-2 border-4 border-amber-600">
                <AvatarImage src={leaderboard[2]?.avatar_url || undefined} />
                <AvatarFallback>{leaderboard[2]?.display_name?.[0] || '3'}</AvatarFallback>
              </Avatar>
              <div className="bg-amber-600 w-16 h-16 rounded-t-xl flex flex-col items-center justify-center text-white">
                <Medal className="w-5 h-5" />
                <span className="font-bold">3</span>
              </div>
              <p className="text-xs mt-1 text-center truncate w-16">{leaderboard[2]?.display_name}</p>
              <p className="text-xs text-indigo-600 font-bold">{leaderboard[2]?.dojo_points} pts</p>
            </motion.div>
          </motion.div>
        )}

        {/* Full Leaderboard */}
        <div className="space-y-2">
          {leaderboard?.slice(3).map((entry, index) => (
            <motion.div
              key={entry.user_id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`rounded-xl p-3 flex items-center gap-3 ${
                entry.user_id === user?.id 
                  ? 'bg-indigo-100 border-indigo-300 border' 
                  : 'bg-card border'
              }`}
            >
              {getRankIcon(entry.rank)}
              <Avatar className="h-10 w-10">
                <AvatarImage src={entry.avatar_url || undefined} />
                <AvatarFallback>{entry.display_name?.[0] || '?'}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">{entry.display_name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {entry.challenges_completed}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {entry.friend_courses_played}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 font-bold text-indigo-600">
                <Zap className="w-4 h-4" />
                {entry.dojo_points}
              </div>
            </motion.div>
          ))}

          {(!leaderboard || leaderboard.length === 0) && !isLoading && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun ami</h3>
              <p className="text-muted-foreground mb-4">Ajoute des amis pour comparer tes scores!</p>
              <Button onClick={() => navigate('/app/profile')}>
                Ajouter des amis
              </Button>
            </div>
          )}

          {leaderboard && leaderboard.length === 1 && (
            <div className="text-center py-8 bg-card rounded-xl border">
              <p className="text-muted-foreground">Tu es seul pour l'instant!</p>
              <p className="text-sm">Invite des amis pour rivaliser</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
