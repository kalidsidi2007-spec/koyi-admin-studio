import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  isNewRecord: boolean;
  shouldShowModal: boolean;
}

export function useStreak() {
  const { user } = useAuth();
  const [streakData, setStreakData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    isNewRecord: false,
    shouldShowModal: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    checkAndUpdateStreak();
  }, [user]);

  const checkAndUpdateStreak = async () => {
    if (!user) return;

    try {
      // Fetch current profile
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('current_streak, longest_streak, last_activity_at')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        setIsLoading(false);
        return;
      }

      if (!profile) {
        setIsLoading(false);
        return;
      }

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const lastActivity = profile.last_activity_at ? new Date(profile.last_activity_at) : null;
      const lastActivityDate = lastActivity 
        ? new Date(lastActivity.getFullYear(), lastActivity.getMonth(), lastActivity.getDate())
        : null;

      // Check if already logged in today
      const sessionKey = `streak_shown_${user.id}_${today.toISOString().split('T')[0]}`;
      const alreadyShownToday = localStorage.getItem(sessionKey);

      if (alreadyShownToday) {
        setStreakData({
          currentStreak: profile.current_streak || 0,
          longestStreak: profile.longest_streak || 0,
          isNewRecord: false,
          shouldShowModal: false,
        });
        setIsLoading(false);
        return;
      }

      let newStreak = profile.current_streak || 0;
      let isNewRecord = false;
      let shouldShowModal = false;

      if (!lastActivityDate) {
        // First time user
        newStreak = 1;
        shouldShowModal = true;
      } else {
        const diffTime = today.getTime() - lastActivityDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
          // Same day, don't update streak
          setStreakData({
            currentStreak: profile.current_streak || 0,
            longestStreak: profile.longest_streak || 0,
            isNewRecord: false,
            shouldShowModal: false,
          });
          setIsLoading(false);
          return;
        } else if (diffDays === 1) {
          // Consecutive day - increase streak
          newStreak = (profile.current_streak || 0) + 1;
          shouldShowModal = true;
        } else {
          // Streak broken - reset to 1
          newStreak = 1;
          shouldShowModal = true;
        }
      }

      // Check if new record
      const newLongestStreak = Math.max(newStreak, profile.longest_streak || 0);
      isNewRecord = newStreak > (profile.longest_streak || 0);

      // Update profile
      await supabase
        .from('user_profiles')
        .update({
          current_streak: newStreak,
          longest_streak: newLongestStreak,
          last_activity_at: now.toISOString(),
        })
        .eq('user_id', user.id);

      // Mark as shown today
      localStorage.setItem(sessionKey, 'true');

      setStreakData({
        currentStreak: newStreak,
        longestStreak: newLongestStreak,
        isNewRecord,
        shouldShowModal,
      });
    } catch (err) {
      console.error('Error updating streak:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const dismissModal = () => {
    setStreakData(prev => ({ ...prev, shouldShowModal: false }));
  };

  return {
    ...streakData,
    isLoading,
    dismissModal,
  };
}
