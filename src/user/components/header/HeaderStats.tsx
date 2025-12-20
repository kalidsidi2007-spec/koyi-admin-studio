import { Heart, Zap, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { NotificationBell } from '../NotificationBell';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

interface HeaderStatsProps {
  xp: number;
  xpGain: number | null;
  showXpAnimation: boolean;
  streak: number;
  gems: number;
  lives: number;
  maxLives: number;
  isStreakValidatedToday: boolean;
}

export function HeaderStats({
  xp,
  xpGain,
  showXpAnimation,
  streak,
  gems,
  lives,
  maxLives,
  isStreakValidatedToday,
}: HeaderStatsProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {/* Theme Toggle */}
      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-8 w-8 rounded-full bg-muted/50"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </motion.div>

      <NotificationBell />
      
      {/* XP with animation */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="flex items-center gap-0.5 sm:gap-1 bg-primary/10 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-full relative"
      >
        <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" fill="currentColor" />
        <motion.span 
          key={xp}
          initial={xpGain ? { scale: 1.3, color: '#10b981' } : false}
          animate={{ scale: 1, color: 'inherit' }}
          className="font-bold text-primary text-xs sm:text-sm"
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

      {/* Lives - Clickable to go to shop */}
      <motion.button
        onClick={() => navigate('/app/shop')}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-0.5 bg-destructive/10 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-full cursor-pointer"
      >
        {Array.from({ length: maxLives }).map((_, i) => (
          <Heart
            key={i}
            className={cn(
              "w-3 h-3 sm:w-3.5 sm:h-3.5",
              i < lives ? 'text-destructive' : 'text-muted-foreground/30'
            )}
            fill={i < lives ? 'currentColor' : 'none'}
          />
        ))}
      </motion.button>
    </div>
  );
}
