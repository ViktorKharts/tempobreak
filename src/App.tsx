import { useState } from 'react'
import './App.css'
import Counter from './components/counter/Counter';

interface listItem {
  id: string;
  isNew: boolean;
}

function App() {
  const [countList, setCountList] = useState([] as listItem[]);

  const onClick = () => {
    const newItem = {
      id: crypto.randomUUID(),
      isNew: true,
    };

    setCountList(prev => [...prev, newItem]);

    setTimeout(() => {
      setCountList(prev => prev.map(item =>
        item.id === newItem.id ? { ...item, isNew: false } : item
      ));
    }, 10);
  }

  return (
    <>
      <h1>Tempobreak</h1 >
      <p className='pt-2'>Spawn breaks in your day!</p>

      <div className="p-8">
        <button
          className="disabled:!cursor-not-allowed disabled:!border-none"
          onClick={() => onClick()}
          disabled={countList.length >= 3}
        >
          + add a countdown
        </button>
      </div>

      <div className='flex flex-col place-content-center gap-3'>
        {countList.map(listItem => (
          <Counter
            key={listItem.id}
            isNew={listItem.isNew}
          />
        ))}
      </div>
    </>
  )
}

export default App
