// React Hooks
import { useState, useEffect, useRef, useLayoutEffect } from 'react';
//== React Hooks ==

// Material UI Components
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import OutlinedFlagIcon from '@mui/icons-material/OutlinedFlag';
//== Material UI Components ==

import '../Style/Stopwatch.css';

// 83450 ms -> "01:23.45" (hours appear only when needed)
function formatMs(ms) {
  const two = (n) => String(n).padStart(2, "0");
  const cs = Math.floor(ms / 10) % 100;
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000) % 60;
  const h = Math.floor(ms / 3600000);
  return (h ? two(h) + ":" : "") + two(m) + ":" + two(s) + "." + two(cs);
}

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0); // ms shown on screen
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]); // total time at each lap, newest first

  const startRef = useRef(0); // performance.now() when the current run started
  const baseRef = useRef(0); // ms saved from earlier runs (before pauses)

  const displayRef = useRef(null); // the time <div>, updated directly while running

  // While running: write the time straight into the <div> once per screen frame.
  // This skips React completely (no re-render of the buttons and laps 60+ times a second).
  useEffect(() => {
    if (!running) return;
    let frame;
    let lastText = "";
    const loop = () => {
      const text = formatMs(baseRef.current + performance.now() - startRef.current);
      if (text !== lastText) { // only touch the page when the text really changed
        displayRef.current.textContent = text;
        lastText = text;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  // While stopped (start, pause, reset): show the saved time.
  useLayoutEffect(() => {
    if (!running) displayRef.current.textContent = formatMs(elapsed);
  }, [elapsed, running]);

  function start() {
    startRef.current = performance.now();
    setRunning(true);
  }

  function pause() {
    baseRef.current += performance.now() - startRef.current;
    setElapsed(baseRef.current);
    setRunning(false);
  }

  function lap() {
    const now = baseRef.current + performance.now() - startRef.current;
    setLaps((prev) => [now, ...prev]);
  }

  function reset() {
    baseRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  return (
    <section className="stopwatch">
      <div className="sw-display" ref={displayRef} role="timer" />

      <div className="controls">
        {running ? (
          <button className="btn primary" onClick={pause}>
            <span className="icon"><PauseIcon/></span>Pause
          </button>
        ) : (
          <button className="btn primary" onClick={start}>
            <span className="icon"><PlayArrowIcon/></span>{elapsed > 0 ? "Resume" : "Start"}
          </button>
        )}

        {running ? (
          <button className="btn" onClick={lap}>
            <span className="icon"><OutlinedFlagIcon/></span>Lap
          </button>
        ) : (
          <button className="btn" onClick={reset} disabled={elapsed === 0}>
            <span className="icon"><RestartAltIcon/></span>Reset
          </button>
        )}
      </div>

      {laps.length > 0 && (
        <ol className="laps">
          {laps.map((total, i) => {
            const number = laps.length - i;
            const previous = laps[i + 1] || 0;
            return (
              <li key={number}>
                <span className="lap-number">Lap {number}</span>
                <span>{formatMs(total - previous)}</span>
                <span className="lap-total">{formatMs(total)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}