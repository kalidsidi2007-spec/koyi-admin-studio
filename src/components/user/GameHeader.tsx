import { Heart, Gem, Flame, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';

export function GameHeader() {
  const { lives, maxLives, gems, streak } = useGame();
  const targetLang = localStorage.getItem('koyi_target_lang') || 'ha';
  
  const langNames: Record<string, string> = {
    'ha': 'Haoussa',
    'za': 'Zarma', 
    'ta': 'Tamashek',
    'fr': 'Français',
    'en': 'English',
    'ar': 'العربية'
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Language */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          <span className="font-bold text-foreground">{langNames[targetLang]}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          {/* Streak */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-accent/10 px-3 py-1.5 rounded-full"
          >
            <Flame className="w-5 h-5 text-accent" fill="currentColor" />
            <span className="font-bold text-accent">{streak}</span>
          </motion.div>

          {/* Gems */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-blue-500/10 px-3 py-1.5 rounded-full"
          >
            <Gem className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-blue-600">{gems}</span>
          </motion.div>

          {/* Lives */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 bg-destructive/10 px-3 py-1.5 rounded-full"
          >
            <div className="flex">
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < lives ? 'text-destructive' : 'text-muted-foreground/30'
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
