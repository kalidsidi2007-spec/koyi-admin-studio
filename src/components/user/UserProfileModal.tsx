import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flame, Zap, Medal, Star, User, UserPlus, X, Crown, Sparkles, Target } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: {
    id: string | null;
    user_id: string | null;
    display_name: string | null;
    avatar_url: string | null;
    xp_total: number | null;
    league: string | null;
    current_streak: number | null;
    friend_code: string | null;
  } | null;
}

const LEAGUES = [
  { name: 'bronze', displayName: 'Bronze', color: 'from-amber-600 to-amber-800', icon: Medal, minXp: 0 },
  { name: 'argent', displayName: 'Argent', color: 'from-gray-400 to-gray-600', icon: Medal, minXp: 1000 },
  { name: 'or', displayName: 'Or', color: 'from-yellow-400 to-yellow-600', icon: Trophy, minXp: 5000 },
  { name: 'emeraude', displayName: 'Émeraude', color: 'from-emerald-400 to-emerald-600', icon: Trophy, minXp: 15000 },
  { name: 'diamant', displayName: 'Diamant', color: 'from-blue-400 to-purple-600', icon: Crown, minXp: 30000 },
];

export function UserProfileModal({ isOpen, onClose, userProfile }: UserProfileModalProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const getUserLeague = (xp: number) => {
    for (let i = LEAGUES.length - 1; i >= 0; i--) {
      if (xp >= LEAGUES[i].minXp) return LEAGUES[i];
    }
    return LEAGUES[0];
  };

  const getNextLeague = (xp: number) => {
    const currentIndex = LEAGUES.findIndex(l => xp < l.minXp) - 1;
    if (currentIndex < LEAGUES.length - 1) return LEAGUES[currentIndex + 1];
    return null;
  };

  // Check if already friends
  const { data: friendshipStatus } = useQuery({
    queryKey: ['friendship-status', user?.id, userProfile?.user_id],
    queryFn: async () => {
      if (!user || !userProfile?.user_id) return null;
      
      // Check if already friends
      const { data: friendship } = await supabase
        .from('friends')
        .select('id')
        .or(`and(user_id.eq.${user.id},friend_id.eq.${userProfile.user_id}),and(user_id.eq.${userProfile.user_id},friend_id.eq.${user.id})`)
        .maybeSingle();
      
      if (friendship) return 'friends';
      
      // Check if invitation pending
      const { data: invitation } = await supabase
        .from('friend_invitations')
        .select('id, status')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userProfile.user_id}),and(sender_id.eq.${userProfile.user_id},receiver_id.eq.${user.id})`)
        .eq('status', 'pending')
        .maybeSingle();
      
      if (invitation) return 'pending';
      
      return 'none';
    },
    enabled: !!user && !!userProfile?.user_id && user.id !== userProfile.user_id,
  });

  // Fetch user badges
  const { data: userBadges } = useQuery({
    queryKey: ['public-user-badges', userProfile?.user_id],
    queryFn: async () => {
      if (!userProfile?.user_id) return [];
      const { data } = await supabase
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', userProfile.user_id);
      return data || [];
    },
    enabled: !!userProfile?.user_id,
  });

  const sendInvitation = useMutation({
    mutationFn: async () => {
      if (!user || !userProfile?.user_id) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('friend_invitations')
        .insert({
          sender_id: user.id,
          receiver_id: userProfile.user_id
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Invitation envoyée!');
      queryClient.invalidateQueries({ queryKey: ['friendship-status'] });
    },
    onError: () => {
      toast.error('Erreur lors de l\'envoi');
    }
  });

  if (!userProfile) return null;

  const league = getUserLeague(userProfile.xp_total || 0);
  const nextLeague = getNextLeague(userProfile.xp_total || 0);
  const LeagueIcon = league.icon;
  const xpProgress = nextLeague 
    ? ((userProfile.xp_total || 0) - league.minXp) / (nextLeague.minXp - league.minXp) * 100
    : 100;

  const isOwnProfile = user?.id === userProfile.user_id;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 overflow-hidden bg-gradient-to-b from-background to-muted/30 border-none">
        {/* Header with gradient */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-gradient-to-br ${league.color} p-6 pb-16 relative overflow-hidden`}
        >
          {/* Animated particles */}
          <motion.div
            animate={{
              y: [0, -10, 0],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-4 right-4"
          >
            <Sparkles className="w-16 h-16 text-white/20" />
          </motion.div>
          
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-2 left-2"
          >
            <Star className="w-8 h-8 text-white/10" />
          </motion.div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          
          <div className="text-center relative z-10">
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="inline-flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-white text-xs font-medium mb-4"
            >
              <LeagueIcon className="w-3 h-3" />
              {league.displayName}
            </motion.span>
          </div>
        </motion.div>

        {/* Avatar overlapping */}
        <motion.div
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', delay: 0.1 }}
          className="flex justify-center -mt-14 relative z-20"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -inset-2 rounded-full bg-gradient-to-r from-primary to-accent opacity-50 blur-lg"
            />
            <Avatar className="h-28 w-28 border-4 border-background shadow-2xl relative">
              <AvatarImage src={userProfile.avatar_url || undefined} />
              <AvatarFallback className={`bg-gradient-to-br ${league.color} text-white text-3xl`}>
                {userProfile.display_name?.charAt(0).toUpperCase() || <User className="w-12 h-12" />}
              </AvatarFallback>
            </Avatar>
          </div>
        </motion.div>

        {/* Profile Content */}
        <div className="px-6 pt-4 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-6"
          >
            <h2 className="text-xl font-bold text-foreground">
              {userProfile.display_name || 'Anonyme'}
            </h2>
            <p className="text-sm text-muted-foreground font-mono">
              ID: {userProfile.friend_code || '...'}
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-3 gap-3 mb-6"
          >
            <motion.div 
              whileHover={{ scale: 1.05, y: -2 }}
              className="bg-card rounded-2xl p-4 border shadow-sm text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Zap className="w-6 h-6 text-primary mx-auto mb-1" />
              </motion.div>
              <p className="text-lg font-bold text-foreground">{(userProfile.xp_total || 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.05, y: -2 }}
              className="bg-card rounded-2xl p-4 border shadow-sm text-center"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1" />
              </motion.div>
              <p className="text-lg font-bold text-foreground">{userProfile.current_streak || 0}</p>
              <p className="text-xs text-muted-foreground">Jours</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.05, y: -2 }}
              className="bg-card rounded-2xl p-4 border shadow-sm text-center"
            >
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Medal className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
              </motion.div>
              <p className="text-lg font-bold text-foreground">{userBadges?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Badges</p>
            </motion.div>
          </motion.div>

          {/* XP Progress to next league */}
          {nextLeague && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-6"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span className="flex items-center gap-1">
                  <LeagueIcon className="w-3 h-3" />
                  {league.displayName}
                </span>
                <span className="flex items-center gap-1">
                  <nextLeague.icon className="w-3 h-3" />
                  {nextLeague.displayName}
                </span>
              </div>
              <Progress value={xpProgress} className="h-2" />
              <p className="text-xs text-center text-muted-foreground mt-1">
                {nextLeague.minXp - (userProfile.xp_total || 0)} XP restants
              </p>
            </motion.div>
          )}

          {/* Badges Preview */}
          {userBadges && userBadges.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-6"
            >
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Badges
              </h3>
              <div className="flex gap-2 flex-wrap">
                {userBadges.slice(0, 6).map((ub: any, index: number) => (
                  <motion.div
                    key={ub.id}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.5 + index * 0.1, type: 'spring' }}
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl"
                  >
                    {ub.badges?.emoji || '🏆'}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Action Button */}
          {!isOwnProfile && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              {friendshipStatus === 'friends' ? (
                <Button disabled className="w-full" variant="secondary">
                  <User className="w-4 h-4 mr-2" />
                  Vous êtes amis
                </Button>
              ) : friendshipStatus === 'pending' ? (
                <Button disabled className="w-full" variant="secondary">
                  <Target className="w-4 h-4 mr-2" />
                  Invitation en attente
                </Button>
              ) : (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    onClick={() => sendInvitation.mutate()}
                    className="w-full bg-gradient-to-r from-primary to-emerald-500 hover:opacity-90"
                    disabled={sendInvitation.isPending}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Ajouter en ami
                  </Button>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}