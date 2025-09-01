import { useState, useEffect, useCallback } from 'react';
import type { breakTimer, ServiceWorkerMessage } from '../types/breakTimer';

export const useServiceWorkerTimers = () => {
  const [timers, setTimers] = useState<breakTimer[]>([]);
  const [isServiceWorkerReady, setIsServiceWorkerReady] = useState(false);

  // Send message to Service Worker
  const sendMessage = useCallback(async (type: string, data?: any): Promise<any> => {
    if (!navigator.serviceWorker.controller) {
      console.warn('[SW Hook] Service Worker not ready');
      return;
    }

    return new Promise((resolve, reject) => {
      const messageChannel = new MessageChannel();

      messageChannel.port1.onmessage = (event) => {
        if (event.data.type === 'ERROR') {
          reject(new Error(event.data.error));
        } else {
          resolve(event.data);
        }
      };

      navigator.serviceWorker.controller!.postMessage(
        { type, data },
        [messageChannel.port2]
      );
    });
  }, []);

  // Timer operations
  const createTimer = useCallback(async (timerData: Omit<breakTimer, 'id' | 'isNew' | 'createdAt'>) => {
    const timer: breakTimer = {
      ...timerData,
      id: crypto.randomUUID(),
      isNew: true,
      remainingSeconds: timerData.timeout * 60
    };

    await sendMessage('CREATE_TIMER', timer);
    return timer;
  }, [sendMessage]);

  const startTimer = useCallback(async (id: string) => {
    await sendMessage('START_TIMER', { id });
  }, [sendMessage]);

  const pauseTimer = useCallback(async (id: string) => {
    await sendMessage('PAUSE_TIMER', { id });
  }, [sendMessage]);

  const deleteTimer = useCallback(async (id: string) => {
    await sendMessage('DELETE_TIMER', { id });
  }, [sendMessage]);

  const updateTimer = useCallback(async (id: string, updates: Partial<breakTimer>) => {
    await sendMessage('UPDATE_TIMER', { id, updates });
  }, [sendMessage]);

  // Load all timers from Service Worker
  const loadTimers = useCallback(async () => {
    try {
      const response = await sendMessage('GET_ALL_TIMERS');
      if (response?.timers) {
        setTimers(response.timers);
      }
    } catch (error) {
      console.error('[SW Hook] Failed to load timers:', error);
    }
  }, [sendMessage]);

  // Handle messages from Service Worker
  useEffect(() => {
    const handleMessage = (event: MessageEvent<ServiceWorkerMessage>) => {
      const { type, timer, timers: allTimers, timerId } = event.data;

      switch (type) {
        case 'TIMER_CREATED':
          if (timer) {
            console.log('timer created', timer);
            setTimers(prev => [...prev, timer]);
          }
          break;

        case 'TIMER_UPDATE':
          if (timer) {
            setTimers(prev => prev.map(t => t.id === timer.id ? timer : t));
          }
          break;

        case 'TIMER_STARTED':
        case 'TIMER_PAUSED':
        case 'TIMER_UPDATED':
          if (timer) {
            setTimers(prev => prev.map(t => t.id === timer.id ? timer : t));
          }
          break;

        case 'TIMER_COMPLETE':
          if (timer) {
            setTimers(prev => prev.map(t => t.id === timer.id ? timer : t));
            // Handle timer completion (will be used for audio/notifications later)
            console.log('[SW Hook] Timer completed:', timer.id);
          }
          break;

        case 'TIMER_RESTART':
          if (timer) {
            setTimers(prev => prev.map(t => t.id === timer.id ? timer : t));
            console.log('[SW Hook] Timer restarted:', timer.id);
          }
          break;

        case 'TIMER_DELETED':
          if (timerId) {
            setTimers(prev => prev.filter(t => t.id !== timerId));
          }
          break;

        case 'ALL_TIMERS':
          if (allTimers) {
            setTimers(allTimers);
          }
          break;

        case 'ERROR':
          console.error('[SW Hook] Service Worker error:', event.data.error);
          break;

        default:
          console.warn('[SW Hook] Unknown message type:', type);
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);

    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, []);

  // Initialize Service Worker connection
  useEffect(() => {
    const initializeServiceWorker = async () => {
      if (!('serviceWorker' in navigator)) {
        console.error('[SW Hook] Service Worker not supported');
        return;
      }

      try {
        // Wait for Service Worker to be ready
        const registration = await navigator.serviceWorker.ready;

        if (registration.active) {
          setIsServiceWorkerReady(true);
          console.log('[SW Hook] Service Worker ready');

          // Load existing timers
          await loadTimers();
        }
      } catch (error) {
        console.error('[SW Hook] Service Worker initialization failed:', error);
      }
    };

    initializeServiceWorker();
  }, [loadTimers]);

  // Handle Service Worker controller changes (e.g., updates)
  useEffect(() => {
    const handleControllerChange = () => {
      console.log('[SW Hook] Service Worker controller changed');
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  return {
    timers,
    isServiceWorkerReady,
    createTimer,
    startTimer,
    pauseTimer,
    deleteTimer,
    updateTimer,
    loadTimers
  };
};
