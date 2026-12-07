// Components
import Title from './Components/Title';
import SideBar from './Components/SideBar.js';
import Countdown from './Components/Countdown.js'
//== Components ==

// React Imports
import { useState } from 'react';
//== React Imports ==

import './App.css';

function App() {
  const [active, setActive] = useState("stopwatch");

  return (
    <div className="App">
      <SideBar active={active} onChange={setActive} />

      <main className='main'>
        <Title/>
        {active === "countdown"
          ? <Countdown />
          : <p className="section-name">{active === 'stopwatch' ? "Stopwatch" : "Countdown"}</p>}
      </main>
    </div>
  );
}

export default App;
