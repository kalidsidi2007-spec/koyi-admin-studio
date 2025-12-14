import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, Flame, Zap, Medal, Settings, User, LogOut, Star, Sparkles, Target, 
  Loader2, Heart, Bookmark, UserPlus, Users, Bell, ChevronRight, Search, 
  Check, X, Play, BookOpen, Mail, Copy, ArrowLeft, Camera
} from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useCompletedLessons } from '@/hooks/useLessonProgress';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { AvatarPicker } from '@/components/user/AvatarPicker';

export default function ProfilePage() {
  const { xp, streak } = useGame();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const completedLessonIds = useCompletedLessons();

  // Modal states
  const [showFavorites, setShowFavorites] = useState(false);
  const [showSearchFriend, setShowSearchFriend] = useState(false);
  const [showInvitations, setShowInvitations] = useState(false);
  const [showSharedCourses, setShowSharedCourses] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showFriendsList, setShowFriendsList] = useState(false);
  const [friendSearch, setFriendSearch] = useState('');

  // Fetch user profile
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

  // Fetch favorite courses
  const { data: favoriteCourses } = useQuery({
    queryKey: ['favorite-courses', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('course_favorites')
        .select('*, user_created_courses(*)')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch friend invitations - now using leaderboard_profiles for sender info
  const { data: invitations } = useQuery({
    queryKey: ['friend-invitations', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('friend_invitations')
        .select('*')
        .eq('receiver_id', user.id)
        .eq('status', 'pending');
      
      if (error) throw error;
      
      // Fetch sender profiles from leaderboard_profiles (publicly accessible)
      const senderIds = data?.map(i => i.sender_id) || [];
      if (senderIds.length === 0) return [];
      
      const { data: profiles } = await supabase
        .from('leaderboard_profiles')
        .select('*')
        .in('user_id', senderIds);
      
      return data?.map(inv => ({
        ...inv,
        sender_profile: profiles?.find(p => p.user_id === inv.sender_id)
      })) || [];
    },
    enabled: !!user,
  });

  // Fetch shared courses (courses shared with me)
  const { data: sharedCourses } = useQuery({
    queryKey: ['shared-courses', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('course_shares')
        .select('*, user_created_courses(*)')
        .eq('receiver_id', user.id)
        .eq('status', 'accepted');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch course progress
  const { data: courseProgress } = useQuery({
    queryKey: ['course-progress', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('user_course_progress')
        .select('*')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch all users for search (using leaderboard_profiles view which is public)
  const { data: allUsers } = useQuery({
    queryKey: ['all-users-search'],
    queryFn: async () => {
      // Use leaderboard_profiles view which has public read access
      const { data, error } = await supabase
        .from('leaderboard_profiles')
        .select('*')
        .limit(100);
      
      if (error) throw error;
      // Cast to include friend_code which is in the view
      return (data || []) as Array<{
        id: string | null;
        user_id: string | null;
        display_name: string | null;
        avatar_url: string | null;
        xp_total: number | null;
        league: string | null;
        current_streak: number | null;
        friend_code?: string | null;
      }>;
    },
  });

  // Fetch friends using leaderboard_profiles for friend details
  const { data: friends } = useQuery({
    queryKey: ['friends', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('friends')
        .select('*')
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);
      
      if (error) throw error;
      
      // Fetch friend profiles using leaderboard_profiles (publicly accessible)
      const friendIds = data?.map(f => f.user_id === user.id ? f.friend_id : f.user_id) || [];
      if (friendIds.length === 0) return [];
      
      const { data: profiles } = await supabase
        .from('leaderboard_profiles')
        .select('*')
        .in('user_id', friendIds);
      
      return profiles || [];
    },
    enabled: !!user,
  });

  // Send friend invitation
  const sendInvitation = useMutation({
    mutationFn: async (receiverId: string) => {
      if (!user) throw new Error('Not authenticated');
      
      // Check if already friends
      const { data: existingFriend } = await supabase
        .from('friends')
        .select('id')
        .or(`and(user_id.eq.${user.id},friend_id.eq.${receiverId}),and(user_id.eq.${receiverId},friend_id.eq.${user.id})`)
        .maybeSingle();
      
      if (existingFriend) {
        throw new Error('Vous êtes déjà amis!');
      }
      
      // Check if invitation already exists (in any direction)
      const { data: existingInvitation } = await supabase
        .from('friend_invitations')
        .select('id, status')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`)
        .in('status', ['pending', 'accepted'])
        .maybeSingle();
      
      if (existingInvitation) {
        throw new Error('Une invitation existe déjà');
      }
      
      const { error } = await supabase
        .from('friend_invitations')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Invitation envoyée!');
      setShowSearchFriend(false);
      queryClient.invalidateQueries({ queryKey: ['friend-invitations'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'envoi');
    }
  });

  // Accept invitation
  const acceptInvitation = useMutation({
    mutationFn: async (invitationId: string) => {
      if (!user) throw new Error('Not authenticated');
      
      // Get invitation
      const { data: invitation } = await supabase
        .from('friend_invitations')
        .select('*')
        .eq('id', invitationId)
        .single();
      
      if (!invitation) throw new Error('Invitation not found');
      
      // Update invitation status
      await supabase
        .from('friend_invitations')
        .update({ status: 'accepted' })
        .eq('id', invitationId);
      
      // Create friendship (both directions)
      await supabase.from('friends').insert([
        { user_id: user.id, friend_id: invitation.sender_id },
        { user_id: invitation.sender_id, friend_id: user.id }
      ]);
    },
    onSuccess: () => {
      toast.success('Ami ajouté!');
      queryClient.invalidateQueries({ queryKey: ['friend-invitations'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    },
    onError: () => {
      toast.error('Erreur');
    }
  });

  // Reject invitation
  const rejectInvitation = useMutation({
    mutationFn: async (invitationId: string) => {
      await supabase
        .from('friend_invitations')
        .update({ status: 'rejected' })
        .eq('id', invitationId);
    },
    onSuccess: () => {
      toast.success('Invitation refusée');
      queryClient.invalidateQueries({ queryKey: ['friend-invitations'] });
    }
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

  const filteredUsers = allUsers?.filter(u => 
    u.user_id !== user?.id &&
    (u.display_name?.toLowerCase().includes(friendSearch.toLowerCase()) ||
     u.user_id?.toLowerCase().includes(friendSearch.toLowerCase()) ||
     u.friend_code?.toLowerCase().includes(friendSearch.toLowerCase()))
  ) || [];

  const getCourseProgress = (courseId: string) => {
    const progress = courseProgress?.find(p => p.course_id === courseId);
    if (!progress) return 0;
    return progress.total_lessons > 0 
      ? Math.round((progress.lessons_completed / progress.total_lessons) * 100) 
      : 0;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/10 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const copyFriendCode = () => {
    if (profile?.friend_code) {
      navigator.clipboard.writeText(profile.friend_code);
      toast.success('Code copié!');
    }
  };

  // Mark friend invitations as seen when viewing friends list
  useEffect(() => {
    if (showFriendsList) {
      // Invalidate notifications to refresh the count
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  }, [showFriendsList, queryClient]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-background">
      <GameHeader />

      <div className="pt-20 px-4 pb-28 overflow-y-auto" style={{ minHeight: 'calc(100vh - 70px)' }}>
        {/* Profile Header - Enhanced */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative mb-8"
        >
          {/* Background decoration */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-3xl"
          />
          
          <div className="text-center relative">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAvatarPicker(true)}
              className="relative inline-block cursor-pointer"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-2 rounded-full border-2 border-dashed border-primary/30"
              />
              <motion.div
                animate={{ 
                  boxShadow: ['0 0 20px 0 rgba(16, 185, 129, 0.3)', '0 0 40px 10px rgba(16, 185, 129, 0.5)', '0 0 20px 0 rgba(16, 185, 129, 0.3)']
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-28 h-28 bg-gradient-to-br from-primary to-emerald-400 rounded-full flex items-center justify-center shadow-2xl"
              >
                {profile?.avatar_url ? (
                  <span className="text-5xl">{profile.avatar_url}</span>
                ) : (
                  <User className="w-14 h-14 text-white" />
                )}
              </motion.div>
              {/* Camera icon overlay */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg border-2 border-background"
              >
                <Camera className="w-4 h-4 text-white" />
              </motion.div>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-bold text-foreground mt-4"
            >
              {profile?.display_name || user?.email?.split('@')[0] || 'Apprenant'}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground text-sm"
            >
              {user?.email}
            </motion.p>
            
            {/* Friend Code - Enhanced */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={copyFriendCode}
              className="mt-3 inline-flex items-center gap-2 bg-gradient-to-r from-muted to-muted/50 px-5 py-2.5 rounded-2xl border border-border/50 shadow-sm"
            >
              <span className="text-xs text-muted-foreground">Mon ID:</span>
              <span className="font-mono font-bold text-foreground tracking-wider">{profile?.friend_code || '...'}</span>
              <Copy className="w-4 h-4 text-primary" />
            </motion.button>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="inline-flex items-center gap-2 mt-3 ml-3 bg-gradient-to-r from-primary/10 to-emerald-500/10 px-4 py-2 rounded-full border border-primary/20"
            >
              <Trophy className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {profile?.league || 'Bronze'}
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Grid - Enhanced with animations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 mb-8"
        >
          <motion.div 
            whileHover={{ scale: 1.05, y: -4 }} 
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Zap className="w-8 h-8 text-primary mx-auto mb-2" />
            </motion.div>
            <motion.p 
              className="text-2xl font-bold text-foreground"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
            >
              {displayXp.toLocaleString()}
            </motion.p>
            <p className="text-xs text-muted-foreground font-medium">XP Total</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ scale: 1.05, y: -4 }} 
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
          >
            <motion.div
              animate={{ 
                rotate: [0, -15, 15, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            </motion.div>
            <motion.p 
              className="text-2xl font-bold text-foreground"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: 'spring' }}
            >
              {displayStreak}
            </motion.p>
            <p className="text-xs text-muted-foreground font-medium">Jours</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ scale: 1.05, y: -4 }} 
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Target className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            </motion.div>
            <motion.p 
              className="text-2xl font-bold text-foreground"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              {displayLessons}
            </motion.p>
            <p className="text-xs text-muted-foreground font-medium">Leçons</p>
          </motion.div>
        </motion.div>

        {/* Quick Actions - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="grid grid-cols-2 gap-3 mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowFavorites(true)}
            className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-3xl p-5 border border-yellow-500/20 text-left shadow-lg flex items-center gap-4"
          >
            <motion.div 
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Bookmark className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <p className="font-bold text-foreground">Favoris</p>
              <p className="text-sm text-muted-foreground">{favoriteCourses?.length || 0} cours</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowSharedCourses(true)}
            className="bg-gradient-to-br from-primary/10 to-emerald-500/10 rounded-3xl p-5 border border-primary/20 text-left shadow-lg flex items-center gap-4"
          >
            <motion.div 
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 bg-gradient-to-br from-primary to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Users className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <p className="font-bold text-foreground">Avec amis</p>
              <p className="text-sm text-muted-foreground">{sharedCourses?.length || 0} cours</p>
            </div>
          </motion.button>
        </motion.div>

        {/* Badges - Enhanced with modern design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-card to-card/50 rounded-3xl border p-6 mb-8 shadow-lg"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-xl flex items-center justify-center shadow-md"
              >
                <Medal className="w-5 h-5 text-white" />
              </motion.div>
              <h2 className="font-bold text-lg text-foreground">Médailles</h2>
            </div>
            <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
              {earnedBadgeIds.length}/{allBadges?.length || 0}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {allBadges?.slice(0, 6).map((badge, index) => {
              const isEarned = earnedBadgeIds.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.4 + index * 0.08, type: 'spring' }}
                  whileHover={{ scale: 1.15, rotate: 10 }}
                  whileTap={{ scale: 0.95 }}
                  className={`text-center p-4 rounded-2xl transition-all ${
                    isEarned
                      ? 'bg-gradient-to-br from-primary/20 to-emerald-500/20 border border-primary/30 shadow-md'
                      : 'bg-muted/50 opacity-40 grayscale'
                  }`}
                >
                  <motion.span 
                    className="text-3xl block mb-2"
                    animate={isEarned ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {badge.emoji}
                  </motion.span>
                  <p className="text-xs font-semibold truncate text-foreground">{badge.name}</p>
                </motion.div>
              );
            })}
            {(!allBadges || allBadges.length === 0) && (
              <>
                <div className="text-center p-4 rounded-2xl bg-muted/50 opacity-40">
                  <Flame className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-xs font-medium">Première flamme</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-muted/50 opacity-40">
                  <Target className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-xs font-medium">Lecteur</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-muted/50 opacity-40">
                  <Star className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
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
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => setShowSearchFriend(true)}
              className="w-full justify-between gap-3 py-6 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <UserPlus className="w-5 h-5 text-primary" />
                Rechercher un ami
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => setShowInvitations(true)}
              className="w-full justify-between gap-3 py-6 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-accent" />
                Invitations
                {(invitations?.length || 0) > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {invitations?.length}
                  </Badge>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => setShowFriendsList(true)}
              className="w-full justify-between gap-3 py-6 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-emerald-500" />
                Mes amis
                {(friends?.length || 0) > 0 && (
                  <Badge className="ml-2 bg-emerald-500">
                    {friends?.length}
                  </Badge>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => navigate('/app/select-language')}
              className="w-full justify-between gap-3 py-6 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5" />
                Changer de langue
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              className="w-full justify-between gap-3 py-6 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5" />
                Paramètres
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="w-full justify-between gap-3 py-6 rounded-2xl text-destructive hover:text-destructive"
            >
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5" />
                Se déconnecter
              </div>
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Favorites Modal */}
      <Dialog open={showFavorites} onOpenChange={setShowFavorites}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowFavorites(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Bookmark className="w-5 h-5 text-yellow-500" />
              Mes Favoris
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {favoriteCourses?.length === 0 ? (
              <div className="text-center py-8">
                <Bookmark className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Aucun cours en favori</p>
              </div>
            ) : (
              favoriteCourses?.map((fav: any) => (
                <motion.div
                  key={fav.id}
                  whileTap={{ scale: 0.98 }}
                  className="p-4 bg-muted rounded-xl flex items-center gap-3"
                >
                  <div 
                    className="w-3 h-12 rounded-full" 
                    style={{ backgroundColor: fav.user_created_courses?.color || '#10b981' }}
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{fav.user_created_courses?.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {fav.user_created_courses?.source_language} → {fav.user_created_courses?.target_language}
                    </p>
                    <Progress value={getCourseProgress(fav.course_id)} className="mt-2 h-1.5" />
                  </div>
                  <Button 
                    size="icon" 
                    variant="ghost"
                    onClick={() => navigate(`/app/practice/${fav.course_id}`)}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Search Friend Modal - Enhanced */}
      <Dialog open={showSearchFriend} onOpenChange={setShowSearchFriend}>
        <DialogContent className="max-h-[85vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-6 pb-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowSearchFriend(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-emerald-500 rounded-xl flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="block">Rechercher un ami</span>
                <span className="text-xs font-normal text-muted-foreground">Par nom ou ID unique</span>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="p-6 space-y-4 flex-1 overflow-hidden flex flex-col">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Entrez un nom ou ID (ex: ABC12345)..."
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                className="pl-12 py-6 rounded-2xl text-base"
              />
            </div>
            
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              {friendSearch ? `${filteredUsers.length} utilisateur(s) trouvé(s)` : `${allUsers?.length || 0} utilisateurs disponibles`}
            </div>
            
            <div className="space-y-3 flex-1 overflow-y-auto pr-2">
              {filteredUsers.length === 0 && friendSearch ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-12"
                >
                  <Search className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground font-medium">Aucun utilisateur trouvé</p>
                  <p className="text-sm text-muted-foreground mt-1">Essayez un autre nom ou ID</p>
                </motion.div>
              ) : (
                (friendSearch ? filteredUsers : (allUsers || []).filter(u => u.user_id !== user?.id).slice(0, 20)).map((u, index) => (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-muted/50 to-transparent border border-border/50 hover:border-primary/30 transition-all"
                  >
                    <motion.div whileHover={{ scale: 1.1, rotate: 5 }}>
                      <Avatar className="h-12 w-12 border-2 border-primary/20">
                        <AvatarImage src={u.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-emerald-500 text-white font-bold">
                          {u.display_name?.[0]?.toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{u.display_name || 'Anonyme'}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono bg-muted px-2 py-0.5 rounded">{u.friend_code || '...'}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Zap className="w-3 h-3 text-primary" />
                          {(u.xp_total || 0).toLocaleString()} XP
                        </span>
                      </div>
                    </div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        size="sm"
                        onClick={() => u.user_id && sendInvitation.mutate(u.user_id)}
                        disabled={sendInvitation.isPending}
                        className="rounded-xl bg-gradient-to-r from-primary to-emerald-500 hover:opacity-90"
                      >
                        <Mail className="w-4 h-4 mr-1" />
                        Inviter
                      </Button>
                    </motion.div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invitations Modal */}
      <Dialog open={showInvitations} onOpenChange={setShowInvitations}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowInvitations(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Bell className="w-5 h-5 text-accent" />
              Invitations
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {invitations?.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Aucune invitation</p>
              </div>
            ) : (
              invitations?.map((inv: any) => (
                <motion.div
                  key={inv.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-4 bg-muted rounded-xl"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={inv.sender_profile?.avatar_url} />
                    <AvatarFallback>{inv.sender_profile?.display_name?.[0] || '?'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{inv.sender_profile?.display_name || 'Anonyme'}</p>
                    <p className="text-sm text-muted-foreground">Veut être votre ami</p>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => acceptInvitation.mutate(inv.id)}
                      className="p-2 bg-primary text-white rounded-full"
                    >
                      <Check className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => rejectInvitation.mutate(inv.id)}
                      className="p-2 bg-destructive text-white rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Shared Courses Modal */}
      <Dialog open={showSharedCourses} onOpenChange={setShowSharedCourses}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowSharedCourses(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Users className="w-5 h-5 text-primary" />
              Cours avec amis
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {sharedCourses?.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Aucun cours partagé</p>
              </div>
            ) : (
              sharedCourses?.map((share: any) => (
                <motion.div
                  key={share.id}
                  whileTap={{ scale: 0.98 }}
                  className="p-4 bg-muted rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-12 rounded-full" 
                      style={{ backgroundColor: share.user_created_courses?.color || '#10b981' }}
                    />
                    <div className="flex-1">
                      <p className="font-semibold">{share.user_created_courses?.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {share.user_created_courses?.source_language} → {share.user_created_courses?.target_language}
                      </p>
                      <Progress value={getCourseProgress(share.course_id)} className="mt-2 h-1.5" />
                    </div>
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => navigate(`/app/practice/${share.course_id}`)}
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Avatar Picker Modal */}
      <AvatarPicker 
        isOpen={showAvatarPicker} 
        onClose={() => setShowAvatarPicker(false)} 
        currentAvatar={profile?.avatar_url}
      />

      {/* Friends List Modal */}
      <Dialog open={showFriendsList} onOpenChange={setShowFriendsList}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowFriendsList(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Users className="w-5 h-5 text-emerald-500" />
              Mes amis ({friends?.length || 0})
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {friends?.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Aucun ami pour le moment</p>
                <Button 
                  className="mt-4"
                  onClick={() => {
                    setShowFriendsList(false);
                    setShowSearchFriend(true);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Ajouter un ami
                </Button>
              </div>
            ) : (
              friends?.map((friend: any) => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-4 bg-gradient-to-r from-muted/50 to-transparent rounded-xl border"
                >
                  <Avatar className="h-12 w-12 border-2 border-emerald-200">
                    <AvatarImage src={friend.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-emerald-600 text-white font-bold">
                      {friend.display_name?.[0]?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{friend.display_name || 'Anonyme'}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono bg-muted px-2 py-0.5 rounded">{friend.friend_code || '...'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-primary" />
                        {(friend.xp_total || 0).toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                    {friend.league || 'Bronze'}
                  </Badge>
                </motion.div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>


      <BottomTabBar />
    </div>
  );
}
