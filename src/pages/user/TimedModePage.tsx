import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Timer, ArrowLeft, CheckCircle2, XCircle, Zap, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const TIME_LIMIT = 60; // 60 seconds

export default function TimedModePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [shuffledAnswers, setShuffledAnswers] = useState<string[]>([]);

  // Fetch random exercises
  const { data: exercises, isLoading } = useQuery({
    queryKey: ['timed-mode-exercises', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Get completed lessons
      const { data: completedLessons } = await supabase
        .from('user_lesson_progress')
        .select('lesson_id')
        .eq('user_id', user.id)
        .eq('is_completed', true);

      if (!completedLessons || completedLessons.length === 0) return [];

      const lessonIds = completedLessons.map(l => l.lesson_id);
      
      const { data: exercisesData, error } = await supabase
        .from('exercises')
        .select('*')
        .in('lesson_id', lessonIds);

      if (error) throw error;
      
      // Shuffle and return more exercises
      return (exercisesData || []).sort(() => Math.random() - 0.5).slice(0, 20);
    },
    enabled: !!user,
  });

  // Timer countdown
  useEffect(() => {
    if (isFinished || !exercises || exercises.length === 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished, exercises]);

  // Save score
  const saveScore = useMutation({
    mutationFn: async () => {
      if (!user) return;
      
      const weekStart = getWeekStart();
      
      // Upsert dojo score
      const { data: existing } = await supabase
        .from('dojo_scores')
        .select('*')
        .eq('user_id', user.id)
        .eq('week_start', weekStart)
        .single();

      if (existing) {
        await supabase
          .from('dojo_scores')
          .update({
            xp_earned: (existing.xp_earned || 0) + score * 5,
            exercises_completed: (existing.exercises_completed || 0) + score,
            updated_at: new Date().toISOString()
          })
          .eq('id', existing.id);
      } else {
        await supabase.from('dojo_scores').insert({
          user_id: user.id,
          week_start: weekStart,
          xp_earned: score * 5,
          exercises_completed: score
        });
      }

      // Update user XP
      try {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('xp_total')
          .eq('user_id', user.id)
          .single();
        
        if (profile) {
          await supabase
            .from('user_profiles')
            .update({ xp_total: (profile.xp_total || 0) + score * 5 })
            .eq('user_id', user.id);
        }
      } catch {
        console.error('Error updating XP');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dojo-scores'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    }
  });

  const getWeekStart = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    return weekStart.toISOString().split('T')[0];
  };

  const handleAnswer = useCallback((answer: string) => {
    if (selectedAnswer !== null || !exercises) return;

    const currentExercise = exercises[currentIndex];
    const correct = answer === currentExercise.correct_answer;
    
    setSelectedAnswer(answer);
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      if (currentIndex < exercises.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setIsCorrect(null);
      } else {
        setIsFinished(true);
      }
    }, 500);
  }, [selectedAnswer, exercises, currentIndex]);

  useEffect(() => {
    if (isFinished && score > 0) {
      saveScore.mutate();
    }
  }, [isFinished]);

  // Shuffle answers only when question changes - MUST be before any conditional returns
  useEffect(() => {
    if (exercises && exercises.length > 0 && currentIndex < exercises.length) {
      const currentExercise = exercises[currentIndex];
      if (currentExercise) {
        const answers = [currentExercise.correct_answer, ...(currentExercise.distractors || [])];
        setShuffledAnswers(answers.sort(() => Math.random() - 0.5));
      }
    }
  }, [currentIndex, exercises]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background flex items-center justify-center">
        <Timer className="w-12 h-12 text-blue-500 animate-pulse" />
      </div>
    );
  }

  if (!exercises || exercises.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background p-4">
        <Button variant="ghost" onClick={() => navigate('/app/dojo')} className="mb-4">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Retour
        </Button>
        <div className="text-center py-20">
          <Timer className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">Pas d'exercices disponibles</h2>
          <p className="text-muted-foreground">Complète d'abord quelques leçons!</p>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card border rounded-3xl p-8 text-center max-w-sm w-full"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center"
          >
            <Trophy className="w-12 h-12 text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold mb-2">Temps écoulé!</h2>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="my-6"
          >
            <p className="text-6xl font-bold text-blue-500">{score}</p>
            <p className="text-muted-foreground">bonnes réponses</p>
          </motion.div>

          <div className="flex items-center justify-center gap-2 mb-6 text-sm">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span className="font-bold">+{score * 5} XP</span>
          </div>

          <div className="space-y-3">
            <Button className="w-full" onClick={() => window.location.reload()}>
              <Timer className="w-4 h-4 mr-2" />
              Rejouer
            </Button>
            <Button variant="outline" className="w-full" onClick={() => navigate('/app/dojo')}>
              Retour au Dojo
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentExercise = exercises[currentIndex];
  const timeProgress = (timeLeft / TIME_LIMIT) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/app/dojo')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold ${
            timeLeft <= 10 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-blue-100 text-blue-600'
          }`}>
            <Timer className="w-5 h-5" />
            {timeLeft}s
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-600 font-bold">
            <CheckCircle2 className="w-5 h-5" />
            {score}
          </div>
        </div>
      </div>

      {/* Timer Progress */}
      <Progress 
        value={timeProgress} 
        className={`h-2 mb-8 ${timeLeft <= 10 ? '[&>div]:bg-red-500' : '[&>div]:bg-blue-500'}`} 
      />

      {/* Question */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-8"
      >
        <h2 className="text-xl font-bold text-center mb-2">Question {currentIndex + 1}</h2>
        <p className="text-center text-lg text-muted-foreground">{currentExercise.prompt}</p>
      </motion.div>

      {/* Answers */}
      <div className="space-y-3">
        <AnimatePresence mode="wait">
          {shuffledAnswers.map((answer, idx) => {
            const isSelected = selectedAnswer === answer;
            const isCorrectAnswer = answer === currentExercise.correct_answer;
            
            let bgClass = 'bg-card border-border hover:border-blue-500';
            if (selectedAnswer !== null) {
              if (isCorrectAnswer) bgClass = 'bg-green-100 border-green-500';
              else if (isSelected) bgClass = 'bg-red-100 border-red-500';
            }

            return (
              <motion.button
                key={`${currentIndex}-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(answer)}
                disabled={selectedAnswer !== null}
                className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all ${bgClass}`}
              >
                <div className="flex items-center justify-between">
                  <span>{answer}</span>
                  {selectedAnswer !== null && isCorrectAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  )}
                  {selectedAnswer !== null && isSelected && !isCorrectAnswer && (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
