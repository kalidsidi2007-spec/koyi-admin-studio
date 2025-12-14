import { useState, useEffect, useRef } from 'react';
import { useGame } from '@/contexts/GameContext';
import { getLevelFromXp } from '../LevelSystem';

export function useGameHeaderLogic() {
  const { lives, maxLives, gems, streak, xp } = useGame();
  const [xpGain, setXpGain] = useState<number | null>(null);
  const [showXpAnimation, setShowXpAnimation] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(() => {
    const saved = localStorage.getItem('koyi_banner_visible');
    return saved === null ? true : saved === 'true';
  });
  const previousXp = useRef(xp);
  
  const targetLang = localStorage.getItem('koyi_target_lang') || 'ha';
  
  const langNames: Record<string, string> = {
    'ha': 'Haoussa',
    'za': 'Zarma', 
    'ta': 'Tamashek',
    'fr': 'Français',
    'en': 'English',
    'ar': 'العربية'
  };

  const level = getLevelFromXp(xp);

  const handleBannerToggle = () => {
    const newValue = !bannerVisible;
    setBannerVisible(newValue);
    localStorage.setItem('koyi_banner_visible', String(newValue));
    return newValue;
  };

  // Detect XP gain
  useEffect(() => {
    if (xp > previousXp.current && previousXp.current > 0) {
      const gain = xp - previousXp.current;
      setXpGain(gain);
      setShowXpAnimation(true);
      
      const timer = setTimeout(() => {
        setShowXpAnimation(false);
        setXpGain(null);
      }, 2500);
      
      return () => clearTimeout(timer);
    }
    previousXp.current = xp;
  }, [xp]);

  return {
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
  };
}
