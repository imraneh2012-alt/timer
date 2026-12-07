import { useState, useEffect, useRef } from "react";

// Material UI components
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CloseIcon from '@mui/icons-material/Close';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
//== Material UI components ==

import '../Style/Countdown.css';
// Countdown component: set a time, start/pause/reset, saved times
// Countdown component: set a time, start/pause/reset, saved times

const pad = (n) => String(n).padStart(2, "0");

const STORAGE_KEY = "countdown-presets";

function loadPresets() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return saved.map((p) => (typeof p === "number" ? { sec: p, name: "" } : p));
  }
  catch { return []; }
}

// ---- Sound: a short beep alarm made with the Web Audio API (no file needed) ----
let audioCtx = null;

// called on Start click, because browsers only allow sound after a user action
function unlockAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch {}
}

function playAlarm() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const beeps = [0, 0.25, 0.5, 1.0, 1.25, 1.5]; // two groups of 3 beeps (seconds)
  beeps.forEach((t) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880; // note A5
    gain.gain.setValueAtTime(0.0001, now + t);
    gain.gain.exponentialRampToValueAtTime(0.3, now + t + 0.02); // quick fade in
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.2); // fade out
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now + t);
    osc.stop(now + t + 0.22);
  });
}

function formatPreset(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return [h && h + "h", m && m + "m", s && s + "s"].filter(Boolean).join(" ");
}

const endRef = useRef; // time (ms) when the countdown hits zero

export default function Countdown() {
  const [time, setTime] = useState({ h: 0, m: 5, s: 0 });
  const [left, setLeft] = useState(null); // seconds left; null = setting the time
  const [running, setRunning] = useState(false);
  const [presets, setPresets] = useState(loadPresets);
  const [presetName, setPresetName] = useState("");

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(presets)); } catch {}
  }, [presets]);

  const total = time.h * 3600 + time.m * 60 + time.s;
  const alreadySaved = presets.some((p) => p.sec === total);

  
// read the real clock instead of counting ticks: stays exact even if the tab was in the background
    useEffect(() => {
        if (!running) return;
        const tick = () => setLeft(Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000)));
        const id = setInterval(tick, 250); // React skips the re-render when the second hasn't changed
        return () => clearInterval(id);
    }, [running]);


  useEffect(() => {
    if (left === 0) {
      setRunning(false);
      playAlarm();
    }
  }, [left]);

  function change(unit, value) {
    const max = unit === "h" ? 99 : 59;
    const n = Math.min(max, Math.max(0, parseInt(value, 10) || 0));
    setTime({ ...time, [unit]: n });
  }

  function start() {
    unlockAudio();
    const secs = left === null || left === 0 ? total : left;
    endRef.current = Date.now() + secs * 1000;
    setLeft(secs);
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setLeft(null);
  }

  function savePreset() {
    if (total === 0 || alreadySaved) return;
    setPresets([...presets, { sec: total, name: presetName.trim() }].sort((a, b) => a.sec - b.sec));
    setPresetName("");
  }

  function removePreset(sec) {
    setPresets(presets.filter((p) => p.sec !== sec));
  }

  function applyPreset(sec) {
    setTime({ h: Math.floor(sec / 3600), m: Math.floor((sec % 3600) / 60), s: sec % 60 });
  }

  const fields = [["h", "hours"], ["m", "min"], ["s", "sec"]];

  return (
    <section className="countdown">
      {left === null ? (
        <div className="setup">
          <div className="time-set">
            {fields.flatMap(([unit, label], i) => [
              i > 0 && <span key={unit + "-colon"} className="colon">:</span>,
              <label key={unit} className="field">
                <input
                  type="number" inputMode="numeric"
                  value={pad(time[unit])}
                  onChange={(e) => change(unit, e.target.value.slice(-2))}
                  onFocus={(e) => e.target.select()}
                />
                {label}
              </label>,
            ])}
          </div>
          <div className="save-row">
            <input
              className="name-input" type="text" maxLength={20}
              placeholder="Name (optional)" aria-label="Name for this time"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && savePreset()}
            />
            <button className="btn chip-add" onClick={savePreset} disabled={total === 0 || alreadySaved}>
              <span className="icon"><BookmarkAddIcon/></span>Save time
            </button>
          </div>
          {presets.length > 0 && (
            <div className="presets">
              {presets.map((p) => (
                <span key={p.sec} className="chip">
                  <button className="chip-set" onClick={() => applyPreset(p.sec)}>
                    {p.name && <strong>{p.name}</strong>}{p.name && " · "}{formatPreset(p.sec)}
                  </button>
                  <button className="chip-remove" onClick={() => removePreset(p.sec)} aria-label={"Remove " + (p.name || formatPreset(p.sec))}>
                    <span className="icon"><CloseIcon/></span>
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={"display" + (left === 0 ? " done" : "")}>
          {left === 0
            ? "Time's up"
            : `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`}
        </div>
      )}

      <div className="controls">
        {running ? (
          <button className="btn primary" onClick={() => setRunning(false)}>
            <span className="icon"><PauseIcon/></span>Pause
          </button>
        ) : (
          <button className="btn primary" onClick={start} disabled={total === 0}>
            <span className="icon"><PlayArrowIcon/></span>{left > 0 ? "Resume" : "Start"}
          </button>
        )}
        <button className="btn" onClick={reset} disabled={left === null}>
          <span className="icon"><RestartAltIcon/></span>Reset
        </button>
      </div>
    </section>
  );
}