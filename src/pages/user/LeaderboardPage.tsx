import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, Flame, ChevronUp, ChevronDown, Minus, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface LeaderboardUser {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  xp_total: number;
  current_streak: number;
  league: string;
  lessons_completed: number;
}

const LEAGUES = [
  { name: 'Bronze', color: 'from-amber-600 to-amber-800', icon: Medal, minXp: 0 },
  { name: 'Argent', color: 'from-gray-400 to-gray-600', icon: Medal, minXp: 1000 },
  { name: 'Or', color: 'from-yellow-400 to-yellow-600', icon: Trophy, minXp: 5000 },
  { name: 'Émeraude', color: 'from-emerald-400 to-emerald-600', icon: Trophy, minXp: 15000 },
  { name: 'Diamant', color: 'from-blue-400 to-purple-600', icon: Crown, minXp: 30000 },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLeague, setSelectedLeague] = useState('Bronze');

  useEffect(() => {
    fetchLeaderboard();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel('leaderboard')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_profiles'
      }, () => {
        fetchLeaderboard();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('xp_total', { ascending: false })
        .limit(100);

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserLeague = (xp: number) => {
    for (let i = LEAGUES.length - 1; i >= 0; i--) {
      if (xp >= LEAGUES[i].minXp) return LEAGUES[i];
    }
    return LEAGUES[0];
  };

  const filteredUsers = users.filter(u => {
    const league = getUserLeague(u.xp_total || 0);
    return league.name === selectedLeague;
  });

  const currentUserRank = users.findIndex(u => u.user_id === user?.id) + 1;
  const currentUser = users.find(u => u.user_id === user?.id);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-muted-foreground">{rank}</span>;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <GameHeader />

      {/* Current User Card */}
      {currentUser && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 mb-6"
        >
          <div className={`bg-gradient-to-r ${getUserLeague(currentUser.xp_total || 0).color} rounded-2xl p-4 text-white relative overflow-hidden`}>
            <div className="absolute top-2 right-2 opacity-20">
              {(() => {
                const LeagueIcon = getUserLeague(currentUser.xp_total || 0).icon;
                return <LeagueIcon className="w-20 h-20" />;
              })()}
            </div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="bg-white/20 rounded-full p-1">
                <Avatar className="h-14 w-14 border-2 border-white">
                  <AvatarImage src={currentUser.avatar_url || undefined} />
                  <AvatarFallback className="bg-white/30">
                    <User className="h-6 w-6 text-white" />
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex-1">
                <p className="font-bold text-lg">{currentUser.display_name || 'Vous'}</p>
                <p className="text-white/80">
                  Rang #{currentUserRank} • {getUserLeague(currentUser.xp_total || 0).name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{(currentUser.xp_total || 0).toLocaleString()}</p>
                <p className="text-sm text-white/80">XP Total</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* League Tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {LEAGUES.map(league => (
            <button
              key={league.name}
              onClick={() => setSelectedLeague(league.name)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                selectedLeague === league.name
                  ? `bg-gradient-to-r ${league.color} text-white shadow-lg`
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <league.icon className="h-4 w-4" />
              {league.name}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="px-4 space-y-2">
        {filteredUsers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Trophy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Aucun joueur dans cette ligue
            </h3>
            <p className="text-muted-foreground">
              Soyez le premier à atteindre ce niveau!
            </p>
          </motion.div>
        ) : (
          filteredUsers.map((leaderUser, index) => {
            const globalRank = users.findIndex(u => u.id === leaderUser.id) + 1;
            const isCurrentUser = leaderUser.user_id === user?.id;
            
            return (
              <motion.div
                key={leaderUser.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                  isCurrentUser 
                    ? 'bg-primary/10 border-2 border-primary' 
                    : 'bg-card border border-border hover:bg-accent/50'
                }`}
              >
                {/* Rank */}
                <div className="w-10 flex items-center justify-center">
                  {getRankIcon(globalRank)}
                </div>

                {/* Avatar */}
                <Avatar className="h-12 w-12">
                  <AvatarImage src={leaderUser.avatar_url || undefined} />
                  <AvatarFallback className="bg-muted">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {leaderUser.display_name || 'Anonyme'}
                    {isCurrentUser && <span className="text-primary ml-2">(Vous)</span>}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-500" />
                      {leaderUser.current_streak || 0}j
                    </span>
                    <span>{leaderUser.lessons_completed || 0} leçons</span>
                  </div>
                </div>

                {/* XP */}
                <div className="text-right">
                  <p className="font-bold text-primary">
                    {(leaderUser.xp_total || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <BottomTabBar />
    </div>
  );
}
