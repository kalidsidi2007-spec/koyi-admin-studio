import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('koyi-game-state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem('koyi-game-state', JSON.stringify(state));
  }, [state]);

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
