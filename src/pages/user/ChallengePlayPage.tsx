import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Timer, Trophy, Target, Zap, Crown, X, Check, Clock, Medal, Award, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface ChallengePair {
  id: string;
  source_text: string;
  target_text: string;
  order_index: number;
}

interface MatchingState {
  selectedSource: string | null;
  selectedTarget: string | null;
  matched: string[];
  shuffledTargets: ChallengePair[];
}

export default function ChallengePlayPage() {
  const { challengeId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [matchingState, setMatchingState] = useState<MatchingState>({
    selectedSource: null,
    selectedTarget: null,
    matched: [],
    shuffledTargets: []
  });
  
  // Fetch challenge data
  const { data: challenge, isLoading } = useQuery({
    queryKey: ['challenge-play', challengeId],
    queryFn: async () => {
      if (!challengeId) return null;
      
      const { data, error } = await supabase
        .from('friend_challenges')
        .select('*')
        .eq('id', challengeId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!challengeId
  });
  
  // Fetch challenge pairs
  const { data: pairs = [] } = useQuery({
    queryKey: ['challenge-pairs', challengeId],
    queryFn: async () => {
      if (!challengeId) return [];
      
      const { data, error } = await supabase
        .from('challenge_pairs')
        .select('*')
        .eq('challenge_id', challengeId)
        .order('order_index');
      
      if (error) throw error;
      return data as ChallengePair[];
    },
    enabled: !!challengeId
  });
  
  // Fetch opponent profile
  const { data: opponentProfile } = useQuery({
    queryKey: ['opponent-profile', challenge?.challenger_id, challenge?.challenged_id, user?.id],
    queryFn: async () => {
      if (!challenge || !user) return null;
      
      const opponentId = challenge.challenger_id === user.id 
        ? challenge.challenged_id 
        : challenge.challenger_id;
      
      const { data } = await supabase
        .from('leaderboard_profiles')
        .select('*')
        .eq('user_id', opponentId)
        .single();
      
      return data;
    },
    enabled: !!challenge && !!user
  });
  
  // Initialize game
  useEffect(() => {
    if (challenge && pairs.length > 0) {
      setTimeRemaining(challenge.duration_seconds || 60);
      // Shuffle targets
      const shuffled = [...pairs].sort(() => Math.random() - 0.5);
      setMatchingState(prev => ({
        ...prev,
        shuffledTargets: shuffled
      }));
    }
  }, [challenge, pairs]);
  
  // Timer countdown
  useEffect(() => {
    if (!isPlaying || timeRemaining <= 0) return;
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setIsPlaying(false);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isPlaying, timeRemaining]);
  
  // Check if all pairs matched
  useEffect(() => {
    if (isPlaying && matchingState.matched.length === pairs.length && pairs.length > 0) {
      setIsPlaying(false);
      finishGame();
    }
  }, [matchingState.matched, pairs.length, isPlaying]);
  
  const startGame = useCallback(() => {
    setIsPlaying(true);
    setStartTime(Date.now());
    setScore(0);
    setCorrectAnswers(0);
    setTotalAttempts(0);
    setMatchingState(prev => ({
      ...prev,
      matched: [],
      selectedSource: null,
      selectedTarget: null
    }));
  }, []);
  
  const finishGame = useCallback(async () => {
    if (!challenge || !user) return;
    
    const endTime = Date.now();
    const totalTimeMs = endTime - (startTime || endTime);
    const accuracy = totalAttempts > 0 ? (correctAnswers / totalAttempts) * 100 : 0;
    const finalScore = score + (matchingState.matched.length * 10);
    
    setShowResults(true);
    
    // Update challenge with score
    const isChallenger = challenge.challenger_id === user.id;
    const updateData: any = {};
    
    if (isChallenger) {
      updateData.challenger_score = finalScore;
      updateData.challenger_time_ms = totalTimeMs;
      updateData.challenger_accuracy = accuracy;
    } else {
      updateData.challenged_score = finalScore;
      updateData.challenged_time_ms = totalTimeMs;
      updateData.challenged_accuracy = accuracy;
    }
    
    // Check if both players have played
    const opponentScoreField = isChallenger ? 'challenged_score' : 'challenger_score';
    if (challenge[opponentScoreField] !== null && challenge[opponentScoreField] !== undefined) {
      // Both have played, determine winner
      const myScore = finalScore;
      const opponentScore = challenge[opponentScoreField];
      
      if (myScore > opponentScore) {
        updateData.winner_id = user.id;
      } else if (opponentScore > myScore) {
        updateData.winner_id = isChallenger ? challenge.challenged_id : challenge.challenger_id;
      }
      updateData.status = 'completed';
      updateData.completed_at = new Date().toISOString();
    }
    
    await supabase
      .from('friend_challenges')
      .update(updateData)
      .eq('id', challengeId);
    
    // Victory confetti if completed all pairs
    if (matchingState.matched.length === pairs.length) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    
    queryClient.invalidateQueries({ queryKey: ['completed-challenges'] });
    queryClient.invalidateQueries({ queryKey: ['active-challenges'] });
  }, [challenge, user, startTime, score, correctAnswers, totalAttempts, matchingState.matched, pairs.length, challengeId, queryClient]);
  
  const handleSourceSelect = (pairId: string) => {
    if (matchingState.matched.includes(pairId)) return;
    
    setMatchingState(prev => ({
      ...prev,
      selectedSource: prev.selectedSource === pairId ? null : pairId
    }));
  };
  
  const handleTargetSelect = (pairId: string) => {
    if (matchingState.matched.includes(pairId)) return;
    
    if (matchingState.selectedSource) {
      setTotalAttempts(prev => prev + 1);
      
      if (matchingState.selectedSource === pairId) {
        // Correct match!
        setCorrectAnswers(prev => prev + 1);
        setScore(prev => prev + Math.ceil(timeRemaining / 5)); // Bonus for time
        setMatchingState(prev => ({
          ...prev,
          matched: [...prev.matched, pairId],
          selectedSource: null,
          selectedTarget: null
        }));
      } else {
        // Wrong match
        setScore(prev => Math.max(0, prev - 5));
        setMatchingState(prev => ({
          ...prev,
          selectedSource: null,
          selectedTarget: null
        }));
      }
    } else {
      setMatchingState(prev => ({
        ...prev,
        selectedTarget: prev.selectedTarget === pairId ? null : pairId
      }));
    }
  };
  
  const getMyStats = () => {
    if (!challenge || !user) return null;
    const isChallenger = challenge.challenger_id === user.id;
    return {
      score: isChallenger ? challenge.challenger_score : challenge.challenged_score,
      time: isChallenger ? challenge.challenger_time_ms : challenge.challenged_time_ms,
      accuracy: isChallenger ? challenge.challenger_accuracy : challenge.challenged_accuracy
    };
  };
  
  const getOpponentStats = () => {
    if (!challenge || !user) return null;
    const isChallenger = challenge.challenger_id === user.id;
    return {
      score: isChallenger ? challenge.challenged_score : challenge.challenger_score,
      time: isChallenger ? challenge.challenged_time_ms : challenge.challenger_time_ms,
      accuracy: isChallenger ? challenge.challenged_accuracy : challenge.challenger_accuracy
    };
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-900 to-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }
  
  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-900 to-background flex flex-col items-center justify-center p-4">
        <X className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-white mb-2">Défi introuvable</h1>
        <Button onClick={() => navigate('/app/friend-challenge')}>
          Retour aux défis
        </Button>
      </div>
    );
  }
  
  // Results screen
  if (showResults) {
    const finalScore = score + (matchingState.matched.length * 10);
    const accuracy = totalAttempts > 0 ? Math.round((correctAnswers / totalAttempts) * 100) : 0;
    const timeMs = Date.now() - (startTime || Date.now());
    const opponentStats = getOpponentStats();
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-900 via-purple-900 to-background pb-24">
        <div className="p-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/app/friend-challenge')} className="text-white">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="px-4 space-y-6">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <Trophy className="w-20 h-20 mx-auto text-yellow-400 mb-4" />
            </motion.div>
            <h1 className="text-3xl font-black text-white mb-2">Défi Terminé!</h1>
            <p className="text-white/70">Voici tes statistiques</p>
          </motion.div>
          
          {/* My Stats */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur rounded-3xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-pink-400" />
              Tes résultats
            </h2>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 text-center">
                <Target className="w-8 h-8 mx-auto text-yellow-400 mb-2" />
                <p className="text-3xl font-black text-white">{finalScore}</p>
                <p className="text-xs text-white/60">Score</p>
              </div>
              
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-4 text-center">
                <Clock className="w-8 h-8 mx-auto text-blue-400 mb-2" />
                <p className="text-3xl font-black text-white">{Math.round(timeMs / 1000)}s</p>
                <p className="text-xs text-white/60">Temps</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-4 text-center">
                <Zap className="w-8 h-8 mx-auto text-green-400 mb-2" />
                <p className="text-3xl font-black text-white">{accuracy}%</p>
                <p className="text-xs text-white/60">Précision</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Paires trouvées</span>
                <span className="font-bold text-white">{matchingState.matched.length}/{pairs.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-white/60">Tentatives</span>
                <span className="font-bold text-white">{totalAttempts}</span>
              </div>
            </div>
          </motion.div>
          
          {/* Opponent Stats (if available) */}
          {opponentStats && opponentStats.score !== null && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white/10 backdrop-blur rounded-3xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12 border-2 border-white/20">
                  <AvatarImage src={opponentProfile?.avatar_url || undefined} />
                  <AvatarFallback>{opponentProfile?.display_name?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-white">{opponentProfile?.display_name || 'Adversaire'}</h3>
                  <p className="text-sm text-white/60">Score: {opponentStats.score}</p>
                </div>
                {finalScore > (opponentStats.score || 0) ? (
                  <Crown className="w-8 h-8 text-yellow-400 ml-auto" />
                ) : finalScore < (opponentStats.score || 0) ? (
                  <Medal className="w-8 h-8 text-gray-400 ml-auto" />
                ) : (
                  <Award className="w-8 h-8 text-blue-400 ml-auto" />
                )}
              </div>
              
              <div className="text-center py-4">
                {finalScore > (opponentStats.score || 0) ? (
                  <p className="text-2xl font-black text-green-400">Tu as gagné! 🎉</p>
                ) : finalScore < (opponentStats.score || 0) ? (
                  <p className="text-2xl font-black text-red-400">Défaite 😔</p>
                ) : (
                  <p className="text-2xl font-black text-blue-400">Égalité! 🤝</p>
                )}
              </div>
            </motion.div>
          )}
          
          {!opponentStats?.score && opponentStats?.score !== 0 && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-2xl p-4 text-center"
            >
              <Clock className="w-8 h-8 mx-auto text-amber-400 mb-2" />
              <p className="text-white font-medium">En attente de ton adversaire...</p>
              <p className="text-sm text-white/60">Tu seras notifié quand il aura joué</p>
            </motion.div>
          )}
          
          <Button 
            onClick={() => navigate('/app/friend-challenge')}
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500"
            size="lg"
          >
            Retour aux défis
          </Button>
        </div>
      </div>
    );
  }
  
  // Pre-game screen
  if (!isPlaying && pairs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-900 to-background flex flex-col items-center justify-center p-4">
        <X className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-white mb-2">Aucune paire dans ce défi</h1>
        <p className="text-white/60 mb-4">Le créateur doit ajouter des paires</p>
        <Button onClick={() => navigate('/app/friend-challenge')}>
          Retour aux défis
        </Button>
      </div>
    );
  }
  
  if (!isPlaying) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-900 via-purple-900 to-background flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-12 h-12 text-white" />
          </div>
          
          <div>
            <h1 className="text-2xl font-black text-white mb-2">Prêt pour le défi?</h1>
            <p className="text-white/70">{pairs.length} paires à associer</p>
            <p className="text-white/70">Temps: {challenge.duration_seconds || 60} secondes</p>
          </div>
          
          {opponentProfile && (
            <div className="flex items-center justify-center gap-4 bg-white/10 rounded-2xl p-4">
              <div className="text-center">
                <Avatar className="h-12 w-12 mx-auto mb-2">
                  <AvatarFallback>Toi</AvatarFallback>
                </Avatar>
                <p className="text-sm text-white/80">Toi</p>
              </div>
              <span className="text-2xl font-bold text-white">VS</span>
              <div className="text-center">
                <Avatar className="h-12 w-12 mx-auto mb-2">
                  <AvatarImage src={opponentProfile.avatar_url || undefined} />
                  <AvatarFallback>{opponentProfile.display_name?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <p className="text-sm text-white/80">{opponentProfile.display_name || 'Adversaire'}</p>
              </div>
            </div>
          )}
          
          <Button
            onClick={startGame}
            size="lg"
            className="bg-gradient-to-r from-pink-500 to-rose-500 text-xl px-12 py-6"
          >
            <Zap className="w-6 h-6 mr-2" />
            JOUER
          </Button>
          
          <Button
            variant="ghost"
            onClick={() => navigate('/app/friend-challenge')}
            className="text-white/60"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        </motion.div>
      </div>
    );
  }
  
  // Game screen
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-900 via-purple-900 to-background pb-24">
      {/* Header with timer */}
      <div className="sticky top-0 z-20 bg-gradient-to-b from-pink-900 to-transparent p-4">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/app/friend-challenge')} className="text-white">
            <X className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: timeRemaining <= 10 ? [1, 1.2, 1] : 1 }}
              transition={{ repeat: timeRemaining <= 10 ? Infinity : 0, duration: 0.5 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                timeRemaining <= 10 ? 'bg-red-500' : 'bg-white/20'
              }`}
            >
              <Timer className="w-5 h-5 text-white" />
              <span className="text-xl font-black text-white">{timeRemaining}s</span>
            </motion.div>
          </div>
          
          <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="font-bold text-white">{score}</span>
          </div>
        </div>
        
        {/* Progress */}
        <Progress 
          value={(matchingState.matched.length / pairs.length) * 100}
          className="h-2 bg-white/20 [&>div]:bg-gradient-to-r [&>div]:from-pink-400 [&>div]:to-rose-400"
        />
        <p className="text-center text-white/60 text-sm mt-2">
          {matchingState.matched.length}/{pairs.length} paires
        </p>
      </div>
      
      {/* Game area */}
      <div className="p-4 space-y-6">
        {/* Source words */}
        <div>
          <p className="text-sm text-white/60 mb-2">Choisir le mot source:</p>
          <div className="grid grid-cols-2 gap-3">
            {pairs.map(pair => {
              const isMatched = matchingState.matched.includes(pair.id);
              const isSelected = matchingState.selectedSource === pair.id;
              
              return (
                <motion.button
                  key={`source-${pair.id}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSourceSelect(pair.id)}
                  disabled={isMatched}
                  className={`p-4 rounded-2xl text-center font-medium transition-all ${
                    isMatched 
                      ? 'bg-green-500/30 text-green-300 border-2 border-green-500/50'
                      : isSelected
                        ? 'bg-pink-500 text-white ring-4 ring-pink-300'
                        : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {pair.source_text}
                  {isMatched && <Check className="w-4 h-4 inline ml-2" />}
                </motion.button>
              );
            })}
          </div>
        </div>
        
        {/* Target words (shuffled) */}
        <div>
          <p className="text-sm text-white/60 mb-2">Associer avec:</p>
          <div className="grid grid-cols-2 gap-3">
            {matchingState.shuffledTargets.map(pair => {
              const isMatched = matchingState.matched.includes(pair.id);
              const isSelected = matchingState.selectedTarget === pair.id;
              
              return (
                <motion.button
                  key={`target-${pair.id}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleTargetSelect(pair.id)}
                  disabled={isMatched}
                  className={`p-4 rounded-2xl text-center font-medium transition-all ${
                    isMatched 
                      ? 'bg-green-500/30 text-green-300 border-2 border-green-500/50'
                      : isSelected
                        ? 'bg-blue-500 text-white ring-4 ring-blue-300'
                        : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {pair.target_text}
                  {isMatched && <Check className="w-4 h-4 inline ml-2" />}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
