import { motion } from 'framer-motion';
import { Swords } from 'lucide-react';

export function DojoHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-6"
    >
      <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
        <Swords className="w-6 h-6 text-purple-500" />
        Le Dojo
      </h1>
      <p className="text-muted-foreground">Entraîne-toi et maîtrise tes erreurs</p>
    </motion.div>
  );
}
