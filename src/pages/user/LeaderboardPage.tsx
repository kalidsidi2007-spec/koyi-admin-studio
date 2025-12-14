import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Crown, Flame, User, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const LEAGUES = [
  { name: 'Bronze', color: 'from-amber-600 to-amber-800', bgColor: 'bg-amber-500/10', icon: Medal, minXp: 0 },
  { name: 'Argent', color: 'from-gray-400 to-gray-600', bgColor: 'bg-gray-400/10', icon: Medal, minXp: 1000 },
  { name: 'Or', color: 'from-yellow-400 to-yellow-600', bgColor: 'bg-yellow-400/10', icon: Trophy, minXp: 5000 },
  { name: 'Émeraude', color: 'from-emerald-400 to-emerald-600', bgColor: 'bg-emerald-400/10', icon: Trophy, minXp: 15000 },
  { name: 'Diamant', color: 'from-blue-400 to-purple-600', bgColor: 'bg-blue-400/10', icon: Crown, minXp: 30000 },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { data: users = [], isLoading } = useLeaderboard();
  const [selectedLeague, setSelectedLeague] = useState('Bronze');
  const [hoveredLeague, setHoveredLeague] = useState<string | null>(null);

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
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="rounded-full h-12 w-12 border-b-2 border-primary"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <GameHeader />

      {/* Current User Card */}
      {currentUser && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="mx-4 mt-20 mb-6"
        >
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className={`bg-gradient-to-r ${getUserLeague(currentUser.xp_total || 0).color} rounded-2xl p-4 text-white relative overflow-hidden shadow-xl`}
          >
            {/* Animated background particles */}
            <motion.div
              animate={{
                opacity: [0.1, 0.2, 0.1],
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute top-2 right-2 opacity-20"
            >
              {(() => {
                const LeagueIcon = getUserLeague(currentUser.xp_total || 0).icon;
                return <LeagueIcon className="w-24 h-24" />;
              })()}
            </motion.div>
            
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-4 relative z-10"
            >
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="bg-white/20 rounded-full p-1"
              >
                <Avatar className="h-14 w-14 border-2 border-white">
                  <AvatarImage src={currentUser.avatar_url || undefined} />
                  <AvatarFallback className="bg-white/30">
                    <User className="h-6 w-6 text-white" />
                  </AvatarFallback>
                </Avatar>
              </motion.div>
              <div className="flex-1">
                <p className="font-bold text-lg">{currentUser.display_name || 'Vous'}</p>
                <p className="text-white/80">
                  Rang #{currentUserRank} • {getUserLeague(currentUser.xp_total || 0).name}
                </p>
              </div>
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="text-right"
              >
                <p className="text-2xl font-bold">{(currentUser.xp_total || 0).toLocaleString()}</p>
                <p className="text-sm text-white/80">XP Total</p>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* League Tabs with Animations */}
      <div className="px-4 mb-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
        >
          {LEAGUES.map((league, index) => (
            <motion.button
              key={league.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onHoverStart={() => setHoveredLeague(league.name)}
              onHoverEnd={() => setHoveredLeague(null)}
              onClick={() => setSelectedLeague(league.name)}
              className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 relative overflow-hidden ${
                selectedLeague === league.name
                  ? `bg-gradient-to-r ${league.color} text-white shadow-lg`
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <motion.div
                animate={hoveredLeague === league.name || selectedLeague === league.name ? {
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.2, 1],
                } : {}}
                transition={{ duration: 0.5 }}
              >
                <league.icon className="h-4 w-4" />
              </motion.div>
              {league.name}
              
              {/* Sparkle effect on hover */}
              <AnimatePresence>
                {hoveredLeague === league.name && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    className="absolute -top-1 -right-1"
                  >
                    <Sparkles className="h-3 w-3 text-yellow-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Leaderboard List with Stagger Animation */}
      <div className="px-4 space-y-2">
        <AnimatePresence mode="wait">
          {filteredUsers.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-12"
            >
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Trophy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              </motion.div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucun joueur dans cette ligue
              </h3>
              <p className="text-muted-foreground">
                Soyez le premier à atteindre ce niveau!
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={selectedLeague}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-2"
            >
              {filteredUsers.map((leaderUser, index) => {
                const globalRank = users.findIndex(u => u.id === leaderUser.id) + 1;
                const isCurrentUser = leaderUser.user_id === user?.id;
                
                return (
                  <motion.div
                    key={leaderUser.id}
                    initial={{ opacity: 0, x: -20, y: 10 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: index * 0.05, type: 'spring', stiffness: 200 }}
                    whileHover={{ 
                      scale: 1.02, 
                      x: 5,
                      transition: { duration: 0.2 }
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                      isCurrentUser 
                        ? 'bg-primary/10 border-2 border-primary shadow-md' 
                        : 'bg-card border border-border hover:bg-accent/50 hover:shadow-md'
                    }`}
                  >
                    {/* Rank with animation for top 3 */}
                    <motion.div 
                      className="w-10 flex items-center justify-center"
                      animate={globalRank <= 3 ? {
                        scale: [1, 1.1, 1],
                      } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {getRankIcon(globalRank)}
                    </motion.div>

                    {/* Avatar with glow for current user */}
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`relative ${isCurrentUser ? 'ring-2 ring-primary ring-offset-2 rounded-full' : ''}`}
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={leaderUser.avatar_url || undefined} />
                        <AvatarFallback className="bg-muted">
                          <User className="h-5 w-5 text-muted-foreground" />
                        </AvatarFallback>
                      </Avatar>
                    </motion.div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {leaderUser.display_name || 'Anonyme'}
                        {isCurrentUser && (
                          <motion.span 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-primary ml-2"
                          >
                            (Vous)
                          </motion.span>
                        )}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <motion.span 
                          className="flex items-center gap-1"
                          whileHover={{ scale: 1.1 }}
                        >
                          <Flame className="h-3.5 w-3.5 text-orange-500" />
                          {leaderUser.current_streak || 0}j
                        </motion.span>
                      </div>
                    </div>

                    {/* XP with counter animation */}
                    <motion.div 
                      className="text-right"
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 + 0.1 }}
                    >
                      <motion.p 
                        className="font-bold text-primary"
                        whileHover={{ scale: 1.1 }}
                      >
                        {(leaderUser.xp_total || 0).toLocaleString()}
                      </motion.p>
                      <p className="text-xs text-muted-foreground">XP</p>
                    </motion.div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomTabBar />
    </div>
  );
}