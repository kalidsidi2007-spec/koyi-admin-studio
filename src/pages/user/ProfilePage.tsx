import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, Flame, Zap, Medal, Settings, User, LogOut, Star, Sparkles, Target, 
  Loader2, Heart, Bookmark, UserPlus, Users, Bell, ChevronRight, Search, 
  Check, X, Play, BookOpen, Mail, Copy, ArrowLeft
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

  // Fetch friend invitations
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
      
      // Fetch sender profiles
      const senderIds = data?.map(i => i.sender_id) || [];
      if (senderIds.length === 0) return [];
      
      const { data: profiles } = await supabase
        .from('user_profiles')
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
    },
    onError: () => {
      toast.error('Erreur lors de l\'envoi');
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
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-24 h-24 bg-gradient-to-br from-primary to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg"
          >
            <User className="w-12 h-12 text-white" />
          </motion.div>
          <h1 className="text-xl font-bold text-foreground">
            {profile?.display_name || user?.email?.split('@')[0] || 'Apprenant'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {user?.email}
          </p>
          
          {/* Friend Code */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={copyFriendCode}
            className="mt-2 inline-flex items-center gap-2 bg-muted px-4 py-2 rounded-xl"
          >
            <span className="text-xs text-muted-foreground">Mon ID:</span>
            <span className="font-mono font-bold text-foreground">{profile?.friend_code || '...'}</span>
            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          </motion.button>
          
          <div className="inline-flex items-center gap-1 mt-2 bg-primary/10 px-3 py-1 rounded-full ml-2">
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
          <motion.div whileHover={{ scale: 1.05 }} className="bg-card rounded-2xl p-4 border text-center shadow-soft">
            <Zap className="w-6 h-6 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayXp}</p>
            <p className="text-xs text-muted-foreground">XP Total</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="bg-card rounded-2xl p-4 border text-center shadow-soft">
            <Flame className="w-6 h-6 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayStreak}</p>
            <p className="text-xs text-muted-foreground">Jours de série</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="bg-card rounded-2xl p-4 border text-center shadow-soft">
            <Target className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{displayLessons}</p>
            <p className="text-xs text-muted-foreground">Leçons</p>
          </motion.div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-2 gap-3 mb-6"
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFavorites(true)}
            className="bg-card rounded-2xl p-4 border text-left shadow-soft flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center">
              <Bookmark className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Favoris</p>
              <p className="text-xs text-muted-foreground">{favoriteCourses?.length || 0} cours</p>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSharedCourses(true)}
            className="bg-card rounded-2xl p-4 border text-left shadow-soft flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Avec amis</p>
              <p className="text-xs text-muted-foreground">{sharedCourses?.length || 0} cours</p>
            </div>
          </motion.button>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border p-4 mb-6 shadow-soft"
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
                  whileHover={{ scale: 1.1 }}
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

      {/* Search Friend Modal */}
      <Dialog open={showSearchFriend} onOpenChange={setShowSearchFriend}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowSearchFriend(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <UserPlus className="w-5 h-5 text-primary" />
              Rechercher un ami
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Recherchez par nom ou entrez l'ID d'un ami</p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Nom ou ID (ex: ABC12345)..."
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">Aucun utilisateur trouvé</p>
              ) : (
                filteredUsers.map((u) => (
                  <motion.div
                    key={u.id}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={u.avatar_url} />
                      <AvatarFallback>{u.display_name?.[0] || '?'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{u.display_name || 'Anonyme'}</p>
                      <p className="text-xs text-muted-foreground font-mono">{u.friend_code || u.league || 'Bronze'}</p>
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => sendInvitation.mutate(u.user_id)}
                      disabled={sendInvitation.isPending}
                    >
                      <Mail className="w-4 h-4 mr-1" />
                      Inviter
                    </Button>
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

      <BottomTabBar />
    </div>
  );
}
