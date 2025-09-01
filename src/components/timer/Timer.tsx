import type { ChangeEvent } from "react";
import type { breakTimer } from "../../types/breakTimer";

interface timerProps {
  breakTimer: breakTimer,
  play: (id: string) => void,
  pause: (id: string) => void,
  drop: (id: string) => Promise<void>,
  update: (id: string, e: ChangeEvent<HTMLInputElement>) => Promise<void>
}

// Helper function to format time as MM:SS
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Helper function to get state-specific styling
const getStateStyles = (state: breakTimer['state']) => {
  switch (state) {
    case 'PLAYING':
      return 'border-green-500 bg-green-50';
    case 'COOLDOWN':
      return 'border-blue-500 bg-blue-50';
    default:
      return 'border-gray-300 bg-white';
  }
};

function Timer(props: timerProps) {
  const { breakTimer, drop, update, play, pause } = props;

  const handleInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    // Only allow updates when timer is in PENDING state
    if (breakTimer.state === 'PENDING') {
      await update(breakTimer.id, e);
    }
  };

  return (
    <>
      <div className={`
        flex place-content-center items-center gap-5 p-4 rounded-lg border-2 transition-all duration-500 ease-in-out opacity-100 translate-y-0
        ${getStateStyles(breakTimer.state)}
      `}>
        {/* Timer Display */}
        <div className="flex flex-col items-center min-w-20">
          <div className="text-2xl font-mono font-bold">
            {breakTimer.state === 'PLAYING' && breakTimer.remainingSeconds !== undefined ?
              formatTime(breakTimer.remainingSeconds) :
              formatTime((breakTimer.remainingSeconds ?? breakTimer.timeout * 60))
            }
          </div>
          <div className="text-xs text-gray-600 uppercase tracking-wide">
            {breakTimer.state === 'COOLDOWN' ?
              `Break: ${formatTime(breakTimer.cooldownRemainingSeconds ?? 0)}` :
              breakTimer.state.toLowerCase()
            }
          </div>
        </div>

        {/* Timeout Input */}
        <div className="flex flex-col items-center">
          <input
            className="w-16 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            name="timeout"
            placeholder='20'
            type="number"
            max={120}
            min={1}
            value={breakTimer.timeout}
            onChange={handleInputChange}
            disabled={breakTimer.state !== 'PENDING'}
          />
          <label className="text-xs text-gray-600 mt-1">work (min)</label>
        </div>

        {/* Interval Input */}
        <div className="flex flex-col items-center">
          <input
            className="w-16 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            name="interval"
            placeholder='10'
            type="number"
            max={120}
            min={1}
            value={breakTimer.interval}
            onChange={handleInputChange}
            disabled={breakTimer.state !== 'PENDING'}
          />
          <label className="text-xs text-gray-600 mt-1">break (min)</label>
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          {breakTimer.state === 'PENDING' ? (
            <button
              className="px-4 py-2 bg-green-500 text-black rounded-md hover:bg-green-600 transition-colors"
              onClick={() => play(breakTimer.id)}
            >
              ▶
            </button>
          ) : breakTimer.state === 'PLAYING' ? (
            <button
              className="px-4 py-2 bg-orange-500 text-black rounded-md hover:bg-orange-600 transition-colors"
              onClick={() => pause(breakTimer.id)}
            >
              ⏸
            </button>
          ) : (
            <button
              className="px-4 py-2 bg-gray-400 text-black rounded-md cursor-not-allowed"
              disabled
            >
              🔄 Break
            </button>
          )}

          <button
            className="px-4 py-2 bg-red-500 text-black rounded-md hover:bg-red-600 transition-colors"
            onClick={async () => await drop(breakTimer.id)}
          >
            🗑
          </button>
        </div>
      </div>
    </>
  )
}

export default Timer;

