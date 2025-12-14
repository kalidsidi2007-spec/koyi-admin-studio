import { useState, useEffect, useRef } from 'react';
import { Heart, Gem, Flame, Globe, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { LevelBadge, getLevelFromXp } from './LevelSystem';
import { MotivationalBanner } from './MotivationalBanner';
import { NotificationBell } from './NotificationBell';

interface GameHeaderProps {
  onBannerVisibilityChange?: (visible: boolean) => void;
}

export function GameHeader({ onBannerVisibilityChange }: GameHeaderProps) {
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
    onBannerVisibilityChange?.(newValue);
  };

  // Detect XP gain
  useEffect(() => {
    if (xp > previousXp.current && previousXp.current > 0) {
      const gain = xp - previousXp.current;
      setXpGain(gain);
      setShowXpAnimation(true);
      
      // Hide animation after delay
      const timer = setTimeout(() => {
        setShowXpAnimation(false);
        setXpGain(null);
      }, 2500);
      
      return () => clearTimeout(timer);
    }
    previousXp.current = xp;
  }, [xp]);

  // Notify parent of initial banner state
  useEffect(() => {
    onBannerVisibilityChange?.(bannerVisible);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        {/* Motivational Banner */}
        <MotivationalBanner isVisible={bannerVisible} onToggle={handleBannerToggle} />
        
        <div className="flex items-center justify-between px-4 py-3">
          {/* Language & Level */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Globe className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground text-sm">{langNames[targetLang]}</span>
            
            {/* Level Badge */}
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="ml-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ 
                background: `linear-gradient(135deg, ${level.color}, ${level.color}dd)`,
              }}
            >
              {level.level}
            </motion.div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <NotificationBell />
            
            {/* XP with animation */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-1 bg-primary/10 px-2 py-1.5 rounded-full relative"
            >
              <Zap className="w-4 h-4 text-primary" fill="currentColor" />
              <motion.span 
                key={xp}
                initial={xpGain ? { scale: 1.3, color: '#10b981' } : false}
                animate={{ scale: 1, color: 'inherit' }}
                className="font-bold text-primary text-sm"
              >
                {xp}
              </motion.span>
              
              {/* XP Gain Indicator */}
              <AnimatePresence>
                {showXpAnimation && xpGain && (
                  <motion.span
                    initial={{ opacity: 0, y: 0, scale: 0.5 }}
                    animate={{ opacity: 1, y: -25, scale: 1 }}
                    exit={{ opacity: 0, y: -40, scale: 0.5 }}
                    className="absolute -top-1 left-1/2 -translate-x-1/2 text-xs font-bold text-primary whitespace-nowrap"
                  >
                    +{xpGain}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Streak */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-1 bg-accent/10 px-2 py-1.5 rounded-full"
            >
              <Flame className="w-4 h-4 text-accent" fill="currentColor" />
              <span className="font-bold text-accent text-sm">{streak}</span>
            </motion.div>

            {/* Gems */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-1 bg-blue-500/10 px-2 py-1.5 rounded-full"
            >
              <Gem className="w-4 h-4 text-blue-500" />
              <span className="font-bold text-blue-600 text-sm">{gems}</span>
            </motion.div>

            {/* Lives */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-0.5 bg-destructive/10 px-2 py-1.5 rounded-full"
            >
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < lives ? 'text-destructive' : 'text-muted-foreground/30'
                  }`}
                  fill={i < lives ? 'currentColor' : 'none'}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </header>

      {/* Full XP Gain Animation Overlay */}
      <AnimatePresence>
        {showXpAnimation && xpGain && xpGain >= 10 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.5 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.15, 1],
              }}
              transition={{ 
                duration: 0.4, 
                repeat: 2,
                repeatType: "reverse" 
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-emerald-400 text-white px-5 py-2.5 rounded-full shadow-2xl"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 0.3, repeat: 3 }}
              >
                <Zap className="w-5 h-5" fill="currentColor" />
              </motion.div>
              <span className="font-bold text-lg">+{xpGain} XP</span>
            </motion.div>

            {/* Sparkles */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                animate={{ 
                  opacity: 0, 
                  scale: 1,
                  x: (Math.random() - 0.5) * 80,
                  y: (Math.random() - 0.5) * 80
                }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.08 }}
                className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-yellow-400"
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
