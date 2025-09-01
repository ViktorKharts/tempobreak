import './Counter.css'

function Counter() {
  return (
    <>
      <div className="flex place-content-center gap-5">
        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          placeholder='20'
          type="number"
          max={120}
          min={0}
        />

        <input
          className="w-12 text-center bg-white rounded-md hover:cursor-pointer focus:outline-none duration-300 transition-all ease-in-out"
          placeholder='10'
          type="number"
          max={120}
          min={0}
        />

        <button>play</button>
      </div>
    </>
  )
}

export default Counter 
