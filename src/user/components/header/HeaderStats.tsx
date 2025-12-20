import { Heart, Gem, Flame, Zap, Check, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { NotificationBell } from '../NotificationBell';
import { cn } from '@/lib/utils';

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

  return (
    <div className="flex items-center gap-1 sm:gap-2">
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

      {/* Streak with validation indicator */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={cn(
          "flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-full relative",
          isStreakValidatedToday 
            ? "bg-accent/20 ring-2 ring-accent/50" 
            : "bg-muted/50"
        )}
      >
        <Flame 
          className={cn(
            "w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all",
            isStreakValidatedToday 
              ? "text-accent" 
              : "text-muted-foreground"
          )} 
          fill={isStreakValidatedToday ? "currentColor" : "none"} 
        />
        <span className={cn(
          "font-bold text-xs sm:text-sm",
          isStreakValidatedToday 
            ? "text-accent" 
            : "text-muted-foreground"
        )}>
          {streak}
        </span>
        
        {/* Validation checkmark */}
        {isStreakValidatedToday && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-primary rounded-full flex items-center justify-center"
          >
            <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-white" strokeWidth={3} />
          </motion.div>
        )}
      </motion.div>

      {/* Gems with Shop button */}
      <motion.button
        onClick={() => navigate('/app/shop')}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-0.5 sm:gap-1 bg-blue-500/10 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-full cursor-pointer"
      >
        <Gem className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" />
        <span className="font-bold text-blue-600 text-xs sm:text-sm">{gems}</span>
        <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-500 ml-0.5 hidden sm:block" />
      </motion.button>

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
