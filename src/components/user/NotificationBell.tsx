import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface NotificationCount {
  friendInvitations: number;
  courseShares: number;
  friendChallenges: number;
  coopBattles: number;
}

export function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [prevCount, setPrevCount] = useState(0);

  // Fetch all notification counts
  const { data: notifications } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async (): Promise<NotificationCount> => {
      if (!user) return { friendInvitations: 0, courseShares: 0, friendChallenges: 0, coopBattles: 0 };
      
      // Friend invitations
      const { count: invCount } = await supabase
        .from('friend_invitations')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('status', 'pending');
      
      // Course shares
      const { count: shareCount } = await supabase
        .from('course_shares')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('status', 'pending');
      
      // Friend challenges
      const { count: challengeCount } = await supabase
        .from('friend_challenges')
        .select('*', { count: 'exact', head: true })
        .eq('challenged_id', user.id)
        .eq('status', 'pending');
      
      // Coop boss battles
      const { count: battleCount } = await supabase
        .from('coop_boss_battles')
        .select('*', { count: 'exact', head: true })
        .eq('partner_id', user.id)
        .eq('status', 'pending');
      
      return {
        friendInvitations: invCount || 0,
        courseShares: shareCount || 0,
        friendChallenges: challengeCount || 0,
        coopBattles: battleCount || 0
      };
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const totalCount = notifications 
    ? notifications.friendInvitations + notifications.courseShares + 
      notifications.friendChallenges + notifications.coopBattles
    : 0;

  // Trigger animation when count increases
  useEffect(() => {
    if (totalCount > prevCount) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 3000);
      return () => clearTimeout(timer);
    }
    setPrevCount(totalCount);
  }, [totalCount, prevCount]);

  // Set up realtime subscriptions for new notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'friend_invitations',
        filter: `receiver_id=eq.${user.id}`
      }, () => setIsAnimating(true))
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'course_shares',
        filter: `receiver_id=eq.${user.id}`
      }, () => setIsAnimating(true))
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'friend_challenges',
        filter: `challenged_id=eq.${user.id}`
      }, () => setIsAnimating(true))
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'coop_boss_battles',
        filter: `partner_id=eq.${user.id}`
      }, () => setIsAnimating(true))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleClick = () => {
    navigate('/app/profile');
  };

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.9 }}
      className="relative p-1.5 rounded-xl bg-muted/50 border border-border/50"
    >
      <motion.div
        animate={isAnimating ? {
          rotate: [0, -15, 15, -15, 15, -10, 10, -5, 5, 0],
          scale: [1, 1.1, 1.1, 1.1, 1.1, 1.05, 1.05, 1, 1, 1]
        } : {}}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      >
        <Bell className="w-4 h-4 text-foreground" />
      </motion.div>
      
      <AnimatePresence>
        {totalCount > 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-destructive rounded-full flex items-center justify-center"
          >
            <motion.span 
              key={totalCount}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[10px] font-bold text-destructive-foreground px-1"
            >
              {totalCount > 9 ? '9+' : totalCount}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Ping animation when animating */}
      <AnimatePresence>
        {isAnimating && totalCount > 0 && (
          <motion.div
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-destructive rounded-full"
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}
