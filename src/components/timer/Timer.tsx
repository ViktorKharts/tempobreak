import type { breakTimer } from "../../types/breakTimer";

interface timerProps {
  breakTimer: breakTimer,
  drop: (id: string) => Promise<void>
}

function Timer(props: timerProps) {
  const { breakTimer, drop } = props;

  return (
    <>
      <div className={`
        flex place-content-center gap-5 transition-opacity duration-500 ease-in-out 
        ${breakTimer.isNew ? 'opacity-0' : 'opacity-100'}
      `}>
        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          placeholder='20'
          type="number"
          max={120}
          min={0}
          value={breakTimer.timeout}
        />

        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          placeholder='10'
          type="number"
          max={120}
          min={0}
          value={breakTimer.interval}
        />

        <button>play</button>

        <button
          onClick={async () => await drop(breakTimer.id)}
        >remove</button>
      </div >
    </>
  )
}

export default Timer;

