import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Medal, Calendar, Settings, User, LogOut, Star, Award, Target, Sparkles } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

const BADGES = [
  { id: '1', icon: Flame, name: 'Première flamme', description: '1 jour de série', earned: true },
  { id: '2', icon: Target, name: 'Lecteur', description: '5 leçons terminées', earned: true },
  { id: '3', icon: Trophy, name: 'Champion', description: 'Top 3 du classement', earned: false },
  { id: '4', icon: Sparkles, name: 'Collectionneur', description: '100 gemmes', earned: false },
  { id: '5', icon: Zap, name: 'Fusée', description: '10 jours de série', earned: false },
  { id: '6', icon: Star, name: 'Étoile', description: '1000 XP', earned: false },
];

export default function ProfilePage() {
  const { xp, streak, completedLessons } = useGame();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background pb-32">
      <GameHeader />

      <div className="pt-20 px-4">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
            <User className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {user?.email?.split('@')[0] || 'Apprenant'}
          </h1>
          <p className="text-muted-foreground">Membre depuis décembre 2024</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Zap className="w-6 h-6 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{xp}</p>
            <p className="text-xs text-muted-foreground">XP Total</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Flame className="w-6 h-6 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{streak}</p>
            <p className="text-xs text-muted-foreground">Jours de série</p>
          </div>
          <div className="bg-card rounded-2xl p-4 border text-center">
            <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{completedLessons.length}</p>
            <p className="text-xs text-muted-foreground">Leçons</p>
          </div>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border p-4 mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Medal className="w-5 h-5 text-yellow-500" />
            <h2 className="font-bold text-foreground">Médailles</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {BADGES.map((badge, index) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className={`text-center p-3 rounded-xl ${
                  badge.earned
                    ? 'bg-primary/10'
                    : 'bg-muted opacity-50 grayscale'
                }`}
              >
                <badge.icon className={`w-6 h-6 mx-auto mb-1 ${badge.earned ? 'text-primary' : 'text-muted-foreground'}`} />
                <p className="text-xs font-medium truncate">{badge.name}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <Button
            variant="outline"
            className="w-full justify-start gap-3 py-6 rounded-2xl"
          >
            <Settings className="w-5 h-5" />
            Paramètres
          </Button>
          <Button
            variant="outline"
            onClick={() => signOut()}
            className="w-full justify-start gap-3 py-6 rounded-2xl text-destructive hover:text-destructive"
          >
            <LogOut className="w-5 h-5" />
            Se déconnecter
          </Button>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}
