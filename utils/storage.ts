import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState, DailyResult } from '@/types';
import { getTodayDateString, generateDailyColors } from './colorUtils';

const STORAGE_KEY = '@colorite_game_state';
const USER_NAME_KEY = '@colorite_user_name';

export async function getUserName(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(USER_NAME_KEY);
  } catch (error) {
    console.error('Error loading user name:', error);
    return null;
  }
}

export async function saveUserName(name: string): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_NAME_KEY, name);
  } catch (error) {
    console.error('Error saving user name:', error);
  }
}

function generateMockHistory(): Record<string, DailyResult> {
  const history: Record<string, DailyResult> = {};
  const today = new Date();
  
  const mockScores = [
    [85.2, 72.1, 90.5, 67.8, 88.3],
    [78.4, 91.2, 55.6, 82.9, 74.3],
    [92.1, 88.7, 76.4, 81.2, 69.5],
    [65.3, 77.8, 84.1, 70.2, 91.6],
    [88.9, 82.4, 75.6, 93.1, 67.8],
    [71.2, 85.6, 79.3, 66.4, 88.7],
    [94.2, 78.5, 82.1, 69.9, 86.3],
    [76.8, 81.4, 73.2, 89.5, 68.7],
  ];

  for (let i = 1; i <= 8; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const scores = mockScores[i - 1] || mockScores[0];
    const colors = generateDailyColors(dateStr);
    
    history[dateStr] = {
      date: dateStr,
      colors,
      userColors: colors.map((_, idx) => {
        const variation = (100 - scores[idx]) * 0.5;
        const originalHex = colors[idx].replace('#', '');
        const r = Math.min(255, Math.max(0, parseInt(originalHex.substring(0, 2), 16) + Math.floor((Math.random() - 0.5) * variation)));
        const g = Math.min(255, Math.max(0, parseInt(originalHex.substring(2, 4), 16) + Math.floor((Math.random() - 0.5) * variation)));
        const b = Math.min(255, Math.max(0, parseInt(originalHex.substring(4, 6), 16) + Math.floor((Math.random() - 0.5) * variation)));
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      }),
      scores,
      averageScore: scores.reduce((a, b) => a + b, 0) / 5,
    };
  }
  
  return history;
}

const initialState: GameState = {
  lastPlayedDate: '',
  todayRoundsPlayed: 0,
  todayScores: [],
  history: {},
};

export async function loadGameState(): Promise<GameState> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      const state = JSON.parse(data);
      if (Object.keys(state.history || {}).length === 0) {
        state.history = generateMockHistory();
        await saveGameState(state);
      }
      return state;
    }
    
    const mockHistory = generateMockHistory();
    const newState = {
      ...initialState,
      history: mockHistory,
    };
    await saveGameState(newState);
    return newState;
  } catch (error) {
    console.error('Error loading game state:', error);
  }
  return { ...initialState, history: generateMockHistory() };
}

export async function saveGameState(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving game state:', error);
  }
}

export async function getOrInitializeTodayGame(): Promise<{
  state: GameState;
  colors: string[];
  isNewDay: boolean;
}> {
  let state = await loadGameState();
  const today = getTodayDateString();
  
  if (state.lastPlayedDate !== today) {
    if (state.lastPlayedDate && state.todayRoundsPlayed === 5) {
      const yesterdayResult: DailyResult = {
        date: state.lastPlayedDate,
        colors: generateDailyColors(state.lastPlayedDate),
        userColors: [],
        scores: state.todayScores,
        averageScore: state.todayScores.reduce((a, b) => a + b, 0) / 5,
      };
      state.history[state.lastPlayedDate] = yesterdayResult;
    }
    
    state = {
      ...initialState,
      lastPlayedDate: today,
      history: state.history,
    };
    await saveGameState(state);
    
    return {
      state,
      colors: generateDailyColors(today),
      isNewDay: true,
    };
  }
  
  return {
    state,
    colors: generateDailyColors(today),
    isNewDay: false,
  };
}

export async function saveRoundResult(
  userColor: string,
  score: number
): Promise<GameState> {
  const state = await loadGameState();
  
  const newState: GameState = {
    ...state,
    todayRoundsPlayed: state.todayRoundsPlayed + 1,
    todayScores: [...state.todayScores, score],
  };
  
  await saveGameState(newState);
  return newState;
}

export async function getHistory(): Promise<Record<string, DailyResult>> {
  const state = await loadGameState();
  return state.history;
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    await AsyncStorage.removeItem(USER_NAME_KEY);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}

export async function getGameForDate(date: string): Promise<{
  colors: string[];
  result?: DailyResult;
}> {
  const state = await loadGameState();
  const colors = generateDailyColors(date);
  const result = state.history[date];
  
  return { colors, result };
}
