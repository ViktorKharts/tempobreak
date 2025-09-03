import type { ChangeEvent } from "react";
import type { breakTimer } from "../../types/breakTimer";

interface timerProps {
  breakTimer: breakTimer,
  play: (id: string) => void,
  pause: (id: string) => void,
  drop: (id: string) => Promise<void>,
  update: (id: string, e: ChangeEvent<HTMLInputElement>) => void
}

function Timer(props: timerProps) {
  const { breakTimer, drop, update, play, pause } = props;

  return (
    <div className={`
      overflow-hidden transition-all duration-500 ease-out
      ${breakTimer.isNew ? 'opacity-0' : 'opacity-100'}
      ${breakTimer.isRemoving ? 'timer-removing' : ''}
    `}>
      <div className="flex place-content-center gap-5">
        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          name="timeout"
          placeholder='20'
          type="number"
          max={120}
          min={0}
          defaultValue={breakTimer.timeout}
          onChange={(e: ChangeEvent<HTMLInputElement>) => update(breakTimer.id, e)}
        />

        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          name="interval"
          placeholder='10'
          type="number"
          max={120}
          min={0}
          defaultValue={breakTimer.interval}
          onChange={(e: ChangeEvent<HTMLInputElement>) => update(breakTimer.id, e)}
        />

        {breakTimer.state === 'PENDING' ?
          <button
            onClick={() => play(breakTimer.id)}
          >play</button> :

          <button
            onClick={() => pause(breakTimer.id)}
          >pause</button>
        }

        <button
          onClick={async () => await drop(breakTimer.id)}
        >remove</button>
      </div>
    </div>
  )
}

export default Timer;

