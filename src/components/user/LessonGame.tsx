import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { X, Volume2 } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface Exercise {
  id: string;
  type: 'flashcard' | 'mcq' | 'matching' | 'reorder';
  prompt: string;
  correctAnswer: string;
  options?: string[];
}

const MOCK_EXERCISES: Exercise[] = [
  {
    id: '1',
    type: 'mcq',
    prompt: 'Comment dit-on "Bonjour" en Hausa ?',
    correctAnswer: 'Sannu',
    options: ['Sannu', 'Yauwa', 'A\'a', 'Nagode'],
  },
  {
    id: '2',
    type: 'mcq',
    prompt: 'Que signifie "Nagode" ?',
    correctAnswer: 'Merci',
    options: ['Bonjour', 'Au revoir', 'Merci', 'S\'il te plaît'],
  },
  {
    id: '3',
    type: 'flashcard',
    prompt: 'Yauwa',
    correctAnswer: 'Oui',
  },
  {
    id: '4',
    type: 'mcq',
    prompt: 'Comment dit-on "Non" en Hausa ?',
    correctAnswer: 'A\'a',
    options: ['Sannu', 'Yauwa', 'A\'a', 'Nagode'],
  },
];

export function LessonGame() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { lives, loseLife, addXP, completeLesson, incrementStreak } = useGame();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const exercise = MOCK_EXERCISES[currentIndex];
  const progress = ((currentIndex + 1) / MOCK_EXERCISES.length) * 100;

  const handleAnswer = (answer: string) => {
    if (showFeedback) return;

    setSelectedAnswer(answer);
    const correct = answer === exercise.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      setScore(prev => prev + 10);
    } else {
      loseLife();
    }

    setShowFeedback(true);
  };

  const handleContinue = () => {
    if (currentIndex + 1 >= MOCK_EXERCISES.length) {
      // Lesson complete
      addXP(score);
      completeLesson(lessonId || '');
      incrementStreak();
      navigate('/app/lesson-complete', { state: { score, xp: score } });
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setIsFlipped(false);
    }
  };

  const handleFlipCard = () => {
    setIsFlipped(true);
    setTimeout(() => {
      setShowFeedback(true);
      setIsCorrect(true);
    }, 500);
  };

  // Check if no lives left
  useEffect(() => {
    if (lives === 0) {
      navigate('/app/no-lives');
    }
  }, [lives, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-4 p-4 border-b">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/app')}
          className="rounded-full"
        >
          <X className="w-6 h-6" />
        </Button>
        <Progress value={progress} className="flex-1 h-3" />
      </header>

      {/* Exercise Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="w-full max-w-md"
          >
            {/* Prompt */}
            <div className="text-center mb-8">
              <p className="text-sm text-muted-foreground mb-2">
                {exercise.type === 'flashcard' ? 'Retournez la carte' : 'Choisissez la bonne réponse'}
              </p>
              <h2 className="text-2xl font-bold text-foreground">{exercise.prompt}</h2>
            </div>

            {/* Flashcard */}
            {exercise.type === 'flashcard' && (
              <motion.div
                onClick={!isFlipped ? handleFlipCard : undefined}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5 }}
                className="relative w-full h-48 cursor-pointer perspective-1000"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className={cn(
                    'absolute inset-0 rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg',
                    isFlipped
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border-2 border-primary'
                  )}
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {isFlipped ? exercise.correctAnswer : '👆 Touchez pour retourner'}
                </div>
              </motion.div>
            )}

            {/* MCQ Options */}
            {exercise.type === 'mcq' && exercise.options && (
              <div className="grid grid-cols-2 gap-3">
                {exercise.options.map((option) => (
                  <motion.button
                    key={option}
                    onClick={() => handleAnswer(option)}
                    disabled={showFeedback}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      'p-4 rounded-2xl border-2 text-lg font-semibold transition-all',
                      selectedAnswer === option && isCorrect && 'bg-primary border-primary text-primary-foreground',
                      selectedAnswer === option && !isCorrect && 'bg-destructive border-destructive text-destructive-foreground animate-shake',
                      showFeedback && option === exercise.correctAnswer && selectedAnswer !== option && 'border-primary bg-primary/10',
                      !showFeedback && 'bg-card border-border hover:border-primary hover:bg-primary/5'
                    )}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Feedback Sheet */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className={cn(
              'p-6 rounded-t-3xl',
              isCorrect ? 'bg-primary/10' : 'bg-destructive/10'
            )}
          >
            <div className="max-w-md mx-auto">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{isCorrect ? '🎉' : '😅'}</span>
                <div>
                  <h3 className={cn(
                    'text-xl font-bold',
                    isCorrect ? 'text-primary' : 'text-destructive'
                  )}>
                    {isCorrect ? 'Excellent !' : 'Pas tout à fait...'}
                  </h3>
                  {!isCorrect && (
                    <p className="text-muted-foreground">
                      La bonne réponse était : <strong>{exercise.correctAnswer}</strong>
                    </p>
                  )}
                </div>
              </div>

              <Button
                onClick={handleContinue}
                className={cn(
                  'w-full py-6 text-lg font-bold rounded-2xl',
                  isCorrect
                    ? 'bg-primary hover:bg-primary/90'
                    : 'bg-destructive hover:bg-destructive/90'
                )}
              >
                Continuer
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
