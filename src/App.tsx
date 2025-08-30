import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  const onClick = async () => {
    const [tab] = await chrome.tabs.query({ active: true });
    console.log('This is the tab: ', tab);
    setCount((count) => count + 1);
  }

  return (
    <>
      <h1>Tempobreak</h1>
      <p>Spawn more breaks in your day!</p>
      <div className="card">
        <button onClick={() => onClick()}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
