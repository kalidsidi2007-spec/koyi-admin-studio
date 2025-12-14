import { motion } from 'framer-motion';
import { Zap, Flame, Target } from 'lucide-react';

interface ProfileStatsProps {
  xp: number;
  streak: number;
  lessons: number;
}

export function ProfileStats({ xp, streak, lessons }: ProfileStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="grid grid-cols-3 gap-3 mb-8"
    >
      <motion.div 
        whileHover={{ scale: 1.05, y: -4 }} 
        whileTap={{ scale: 0.98 }}
        className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Zap className="w-8 h-8 text-primary mx-auto mb-2" />
        </motion.div>
        <motion.p 
          className="text-2xl font-bold text-foreground"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
        >
          {xp.toLocaleString()}
        </motion.p>
        <p className="text-xs text-muted-foreground font-medium">XP Total</p>
      </motion.div>
      
      <motion.div 
        whileHover={{ scale: 1.05, y: -4 }} 
        whileTap={{ scale: 0.98 }}
        className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
      >
        <motion.div
          animate={{ 
            rotate: [0, -15, 15, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
        </motion.div>
        <motion.p 
          className="text-2xl font-bold text-foreground"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: 'spring' }}
        >
          {streak}
        </motion.p>
        <p className="text-xs text-muted-foreground font-medium">Jours</p>
      </motion.div>
      
      <motion.div 
        whileHover={{ scale: 1.05, y: -4 }} 
        whileTap={{ scale: 0.98 }}
        className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-5 border shadow-lg text-center relative overflow-hidden"
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        >
          <Target className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
        </motion.div>
        <motion.p 
          className="text-2xl font-bold text-foreground"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          {lessons}
        </motion.p>
        <p className="text-xs text-muted-foreground font-medium">Leçons</p>
      </motion.div>
    </motion.div>
  );
}
