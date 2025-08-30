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
      <p>Spawn breaks in your day!</p>

      <div className="card">
        <button onClick={() => onClick()}>
          add a countdown
        </button>
      </div>

      {countList.map(item => {
        return <Counter value={item} />
      })}
    </>
  )
}

export default App
