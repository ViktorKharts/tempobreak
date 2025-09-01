function Counter({ id = "", isNew = true, drop = async () => { } }: { id: string, isNew: boolean, drop: (id: string) => Promise<void> }) {
  return (
    <>
      <div className={`
        flex place-content-center gap-5 transition-opacity duration-500 ease-in-out 
        ${isNew ? 'opacity-0' : 'opacity-100'}
      `}>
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

        <button
          onClick={async () => await drop(id)}
        >remove</button>
      </div >
    </>
  )
}

export default Counter 
