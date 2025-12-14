import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const MOTIVATIONAL_PHRASES = [
  "Apprendre une langue, c'est avoir un nouvel outil en main 🛠️",
  "Ne te décourage pas, chaque mot compte 💪",
  "Qui t'a dit que ça serait facile ? Continue ! 🔥",
  "Pourquoi apprendre si c'est pas pour demain ? 🚀",
  "Practice makes perfect ✨",
  "Tu n'es pas venu dans Koyi pour rien 🎯",
  "Essaie la méthode de ton ami, elle marche peut-être pour toi 🤝",
  "Tu as sûrement quelque chose à nous apprendre 📚",
  "Chacun a une méthode unique d'apprentissage 🧠",
  "Un mot de plus, un pas vers la maîtrise 👣",
  "Les erreurs sont les meilleures leçons 📝",
  "Ton futur toi te remerciera 🙏",
  "Chaque leçon te rapproche de ton objectif 🏆",
  "La persévérance est la clé du succès 🔑",
  "Parler une nouvelle langue ouvre des portes 🚪",
  "Tu progresses plus que tu ne le penses 📈",
  "Les petits efforts font les grands résultats 💎",
  "Aujourd'hui est le meilleur jour pour apprendre 🌟",
  "Ta culture s'enrichit à chaque leçon 🌍",
  "Fais une pause si tu veux, mais ne lâche pas 💪",
  "Ton cerveau te remercie de le stimuler 🧠✨",
  "Une langue, c'est une nouvelle façon de voir le monde 👁️",
  "Les polyglottes ont tous commencé comme toi 🌱",
  "Chaque exercice renforce ta mémoire 💪",
  "Tu construis ton avenir mot par mot 🏗️",
  "La régularité bat le talent 🏃",
  "Fier de toi pour être là aujourd'hui 🎖️",
  "Le voyage de mille mots commence par un seul 🚶",
  "Tu es plus proche de la maîtrise qu'hier 📊",
  "Apprendre, c'est grandir 🌳",
];

export function MotivationalBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % MOTIVATIONAL_PHRASES.length);
    }, 5000); // Change phrase every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-b border-primary/20 py-2 px-4 overflow-hidden">
      <div className="flex items-center justify-center gap-2">
        <Sparkles className="w-3 h-3 text-primary flex-shrink-0" />
        <AnimatePresence mode="wait">
          <motion.p
            key={currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-xs sm:text-sm text-center text-foreground/80 font-medium truncate"
          >
            {MOTIVATIONAL_PHRASES[currentIndex]}
          </motion.p>
        </AnimatePresence>
        <Sparkles className="w-3 h-3 text-primary flex-shrink-0" />
      </div>
    </div>
  );
}
