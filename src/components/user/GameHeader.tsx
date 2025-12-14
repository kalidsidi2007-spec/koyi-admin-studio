import { Heart, Gem, Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';

export function GameHeader() {
  const { lives, maxLives, gems, streak } = useGame();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Language Flag */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇳🇪</span>
          <span className="font-bold text-foreground">Hausa</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          {/* Streak */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-orange-100 px-3 py-1.5 rounded-full"
          >
            <Flame className="w-5 h-5 text-accent" fill="currentColor" />
            <span className="font-bold text-accent">{streak}</span>
          </motion.div>

          {/* Gems */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-blue-100 px-3 py-1.5 rounded-full"
          >
            <Gem className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-blue-600">{gems}</span>
          </motion.div>

          {/* Lives */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-red-100 px-3 py-1.5 rounded-full"
          >
            <div className="flex">
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < lives ? 'text-red-500' : 'text-gray-300'
                  }`}
                  fill={i < lives ? 'currentColor' : 'none'}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
