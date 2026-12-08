// Components
import Title from './Components/Title';
import SideBar from './Components/SideBar.js';
import Countdown from './Components/Countdown.js';
import Stopwatch from './Components/Stopwatch.js';
//== Components ==

// React Imports
import { useState } from 'react';
//== React Imports ==

import './App.css';

function ShowStopWatch(){
  return (
    <main className='main'>
      <Title/>
      <Stopwatch/>
    </main>
  )
}

function ShowCountDown(){
  return (
    <main className='main2'>
      <Title/>
      <Countdown/>
    </main>
  )
}

function App() {
  const [active, setActive] = useState("stopwatch");

  return (
    <div className="App">
      <SideBar active={active} onChange={setActive} />

      {active === 'stopwatch' ? <ShowStopWatch/> : <ShowCountDown/>}
      
    </div>
  );
}

export default App;
