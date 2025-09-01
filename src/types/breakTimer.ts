export interface breakTimer {
  id: string;
  isNew: boolean;
  timeout: number;
  interval: number;
  state: timerState;
}

export type timerState = 'PENDING' | 'PLAYING' | 'COOLDOWN';

