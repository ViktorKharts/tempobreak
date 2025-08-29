import type { StoredTimer } from '../types/timer';
import { AudioManager } from '../utils/audio';

class TimerManager {
  private audioManager: AudioManager;
  private timerInterval: number | null = null;
  private breakInterval: number | null = null;

  private inputScreen!: HTMLElement;
  private timerScreen!: HTMLElement;
  private breakScreen!: HTMLElement;
  private minutesInput!: HTMLInputElement;
  private timerDisplay!: HTMLElement;
  private breakCountdown!: HTMLElement;
  private startButton!: HTMLElement;
  private stopButton!: HTMLElement;

  constructor() {
    this.audioManager = new AudioManager();
    this.initializeElements();
    this.attachEventListeners();
    this.loadSavedState();
  }

  private initializeElements() {
    this.inputScreen = document.getElementById('input-screen')!;
    this.timerScreen = document.getElementById('timer-screen')!;
    this.breakScreen = document.getElementById('break-screen')!;
    this.minutesInput = document.getElementById('minutes-input') as HTMLInputElement;
    this.timerDisplay = document.getElementById('timer-display')!;
    this.breakCountdown = document.getElementById('break-countdown')!;
    this.startButton = document.getElementById('start-timer')!;
    this.stopButton = document.getElementById('stop-timer')!;
  }

  private attachEventListeners() {
    this.startButton.addEventListener('click', () => this.startTimer());
    this.stopButton.addEventListener('click', () => this.stopTimer());
    this.minutesInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.startTimer();
      }
    });
  }

  private async loadSavedState() {
    try {
      const result = await chrome.storage.local.get(['timerData']);
      if (result.timerData) {
        const savedTimer: StoredTimer = result.timerData;
        this.resumeFromSavedState(savedTimer);
      }
    } catch (error) {
      console.error('Failed to load saved state:', error);
    }
  }

  private resumeFromSavedState(savedTimer: StoredTimer) {
    if (savedTimer.status === 'RUNNING' && savedTimer.state.startedAt) {
      const elapsed = Math.floor((Date.now() - savedTimer.state.startedAt) / 1000);
      const totalSeconds = savedTimer.state.minutes * 60;
      const timeLeft = Math.max(0, totalSeconds - elapsed);

      if (timeLeft > 0) {
        this.showTimerScreen();
        this.startCountdown(timeLeft);
      } else {
        this.triggerBreakTime();
      }
    } else if (savedTimer.status === 'BREAK_TIME') {
      this.showBreakScreen();
    }
  }

  private async startTimer() {
    const minutes = parseInt(this.minutesInput.value) || 20;

    if (minutes < 1 || minutes > 120) {
      alert('Please enter a valid number of minutes (1-120)');
      return;
    }

    const timerData: StoredTimer = {
      state: {
        minutes,
        timeLeft: minutes * 60,
        isRunning: true,
        isBreakTime: false,
        startedAt: Date.now()
      },
      config: {
        minutes,
        autoRestart: true,
        breakDuration: 10
      },
      status: 'RUNNING'
    };

    await this.saveTimerData(timerData);
    this.showTimerScreen();
    this.startCountdown(minutes * 60);
  }

  private startCountdown(seconds: number) {
    let timeLeft = seconds;
    this.updateTimerDisplay(timeLeft);

    this.timerInterval = window.setInterval(() => {
      timeLeft--;
      this.updateTimerDisplay(timeLeft);

      if (timeLeft <= 0) {
        this.completeTimer();
      }
    }, 1000);
  }

  private async completeTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    await this.audioManager.playBreakReminder();
    this.triggerBreakTime();
  }

  private async triggerBreakTime() {
    const timerData: StoredTimer = {
      state: {
        minutes: 0,
        timeLeft: 0,
        isRunning: false,
        isBreakTime: true,
        startedAt: null
      },
      config: {
        minutes: 20,
        autoRestart: true,
        breakDuration: 10
      },
      status: 'BREAK_TIME'
    };

    await this.saveTimerData(timerData);
    this.showBreakScreen();
    this.startBreakCountdown();
  }

  private startBreakCountdown() {
    let breakTime = 10;
    this.breakCountdown.textContent = breakTime.toString();

    this.breakInterval = window.setInterval(() => {
      breakTime--;
      this.breakCountdown.textContent = breakTime.toString();

      if (breakTime <= 0) {
        this.restartTimer();
      }
    }, 1000);
  }

  private async restartTimer() {
    if (this.breakInterval) {
      clearInterval(this.breakInterval);
      this.breakInterval = null;
    }

    this.showInputScreen();
    await this.clearTimerData();
  }

  private async stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (this.breakInterval) {
      clearInterval(this.breakInterval);
      this.breakInterval = null;
    }

    this.showInputScreen();
    await this.clearTimerData();
  }

  private updateTimerDisplay(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    this.timerDisplay.textContent =
      `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  private showInputScreen() {
    this.inputScreen.classList.remove('hidden');
    this.timerScreen.classList.add('hidden');
    this.breakScreen.classList.add('hidden');
  }

  private showTimerScreen() {
    this.inputScreen.classList.add('hidden');
    this.timerScreen.classList.remove('hidden');
    this.breakScreen.classList.add('hidden');
  }

  private showBreakScreen() {
    this.inputScreen.classList.add('hidden');
    this.timerScreen.classList.add('hidden');
    this.breakScreen.classList.remove('hidden');
  }

  private async saveTimerData(data: StoredTimer) {
    try {
      await chrome.storage.local.set({ timerData: data });
    } catch (error) {
      console.error('Failed to save timer data:', error);
    }
  }

  private async clearTimerData() {
    try {
      await chrome.storage.local.remove(['timerData']);
    } catch (error) {
      console.error('Failed to clear timer data:', error);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new TimerManager();
});
