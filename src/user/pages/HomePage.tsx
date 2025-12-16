import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameHeader } from '@/user/components/GameHeader';
import { BottomTabBar } from '@/user/components/BottomTabBar';
import { Stairway } from '@/user/components/Stairway';
import { StreakModal } from '@/user/components/StreakModal';
import { DailyBonusBanner } from '@/user/components/DailyBonusBanner';
import { useAuth } from '@/hooks/useAuth';
import { useStreak } from '@/hooks/useStreak';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [dailyBonusDismissed, setDailyBonusDismissed] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  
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

  // Handle scroll for parallax effect
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    setScrollY(target.scrollTop);
  };

  if (loading || !isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-green-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate header height based on banner visibility
  const headerHeight = bannerVisible ? 130 : 70;

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Parallax Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          transform: `translateY(${scrollY * 0.3}px)`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-100/50 via-green-50/30 to-transparent" />
        <div 
          className="absolute top-20 left-10 w-32 h-32 rounded-full bg-primary/10 blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.2}px)` }}
        />
        <div 
          className="absolute top-40 right-10 w-40 h-40 rounded-full bg-accent/10 blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.15}px)` }}
        />
        <div 
          className="absolute bottom-40 left-1/2 w-60 h-60 rounded-full bg-emerald-200/20 blur-3xl"
          style={{ transform: `translateX(-50%) translateY(${scrollY * 0.1}px)` }}
        />
      </div>

      <GameHeader onBannerVisibilityChange={setBannerVisible} />
      
      {/* Daily Bonus Banner */}
      {!dailyBonusDismissed && (
        <div className="relative z-20" style={{ marginTop: headerHeight }}>
          <DailyBonusBanner onDismiss={() => setDailyBonusDismissed(true)} />
        </div>
      )}
      
      {/* Main content area with proper scroll */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto relative z-10"
        style={{ 
          marginTop: dailyBonusDismissed ? headerHeight : 0,
          marginBottom: 70,
          height: `calc(100vh - ${headerHeight}px - 70px${!dailyBonusDismissed ? ' - 80px' : ''})`
        }}
      >
        <Stairway />
      </div>
      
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
