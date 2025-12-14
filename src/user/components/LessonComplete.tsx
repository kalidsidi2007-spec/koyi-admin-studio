import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Star, Zap, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LessonComplete() {
  const navigate = useNavigate();
  const location = useLocation();
  const { score = 40, xp = 40 } = location.state || {};

  const [displayedXP, setDisplayedXP] = useState(0);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Animate XP counter
    const duration = 1500;
    const steps = 30;
    const increment = xp / steps;
    let current = 0;

    const interval = setInterval(() => {
      current += increment;
      if (current >= xp) {
        setDisplayedXP(xp);
        clearInterval(interval);
      } else {
        setDisplayedXP(Math.floor(current));
      }
    }, duration / steps);

    // Hide confetti after animation
    const timeout = setTimeout(() => setShowConfetti(false), 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [xp]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: -20,
                rotate: 0,
              }}
              animate={{
                y: window.innerHeight + 20,
                rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                delay: Math.random() * 0.5,
                ease: 'linear',
              }}
              className="absolute w-3 h-3 rounded-sm"
              style={{
                backgroundColor: ['#10b981', '#f97316', '#3b82f6', '#eab308'][
                  Math.floor(Math.random() * 4)
                ],
              }}
            />
          ))}
        </div>
      )}

      {/* Trophy */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 0.8 }}
        className="w-32 h-32 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-xl mb-8"
      >
        <Trophy className="w-16 h-16 text-white" />
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-3xl font-bold text-foreground mb-2"
      >
        Leçon terminée !
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-muted-foreground mb-8"
      >
        Tu progresses à merveille 🌟
      </motion.p>

      {/* Stats Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-card rounded-3xl p-6 w-full max-w-sm shadow-xl border mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">XP gagnés</p>
              <p className="text-2xl font-bold text-primary">+{displayedXP}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3].map((star) => (
            <motion.div
              key={star}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8 + star * 0.1, type: 'spring' }}
            >
              <Star
                className="w-10 h-10 text-yellow-400"
                fill="currentColor"
              />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="w-full max-w-sm space-y-3"
      >
        <Button
          onClick={() => navigate('/app')}
          className="w-full py-6 text-lg font-bold rounded-2xl bg-primary hover:bg-primary/90"
        >
          Continuer l'aventure
        </Button>
        
        <Button
          variant="outline"
          onClick={() => navigate('/app/dojo')}
          className="w-full py-6 text-lg font-bold rounded-2xl"
        >
          Pratiquer au Dojo
        </Button>
      </motion.div>
    </div>
  );
}
