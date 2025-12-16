import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gem, Heart, Sparkles, Zap, Clock, Gift, Star, Trophy, Target, Flame, BookOpen, Users, Swords } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/user/components/GameHeader';
import { BottomTabBar } from '@/user/components/BottomTabBar';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// XP Boost state stored in localStorage
const XP_BOOST_KEY = 'koyi-xp-boost';

interface XPBoostState {
  active: boolean;
  expiresAt: number;
}

const getXPBoostState = (): XPBoostState | null => {
  const saved = localStorage.getItem(XP_BOOST_KEY);
  if (saved) {
    const state = JSON.parse(saved) as XPBoostState;
    if (state.active && state.expiresAt > Date.now()) {
      return state;
    }
    // Expired, clean up
    localStorage.removeItem(XP_BOOST_KEY);
  }
  return null;
};

const activateXPBoost = (): boolean => {
  const current = getXPBoostState();
  if (current) return false; // Already active
  
  const state: XPBoostState = {
    active: true,
    expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
  };
  localStorage.setItem(XP_BOOST_KEY, JSON.stringify(state));
  return true;
};

// Export for use in LessonGame
export const isXPBoostActive = (): boolean => {
  const state = getXPBoostState();
  return state?.active ?? false;
};

export const getXPBoostBonus = (): number => {
  return isXPBoostActive() ? 5 : 0;
};

const GEM_EARNING_METHODS = [
  { icon: BookOpen, text: 'Terminer une leçon', gems: '+5', color: 'text-emerald-500' },
  { icon: Target, text: 'Défi quotidien complété', gems: '+10', color: 'text-blue-500' },
  { icon: Flame, text: 'Maintenir sa série (7 jours)', gems: '+15', color: 'text-orange-500' },
  { icon: Trophy, text: 'Gagner un défi contre un ami', gems: '+20', color: 'text-yellow-500' },
  { icon: Swords, text: 'Battre un boss', gems: '+25', color: 'text-red-500' },
  { icon: Star, text: 'Obtenir un badge', gems: '+10', color: 'text-purple-500' },
  { icon: Users, text: 'Inviter un ami', gems: '+30', color: 'text-pink-500' },
];

export default function ShopPage() {
  const { gems, spendGems, refillLives, lives, maxLives } = useGame();
  const [xpBoostActive, setXpBoostActive] = useState(false);
  const [boostTimeRemaining, setBoostTimeRemaining] = useState<string | null>(null);

  // Check XP boost status
  useEffect(() => {
    const checkBoost = () => {
      const state = getXPBoostState();
      if (state) {
        setXpBoostActive(true);
        const remaining = state.expiresAt - Date.now();
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        setBoostTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setXpBoostActive(false);
        setBoostTimeRemaining(null);
      }
    };

    checkBoost();
    const interval = setInterval(checkBoost, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRefillLives = () => {
    if (lives >= maxLives) {
      toast.error('Vos cœurs sont déjà pleins !');
      return;
    }
    if (gems >= 10) {
      refillLives();
      toast.success('Cœurs rechargés !', {
        icon: '❤️',
      });
    } else {
      toast.error('Pas assez de gemmes !');
    }
  };

  const handleBuyXPBoost = () => {
    if (xpBoostActive) {
      toast.error('Bonus XP déjà actif !');
      return;
    }
    if (gems >= 10) {
      if (spendGems(10)) {
        activateXPBoost();
        setXpBoostActive(true);
        toast.success('Bonus +5 XP activé pour 30 minutes !', {
          icon: '⚡',
        });
      }
    } else {
      toast.error('Pas assez de gemmes !');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background dark:from-blue-950/20 dark:to-background">
      <GameHeader />
      
      <div className="pt-20 px-4 pb-28 overflow-y-auto" style={{ minHeight: 'calc(100vh - 70px)' }}>
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <Gem className="w-6 h-6 text-blue-500" />
            Boutique
          </h1>
          <motion.div 
            className="flex items-center justify-center gap-2 mt-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full px-4 py-2"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Gem className="w-5 h-5 text-blue-500" />
            <span className="text-xl font-bold text-blue-600">{gems}</span>
            <span className="text-muted-foreground">gemmes</span>
          </motion.div>
        </motion.div>

        {/* Active Boost Banner */}
        <AnimatePresence>
          {xpBoostActive && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Zap className="w-6 h-6" fill="currentColor" />
                  </motion.div>
                  <div>
                    <p className="font-bold">Bonus +5 XP actif</p>
                    <p className="text-sm opacity-80">Temps restant: {boostTimeRemaining}</p>
                  </div>
                </div>
                <Clock className="w-5 h-5 opacity-80" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shop Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            Articles
          </h2>
          <div className="space-y-3">
            {/* Refill Lives */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className={cn(
                "bg-card rounded-2xl p-4 border shadow-sm flex items-center gap-4",
                lives >= maxLives && "opacity-50"
              )}
            >
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="w-7 h-7 text-white" fill="currentColor" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Recharger les cœurs</h3>
                <p className="text-sm text-muted-foreground">
                  {lives >= maxLives ? 'Cœurs déjà pleins' : `Recharge complète (${lives}/${maxLives})`}
                </p>
              </div>
              <Button
                onClick={handleRefillLives}
                disabled={gems < 10 || lives >= maxLives}
                size="sm"
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 gap-1"
              >
                <Gem className="w-4 h-4" />
                10
              </Button>
            </motion.div>

            {/* XP Boost */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className={cn(
                "bg-card rounded-2xl p-4 border shadow-sm flex items-center gap-4",
                xpBoostActive && "opacity-50 border-yellow-500"
              )}
            >
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                <Zap className="w-7 h-7 text-white" fill="currentColor" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Bonus +5 XP</h3>
                <p className="text-sm text-muted-foreground">
                  {xpBoostActive ? `Actif - ${boostTimeRemaining} restant` : 'Pendant 30 minutes'}
                </p>
              </div>
              <Button
                onClick={handleBuyXPBoost}
                disabled={gems < 10 || xpBoostActive}
                size="sm"
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 gap-1"
              >
                <Gem className="w-4 h-4" />
                10
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* How to Earn Gems */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <h2 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            Comment gagner des gemmes
          </h2>
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            {GEM_EARNING_METHODS.map((method, index) => (
              <motion.div
                key={method.text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className={cn(
                  "flex items-center gap-3 p-3",
                  index !== GEM_EARNING_METHODS.length - 1 && "border-b border-border"
                )}
              >
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-muted", method.color)}>
                  <method.icon className="w-5 h-5" />
                </div>
                <span className="flex-1 text-sm text-foreground">{method.text}</span>
                <div className="flex items-center gap-1 text-blue-500 font-bold">
                  <Gem className="w-4 h-4" />
                  <span>{method.gems}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-4 border border-primary/20"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">Astuce</h3>
              <p className="text-sm text-muted-foreground">
                Les cœurs se régénèrent automatiquement toutes les 2 minutes. Utilisez vos gemmes pour les bonus XP !
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}
