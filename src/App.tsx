import { useState } from 'react'
import './App.css'
import Counter from './components/counter/Counter';

function App() {
  const [countList, setCountList] = useState([] as string[]);

  const onClick = () => {
    setCountList((list: string[]) => {
      const newList = [...list, "hello"];
      return newList;
    });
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
        {countList.map(() => {
          return <Counter />
        })}
      </div>
    </>
  )
}

export default App
