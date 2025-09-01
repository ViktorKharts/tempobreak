export interface breakTimer {
  id: string;
  isNew: boolean;
  timeout: number;          // Initial timeout in minutes
  interval: number;         // Cooldown interval in minutes
  state: timerState;
  // Service Worker timing properties
  startTime?: number;       // When timer was started (timestamp)
  endTime?: number;         // When timer should end (timestamp)
  remainingSeconds?: number; // Current remaining seconds
  cooldownEndTime?: number; // When cooldown should end (timestamp)
  cooldownRemainingSeconds?: number; // Current cooldown remaining seconds
  createdAt?: number;       // When timer was created (timestamp)
}

export type timerState = 'PENDING' | 'PLAYING' | 'COOLDOWN';

// Service Worker message types
export interface ServiceWorkerMessage {
  type: 'TIMER_UPDATE' | 'TIMER_COMPLETE' | 'TIMER_RESTART' | 'TIMER_CREATED' | 'TIMER_STARTED' | 'TIMER_PAUSED' | 'TIMER_DELETED' | 'TIMER_UPDATED' | 'ALL_TIMERS' | 'ERROR';
  timer?: breakTimer;
  timers?: breakTimer[];
  timerId?: string;
  error?: string;
}

