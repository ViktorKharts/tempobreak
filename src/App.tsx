import { type ChangeEvent } from 'react'
import './App.css'
import Timer from './components/timer/Timer';
import { useServiceWorkerTimers } from './hooks/useServiceWorkerTimers';

function App() {
  const {
    timers,
    createTimer,
    startTimer,
    pauseTimer,
    deleteTimer,
    updateTimer
  } = useServiceWorkerTimers();

  const addTimer = async () => {
    try {
      await createTimer({
        timeout: 20,
        interval: 10,
        state: 'PENDING',
      });
    } catch (error) {
      console.error('Failed to create timer:', error);
    }
  }

  const removeTimer = async (id: string) => {
    try {
      // Set isNew to true for fade-out animation
      const timer = timers.find(t => t.id === id);
      if (timer) {
        await deleteTimer(id);
      }
    } catch (error) {
      console.error('Failed to remove timer:', error);
    }
  }

  const handleUpdateTimer = async (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.name as 'timeout' | 'interval';
    const value = +event.target.value;

    try {
      await updateTimer(id, { [name]: value });
    } catch (error) {
      console.error('Failed to update timer:', error);
    }
  }

  const playTimer = async (id: string) => {
    try {
      await startTimer(id);
    } catch (error) {
      console.error('Failed to start timer:', error);
    }
  }

  const handlePauseTimer = async (id: string) => {
    try {
      await pauseTimer(id);
    } catch (error) {
      console.error('Failed to pause timer:', error);
    }
  }

  return (
    <>
      <h1>Tempobreak</h1 >
      <p className='pt-2'>Spawn breaks in your day!</p>

      <div className="p-8">
        <button
          className="disabled:!cursor-not-allowed disabled:!border-none"
          onClick={() => addTimer()}
          disabled={timers.length >= 3}
        >
          + add a countdown
        </button>
      </div>

      <div className='flex flex-col place-content-center gap-3'>
        {timers.map(breakTimer => (
          <Timer
            key={breakTimer.id}
            breakTimer={breakTimer}
            play={playTimer}
            pause={handlePauseTimer}
            drop={removeTimer}
            update={handleUpdateTimer}
          />
        ))}
      </div>
    </>
  )
}

export default App;

