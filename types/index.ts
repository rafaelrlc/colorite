export interface RGB {
  r: number;
  g: number;
  b: number;
}

export type HexColor = string;

export interface GameRound {
  targetColor: HexColor;
  userColor: HexColor | null;
  score: number | null;
  completed: boolean;
}

export interface DailyGame {
  date: string;
  colors: HexColor[];
  rounds: GameRound[];
  currentIndex: number;
  completed: boolean;
}

export interface DailyResult {
  date: string;
  colors: HexColor[];
  userColors: HexColor[];
  scores: number[];
  averageScore: number;
}

export interface GameState {
  lastPlayedDate: string;
  todayRoundsPlayed: number;
  todayScores: number[];
  history: Record<string, DailyResult>;
}

export type GameScreen = 'loading' | 'memorize' | 'create' | 'result' | 'completed';

export interface ResultParams {
  targetColor: HexColor;
  userColor: HexColor;
  score: number;
  roundIndex: number;
  totalRounds: number;
}
