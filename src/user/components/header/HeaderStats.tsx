import { Heart, Gem, Flame, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationBell } from '../NotificationBell';

interface HeaderStatsProps {
  xp: number;
  xpGain: number | null;
  showXpAnimation: boolean;
  streak: number;
  gems: number;
  lives: number;
  maxLives: number;
}

export function HeaderStats({
  xp,
  xpGain,
  showXpAnimation,
  streak,
  gems,
  lives,
  maxLives,
}: HeaderStatsProps) {
  return (
    <div className="flex items-center gap-2">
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
  );
}
