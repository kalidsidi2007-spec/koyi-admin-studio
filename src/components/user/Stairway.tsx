import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/contexts/GameContext';
import { StairwayStep } from './StairwayStep';

// Mock lessons for demo
const MOCK_LESSONS = [
  { id: '1', title: 'Salutations', courseId: 'c1' },
  { id: '2', title: 'Les nombres', courseId: 'c1' },
  { id: '3', title: 'La famille', courseId: 'c1' },
  { id: '4', title: 'Les couleurs', courseId: 'c1' },
  { id: '5', title: 'Les animaux', courseId: 'c1' },
  { id: '6', title: 'La nourriture', courseId: 'c1' },
  { id: '7', title: 'Le corps humain', courseId: 'c1' },
  { id: '8', title: 'Les vêtements', courseId: 'c1' },
  { id: '9', title: 'La maison', courseId: 'c1' },
  { id: '10', title: 'Le marché', courseId: 'c1' },
];

export function Stairway() {
  const { currentStep, completedLessons } = useGame();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const currentStepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to current step
    if (currentStepRef.current) {
      currentStepRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentStep]);

  const handleStepClick = (lesson: typeof MOCK_LESSONS[0], index: number) => {
    const isLocked = index > currentStep;
    if (!isLocked) {
      navigate(`/app/lesson/${lesson.id}`);
    }
  };

  // Determine background based on progress
  const getBackgroundStyle = () => {
    if (currentStep < 3) return 'from-emerald-50 to-green-100'; // Village
    if (currentStep < 6) return 'from-amber-50 to-orange-100'; // Savane
    if (currentStep < 9) return 'from-slate-50 to-blue-100'; // Ville
    return 'from-indigo-100 to-purple-200'; // Espace
  };

  return (
    <div
      ref={containerRef}
      className={`min-h-screen pt-20 pb-32 px-6 bg-gradient-to-b ${getBackgroundStyle()}`}
    >
      {/* Scene Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-2xl font-bold text-foreground">
          {currentStep < 3 && '🏘️ Le Village'}
          {currentStep >= 3 && currentStep < 6 && '🦁 La Savane'}
          {currentStep >= 6 && currentStep < 9 && '🏙️ La Ville'}
          {currentStep >= 9 && '🚀 L\'Espace'}
        </h1>
        <p className="text-muted-foreground mt-1">
          Leçon {currentStep + 1} sur {MOCK_LESSONS.length}
        </p>
      </motion.div>

      {/* Stairway */}
      <div className="max-w-md mx-auto space-y-6">
        {MOCK_LESSONS.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = index === currentStep;
          const isLocked = index > currentStep;

          return (
            <div
              key={lesson.id}
              ref={isCurrent ? currentStepRef : undefined}
            >
              <StairwayStep
                index={index}
                title={lesson.title}
                isCompleted={isCompleted}
                isCurrent={isCurrent}
                isLocked={isLocked}
                onClick={() => handleStepClick(lesson, index)}
              />
            </div>
          );
        })}
      </div>

      {/* Fog Effect for Locked Steps */}
      <div className="fixed bottom-24 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
}
