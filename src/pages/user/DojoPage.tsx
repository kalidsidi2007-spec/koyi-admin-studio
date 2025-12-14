import { motion } from 'framer-motion';
import { Trophy, Swords, Brain, Medal } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const MOCK_LEADERBOARD = [
  { id: '1', name: 'Amina', xp: 2500, avatar: '👩🏾' },
  { id: '2', name: 'Moussa', xp: 2100, avatar: '👨🏾' },
  { id: '3', name: 'Fatima', xp: 1800, avatar: '👩🏽' },
  { id: '4', name: 'Toi', xp: 1500, avatar: '🧑‍🎓', isUser: true },
  { id: '5', name: 'Ibrahim', xp: 1200, avatar: '👨🏿' },
];

export default function DojoPage() {
  const { xp } = useGame();

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-background pb-32">
      <GameHeader />

      <div className="pt-20 px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <Swords className="w-6 h-6 text-purple-500" />
            Le Dojo
          </h1>
          <p className="text-muted-foreground">Entraîne-toi et dépasse tes amis</p>
        </motion.div>

        {/* Practice Modes */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-4 text-white cursor-pointer"
          >
            <Brain className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Hard Mode</h3>
            <p className="text-sm opacity-80">Révise tes erreurs</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-br from-primary to-emerald-600 rounded-2xl p-4 text-white cursor-pointer"
          >
            <Swords className="w-8 h-8 mb-2" />
            <h3 className="font-bold">Révision Rapide</h3>
            <p className="text-sm opacity-80">5 questions éclair</p>
          </motion.div>
        </div>

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border shadow-sm overflow-hidden"
        >
          <div className="p-4 border-b bg-gradient-to-r from-yellow-50 to-amber-50">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <h2 className="font-bold text-foreground">Classement</h2>
            </div>
          </div>

          <div className="divide-y">
            {MOCK_LEADERBOARD.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className={cn(
                  'flex items-center gap-4 p-4',
                  user.isUser && 'bg-primary/5'
                )}
              >
                {/* Rank */}
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                    index === 0 && 'bg-yellow-100 text-yellow-700',
                    index === 1 && 'bg-gray-100 text-gray-700',
                    index === 2 && 'bg-amber-100 text-amber-700',
                    index > 2 && 'bg-muted text-muted-foreground'
                  )}
                >
                  {index === 0 && '🥇'}
                  {index === 1 && '🥈'}
                  {index === 2 && '🥉'}
                  {index > 2 && index + 1}
                </div>

                {/* Avatar & Name */}
                <div className="flex-1 flex items-center gap-3">
                  <span className="text-2xl">{user.avatar}</span>
                  <span className={cn('font-medium', user.isUser && 'text-primary font-bold')}>
                    {user.name}
                  </span>
                  {user.isUser && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      C'est toi !
                    </span>
                  )}
                </div>

                {/* XP */}
                <div className="text-right">
                  <span className="font-bold text-primary">{user.xp.toLocaleString()}</span>
                  <span className="text-sm text-muted-foreground ml-1">XP</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}
