import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface GameState {
  lives: number;
  maxLives: number;
  gems: number;
  streak: number;
  xp: number;
  currentStep: number;
  completedLessons: string[];
  lastActivityDate: string | null;
}

interface GameContextType extends GameState {
  loseLife: () => void;
  addGems: (amount: number) => void;
  spendGems: (amount: number) => boolean;
  addXP: (amount: number) => void;
  completeLesson: (lessonId: string) => void;
  refillLives: () => void;
  incrementStreak: () => void;
  syncFromDatabase: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const INITIAL_STATE: GameState = {
  lives: 5,
  maxLives: 5,
  gems: 50,
  streak: 0,
  xp: 0,
  currentStep: 0,
  completedLessons: [],
  lastActivityDate: null,
};

export function GameProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('koyi-game-state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  // Sync XP from database on mount
  useEffect(() => {
    syncFromDatabase();
  }, []);

  useEffect(() => {
    localStorage.setItem('koyi-game-state', JSON.stringify(state));
  }, [state]);

  const syncFromDatabase = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('xp_total, current_streak')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        setState(prev => ({
          ...prev,
          xp: profile.xp_total || 0,
          streak: profile.current_streak || 0,
        }));
      }
    } catch (error) {
      console.error('Failed to sync from database:', error);
    }
  };

  const loseLife = () => {
    setState(prev => ({
      ...prev,
      lives: Math.max(0, prev.lives - 1),
    }));
  };

  const addGems = (amount: number) => {
    setState(prev => ({
      ...prev,
      gems: prev.gems + amount,
    }));
  };

  const spendGems = (amount: number): boolean => {
    if (state.gems >= amount) {
      setState(prev => ({
        ...prev,
        gems: prev.gems - amount,
      }));
      return true;
    }
    return false;
  };

  const addXP = (amount: number) => {
    setState(prev => ({
      ...prev,
      xp: prev.xp + amount,
    }));
    // Invalidate leaderboard and profile queries to sync new XP
    queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
  };

  const completeLesson = (lessonId: string) => {
    setState(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        currentStep: prev.currentStep + 1,
      };
    });
  };

  const refillLives = () => {
    if (spendGems(10)) {
      setState(prev => ({
        ...prev,
        lives: prev.maxLives,
      }));
    }
  };

  const incrementStreak = () => {
    const today = new Date().toDateString();
    if (state.lastActivityDate !== today) {
      setState(prev => ({
        ...prev,
        streak: prev.streak + 1,
        lastActivityDate: today,
      }));
    }
  };

  return (
    <GameContext.Provider
      value={{
        ...state,
        loseLife,
        addGems,
        spendGems,
        addXP,
        completeLesson,
        refillLives,
        incrementStreak,
        syncFromDatabase,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
