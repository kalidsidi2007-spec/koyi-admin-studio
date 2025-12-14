import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Stairway } from '@/components/user/Stairway';
import { StreakModal } from '@/components/user/StreakModal';
import { useAuth } from '@/hooks/useAuth';
import { useStreak } from '@/hooks/useStreak';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  
  const { 
    currentStreak, 
    longestStreak, 
    isNewRecord, 
    shouldShowModal, 
    dismissModal,
    isLoading: streakLoading 
  } = useStreak();

  useEffect(() => {
    if (loading) return;
    
    if (!user) {
      navigate('/app', { replace: true });
      return;
    }

    const sourceLang = localStorage.getItem('koyi_source_lang');
    const targetLang = localStorage.getItem('koyi_target_lang');
    
    if (!sourceLang || !targetLang) {
      navigate('/app/select-language', { replace: true });
    } else {
      setIsReady(true);
    }
  }, [user, loading, navigate]);

  if (loading || !isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-green-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate header height based on banner visibility
  const headerHeight = bannerVisible ? 'top-[120px] sm:top-[130px]' : 'top-[60px] sm:top-[70px]';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <GameHeader onBannerVisibilityChange={setBannerVisible} />
      
      {/* Main content area with proper scroll */}
      <main className={`fixed ${headerHeight} left-0 right-0 bottom-[70px] overflow-y-auto transition-all duration-300`}>
        <Stairway />
      </main>
      
      <BottomTabBar />
      
      {/* Daily Streak Modal */}
      <StreakModal
        isOpen={shouldShowModal && !streakLoading}
        onClose={dismissModal}
        currentStreak={currentStreak}
        longestStreak={longestStreak}
        isNewRecord={isNewRecord}
      />
    </div>
  );
}
