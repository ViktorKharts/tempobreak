export interface StoredTimer {
  state: TimerState;
  config: TimerConfig;
  status: TimerStatus;
}

export interface TimerState {
  minutes: number;
  timeLeft: number;
  isRunning: boolean;
  isBreakTime: boolean;
  startedAt: number | null;
}

export interface TimerConfig {
  minutes: number;
  autoRestart: boolean;
  breakDuration: number;
}

export type TimerStatus = 'INPUT' | 'RUNNING' | 'PAUSED' | 'BREAK_TIME';

