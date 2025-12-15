import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/user/components/GameHeader';
import { BottomTabBar } from '@/user/components/BottomTabBar';
import { useAuth } from '@/hooks/useAuth';
import { useCompletedLessons } from '@/hooks/useLessonProgress';
import { AvatarPicker } from '@/user/components/AvatarPicker';
import { useProfileData } from '@/user/hooks/useProfileData';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Profile components
import { ProfileHeader } from '@/user/components/profile/ProfileHeader';
import { ProfileStats } from '@/user/components/profile/ProfileStats';
import { ProfileBadges } from '@/user/components/profile/ProfileBadges';
import { ProfileQuickActions } from '@/user/components/profile/ProfileQuickActions';
import { ProfileActionButtons } from '@/user/components/profile/ProfileActionButtons';
import { FavoritesModal } from '@/user/components/profile/FavoritesModal';
import { FriendsSearchModal } from '@/user/components/profile/FriendsSearchModal';
import { InvitationsModal } from '@/user/components/profile/InvitationsModal';
import { SharedCoursesModal } from '@/user/components/profile/SharedCoursesModal';
import { FriendsListModal } from '@/user/components/profile/FriendsListModal';
import { ResetProgressModal } from '@/user/components/profile/ResetProgressModal';

export default function ProfilePage() {
  const { xp, streak } = useGame();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const completedLessonIds = useCompletedLessons();

  // Modal states
  const [showFavorites, setShowFavorites] = useState(false);
  const [showSearchFriend, setShowSearchFriend] = useState(false);
  const [showInvitations, setShowInvitations] = useState(false);
  const [showSharedCourses, setShowSharedCourses] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showFriendsList, setShowFriendsList] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Use custom hook for all profile data
  const {
    profile,
    isLoading,
    userBadges,
    allBadges,
    favoriteCourses,
    invitations,
    sharedCourses,
    allUsers,
    friends,
    sendInvitation,
    acceptInvitation,
    rejectInvitation,
    getCourseProgress,
    queryClient,
  } = useProfileData(user?.id);

  // Mark friend invitations as seen when viewing friends list
  useEffect(() => {
    if (showFriendsList) {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  }, [showFriendsList, queryClient]);

  const handleSignOut = async () => {
    await signOut();
    localStorage.removeItem('koyi_source_lang');
    localStorage.removeItem('koyi_target_lang');
    localStorage.removeItem('koyi-game-state');
    navigate('/app');
  };

  const handleResetProgress = async () => {
    if (!user) return;
    setIsResetting(true);

    try {
      // 1. Delete all user_lesson_progress
      await supabase
        .from('user_lesson_progress')
        .delete()
        .eq('user_id', user.id);

      // 2. Delete all user_exercise_errors
      await supabase
        .from('user_exercise_errors')
        .delete()
        .eq('user_id', user.id);

      // 3. Reset user_profiles (XP, lessons_completed, streak)
      await supabase
        .from('user_profiles')
        .update({
          xp_total: 0,
          lessons_completed: 0,
          current_streak: 0,
          longest_streak: 0,
        })
        .eq('user_id', user.id);

      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['lesson-progress'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });

      toast.success('Progression réinitialisée avec succès !');
      setShowResetModal(false);
    } catch (error) {
      console.error('Error resetting progress:', error);
      toast.error('Erreur lors de la réinitialisation');
    } finally {
      setIsResetting(false);
    }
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
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-background">
      <GameHeader />

      <div className="pt-20 px-4 pb-28 overflow-y-auto" style={{ minHeight: 'calc(100vh - 70px)' }}>
        <ProfileHeader
          profile={profile}
          email={user?.email}
          onAvatarClick={() => setShowAvatarPicker(true)}
        />

        <ProfileStats
          xp={displayXp}
          streak={displayStreak}
          lessons={displayLessons}
        />

        <ProfileQuickActions
          favoritesCount={favoriteCourses?.length || 0}
          sharedCoursesCount={sharedCourses?.length || 0}
          onShowFavorites={() => setShowFavorites(true)}
          onShowSharedCourses={() => setShowSharedCourses(true)}
        />

        <ProfileBadges
          allBadges={allBadges}
          earnedBadgeIds={earnedBadgeIds}
        />

        <ProfileActionButtons
          invitationsCount={invitations?.length || 0}
          friendsCount={friends?.length || 0}
          onSearchFriend={() => setShowSearchFriend(true)}
          onShowInvitations={() => setShowInvitations(true)}
          onShowFriendsList={() => setShowFriendsList(true)}
          onChangeLanguage={() => navigate('/app/select-language', { state: { changeLanguage: true } })}
          onResetProgress={() => setShowResetModal(true)}
          onSignOut={handleSignOut}
        />
      </div>

      {/* Modals */}
      <FavoritesModal
        isOpen={showFavorites}
        onClose={() => setShowFavorites(false)}
        favoriteCourses={favoriteCourses || []}
        getCourseProgress={getCourseProgress}
        onNavigate={navigate}
      />

      <FriendsSearchModal
        isOpen={showSearchFriend}
        onClose={() => setShowSearchFriend(false)}
        allUsers={allUsers}
        currentUserId={user?.id}
        onSendInvitation={(userId) => {
          sendInvitation.mutate(userId);
          setShowSearchFriend(false);
        }}
        isSending={sendInvitation.isPending}
      />

      <InvitationsModal
        isOpen={showInvitations}
        onClose={() => setShowInvitations(false)}
        invitations={invitations || []}
        onAccept={(id) => acceptInvitation.mutate(id)}
        onReject={(id) => rejectInvitation.mutate(id)}
      />

      <SharedCoursesModal
        isOpen={showSharedCourses}
        onClose={() => setShowSharedCourses(false)}
        sharedCourses={sharedCourses || []}
        getCourseProgress={getCourseProgress}
        onNavigate={navigate}
      />

      <FriendsListModal
        isOpen={showFriendsList}
        onClose={() => setShowFriendsList(false)}
        friends={friends || []}
        onAddFriend={() => {
          setShowFriendsList(false);
          setShowSearchFriend(true);
        }}
      />

      <AvatarPicker 
        isOpen={showAvatarPicker} 
        onClose={() => setShowAvatarPicker(false)} 
        currentAvatar={profile?.avatar_url}
      />

      <ResetProgressModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleResetProgress}
        isResetting={isResetting}
        xpToLose={profile?.xp_total || 0}
        lessonsToLose={profile?.lessons_completed || 0}
      />

      <BottomTabBar />
    </div>
  );
}
