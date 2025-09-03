import { useState, type ChangeEvent } from 'react'
import './App.css'
import Timer from './components/timer/Timer';
import type { breakTimer } from './types/breakTimer';

function App() {
  const [countList, setCountList] = useState([] as breakTimer[]);

  const addTimer = () => {
    const newItem: breakTimer = {
      id: crypto.randomUUID(),
      isNew: true,
      isRemoving: false,
      timeout: 20,
      interval: 10,
      state: 'PENDING',
    };

    setCountList(prev => [...prev, newItem]);

    setTimeout(() => {
      setCountList(prev => prev.map(item =>
        item.id === newItem.id ? { ...item, isNew: false } : item
      ));
    }, 10);
  }

  const removeTimer = async (id: string) => {
    setCountList(prev => prev.map(item =>
      item.id === id ? { ...item, isRemoving: true } : item
    ));

    await new Promise((res) => setTimeout(res, 500));

    setCountList(prev => prev.filter(item =>
      item.isRemoving !== true
    ));
  }

  const updateTimer = (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.name;
    const value = +event.target.value;
    const timer = countList.find(item => item.id === id) as breakTimer;
    if (name === 'timeout') {
      return timer['timeout'] = value;
    }
    return timer['interval'] = value;
  }

  const playTimer = async (id: string) => {
    const timer = countList.find(item => item.id === id) as breakTimer;
    timer.state = 'PLAYING';
    setCountList(prev => prev.map(item =>
      item.id === timer.id ? { ...item, ...timer } : item
    ));
  }

  const pauseTimer = (id: string) => {
    const timer = countList.find(item => item.id === id) as breakTimer;
    timer.state = 'PENDING';
    setCountList(prev => prev.map(item =>
      item.id === timer.id ? { ...item, ...timer } : item
    ));
  }

  return (
    <>
      <h1>Tempobreak</h1 >
      <p className='pt-2'>Spawn breaks in your day!</p>

      <div className="p-8">
        <button
          className="disabled:!cursor-not-allowed disabled:!border-none"
          onClick={() => addTimer()}
          disabled={countList.length >= 3}
        >
          + add a countdown
        </button>
      </div>

      <div className='flex flex-col place-content-center gap-3'>
        {countList.map(breakTimer => (
          <Timer
            key={breakTimer.id}
            breakTimer={breakTimer}
            play={playTimer}
            pause={pauseTimer}
            drop={removeTimer}
            update={updateTimer}
          />
        ))}
      </div>
    </>
  )
}

export default App;

