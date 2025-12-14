import { useEffect } from 'react';
import { MotivationalBanner } from './MotivationalBanner';
import { useGameHeaderLogic } from './header/useGameHeaderLogic';
import { HeaderLanguageSection } from './header/HeaderLanguageSection';
import { HeaderStats } from './header/HeaderStats';
import { HeaderXpOverlay } from './header/HeaderXpOverlay';

interface GameHeaderProps {
  onBannerVisibilityChange?: (visible: boolean) => void;
}

export function GameHeader({ onBannerVisibilityChange }: GameHeaderProps) {
  const {
    lives,
    maxLives,
    gems,
    streak,
    xp,
    xpGain,
    showXpAnimation,
    bannerVisible,
    targetLang,
    langNames,
    level,
    handleBannerToggle,
  } = useGameHeaderLogic();

  const onToggle = () => {
    const newValue = handleBannerToggle();
    onBannerVisibilityChange?.(newValue);
  };

  // Notify parent of initial banner state
  useEffect(() => {
    onBannerVisibilityChange?.(bannerVisible);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <MotivationalBanner isVisible={bannerVisible} onToggle={onToggle} />
        
        <div className="flex items-center justify-between px-4 py-3">
          <HeaderLanguageSection 
            targetLang={targetLang}
            langNames={langNames}
            level={level}
          />

          <HeaderStats
            xp={xp}
            xpGain={xpGain}
            showXpAnimation={showXpAnimation}
            streak={streak}
            gems={gems}
            lives={lives}
            maxLives={maxLives}
          />
        </div>
      </header>

      <HeaderXpOverlay 
        showXpAnimation={showXpAnimation} 
        xpGain={xpGain} 
      />
    </>
  );
}
