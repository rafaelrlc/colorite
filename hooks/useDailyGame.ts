import { useState, useEffect, useCallback } from 'react';
import { GameState, HexColor } from '@/types';
import { getOrInitializeTodayGame, saveRoundResult } from '@/utils/storage';
import { generateDailyColors, getTodayDateString } from '@/utils/colorUtils';

interface UseDailyGameReturn {
  isLoading: boolean;
  gameState: GameState | null;
  todayColors: HexColor[];
  currentRound: number;
  isCompleted: boolean;
  submitResult: (userColor: HexColor, score: number) => Promise<void>;
  refreshGame: () => Promise<void>;
}

export function useDailyGame(): UseDailyGameReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [todayColors, setTodayColors] = useState<HexColor[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const loadGame = useCallback(async () => {
    setIsLoading(true);
    try {
      const { state, colors } = await getOrInitializeTodayGame();
      setGameState(state);
      setTodayColors(colors);
      setCurrentRound(state.todayRoundsPlayed);
      setIsCompleted(state.todayRoundsPlayed >= 5);
    } catch (error) {
      console.error('Error loading game:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGame();
  }, [loadGame]);

  const submitResult = useCallback(async (userColor: HexColor, score: number) => {
    const newState = await saveRoundResult(userColor, score);
    setGameState(newState);
    setCurrentRound(newState.todayRoundsPlayed);
    setIsCompleted(newState.todayRoundsPlayed >= 5);
  }, []);

  return {
    isLoading,
    gameState,
    todayColors,
    currentRound,
    isCompleted,
    submitResult,
    refreshGame: loadGame,
  };
}
