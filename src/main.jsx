import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import tradeIcon from '../assets/trade-256.png';
import combatIcon from '../assets/combat-256.png';
import authorityIcon from '../assets/authority-256.png';
import spaceBackground from '../assets/blue-cosmic-dust-debris-rising-dark-rocky-surface-scattered-with-stars-moody-space-scene-with-wide-copy-space-great-scifi-posters-tech-visuals-title-cards_2101-1645.avif';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

const makeInitial = () => {
  return { player: 50, opponent: 50, trade: 0, combat: 0, turns: 0, first: 0, rotationSteps: 0, animateRotation: true };
};

function HoldButton({ onStep, className, children, ...props }) {
  const timer = useRef(null);
  const pointer = useRef(null);
  const repeated = useRef(false);
  const stop = () => {
    window.clearTimeout(timer.current);
    pointer.current = null;
  };
  useEffect(() => stop, []);
  const release = (event) => {
    if (event.pointerId === pointer.current) stop();
  };
  return <button {...props} className={className}
    onPointerDown={(event) => {
      if (event.button !== 0 || pointer.current !== null) return;
      event.preventDefault();
      pointer.current = event.pointerId;
      repeated.current = false;
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
      const repeat = () => {
        repeated.current = true;
        onStep(10);
        timer.current = window.setTimeout(repeat, 400);
      };
      timer.current = window.setTimeout(repeat, 400);
    }}
    onPointerUp={(event) => {
      if (event.pointerId !== pointer.current) return;
      stop();
      if (!repeated.current) onStep(1);
    }}
    onPointerCancel={release}
    onLostPointerCapture={release}
    onClick={(event) => { if (event.detail === 0) onStep(1); }}
  >{children}</button>;
}

function App() {
  const [game, setGame] = useState(makeInitial);
  const gameRef = useRef(game);
  gameRef.current = game;
  const [recentLife, setRecentLife] = useState({ player: 0, opponent: 0 });
  const deltaTimers = useRef({});
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogRef = useRef(null);
  const [highlightSeat, setHighlightSeat] = useState(null);
  const [choosingFirst, setChoosingFirst] = useState(false);
  const spinTimer = useRef(null);
  const holdTimer = useRef(null);
  const held = useRef(false);
  const adjust = (key, amount) => {
    setGame((g) => ({ ...g, [key]: Math.max(0, g[key] + amount) }));
    if (key === 'player' || key === 'opponent') {
      const applied = Math.max(0, gameRef.current[key] + amount) - gameRef.current[key];
      setRecentLife((d) => ({ ...d, [key]: d[key] + applied }));
      window.clearTimeout(deltaTimers.current[key]);
      deltaTimers.current[key] = window.setTimeout(() => setRecentLife((d) => ({ ...d, [key]: 0 })), 2000);
    }
  };
  const pass = () => {
    const currentPlayer = (game.first + game.turns) % 2;
    const target = currentPlayer === 0 ? 'opponent' : 'player';
    if (game.combat > 0) adjust(target, -game.combat);
    setGame((g) => ({ ...g, trade: 0, combat: 0, turns: g.turns + 1, rotationSteps: g.rotationSteps + 1 }));
  };
  const chooseFirstPlayer = (resetTotals = false) => {
    window.clearTimeout(spinTimer.current);
    const winner = Math.floor(Math.random() * 2);
    let current = Math.floor(Math.random() * 2);
    let step = 0;
    setChoosingFirst(true);
    if (resetTotals) {
      setGame({ ...makeInitial(), first: game.first, rotationSteps: 0, animateRotation: false });
      setRecentLife({ player: 0, opponent: 0 });
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setHighlightSeat(winner);
      setGame((g) => ({ ...g, first: 0, turns: winner, rotationSteps: winner, animateRotation: true }));
      setChoosingFirst(false);
      spinTimer.current = window.setTimeout(() => setHighlightSeat(null), 900);
      return;
    }
    const tick = () => {
      if (step >= 10) {
        setHighlightSeat(winner);
        setGame((g) => ({ ...g, first: 0, turns: winner, rotationSteps: g.rotationSteps + winner, animateRotation: true }));
        spinTimer.current = window.setTimeout(() => {
          setHighlightSeat(null);
          setChoosingFirst(false);
          setGame((g) => ({ ...g, animateRotation: true }));
        }, 900);
        return;
      }
      setHighlightSeat(current);
      current = 1 - current;
      const delay = 70 + Math.round(24 * step * step / 9);
      step += 1;
      spinTimer.current = window.setTimeout(tick, delay);
    };
    tick();
  };
  useEffect(() => {
    chooseFirstPlayer();
    return () => window.clearTimeout(spinTimer.current);
  }, []);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmReset && !dialog.open) {
      dialog.showModal();
      dialog.querySelector('#reset-title')?.focus({ preventScroll: true });
    }
    else if (!confirmReset && dialog.open) dialog.close();
  }, [confirmReset]);
  const reset = () => chooseFirstPlayer(true);
  const startHold = () => {
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      setConfirmReset(true);
    }, 550);
  };
  const cancelHold = () => window.clearTimeout(holdTimer.current);
  const releasePass = () => {
    cancelHold();
    window.setTimeout(() => { held.current = false; }, 0);
  };
  const cancelPassHold = () => {
    cancelHold();
    held.current = false;
  };
  const tapPass = () => {
    cancelHold();
    if (held.current) { held.current = false; return; }
    pass();
  };
  const authority = (key, label, seat, opposite = false) => (
    <section className={`authority ${opposite ? 'opponent' : ''} ${highlightSeat === seat ? 'starting' : ''}`} aria-label={`${label} authority`}>
      <HoldButton className="authority-change minus-hit" onStep={(amount) => adjust(key, -amount)} aria-label={`Decrease ${label} authority`}>−</HoldButton>
      <div className="authority-total">
        <img src={authorityIcon} alt="" />
        <span aria-live="polite" aria-atomic="true">{game[key]}</span>
        {recentLife[key] !== 0 && <b className={`life-delta ${recentLife[key] < 0 ? 'loss' : 'gain'}`}>{recentLife[key] > 0 ? '+' : ''}{recentLife[key]}</b>}
      </div>
      <HoldButton className="authority-change plus-hit" onStep={(amount) => adjust(key, amount)} aria-label={`Increase ${label} authority`}>+</HoldButton>
    </section>
  );

  const resource = (key, label, image, tone) => (
    <div className={`resource ${tone}`}>
      <button className="resource-hit minus-hit" onClick={() => adjust(key, -1)} aria-label={`Spend one ${label}`}>−</button>
      <div className="resource-readout">
        <img src={image} alt="" />
        <strong aria-live="polite" aria-atomic="true">{game[key]}</strong>
      </div>
      <button className="resource-hit plus-hit" onClick={() => adjust(key, 1)} aria-label={`Add one ${label}`}>+</button>
    </div>
  );

  return <main className="table" style={{ '--space-background': `url("${spaceBackground}")` }}>
    {authority('opponent', 'Opponent', 1, true)}
    <section className="pool" style={{ '--turn-rotation': `${game.rotationSteps * 180}deg`, '--turn-transition': game.animateRotation ? 'transform .35s ease' : 'none' }} aria-label="Turn pools">
      {resource('trade', 'TRADE', tradeIcon, 'trade')}
      <button className="pass" disabled={choosingFirst} onPointerDown={(event) => { event.preventDefault(); try { event.currentTarget.setPointerCapture(event.pointerId); } catch {} startHold(); }} onPointerUp={releasePass} onPointerCancel={cancelPassHold} onLostPointerCapture={releasePass} onContextMenu={(event) => event.preventDefault()} onClick={tapPass} aria-label="Pass turn; hold to reset game"><span>↻</span><small>PASS</small></button>
      {resource('combat', 'COMBAT', combatIcon, 'combat')}
    </section>
    {authority('player', 'Your', 0, false)}
    <dialog ref={dialogRef} className="confirm-dialog" aria-labelledby="reset-title" onCancel={() => setConfirmReset(false)} onClickCapture={(event) => { if (held.current) { event.preventDefault(); event.stopPropagation(); held.current = false; } }}>
        <h2 id="reset-title" tabIndex="-1" autoFocus onContextMenu={(event) => event.preventDefault()} onSelectStart={(event) => event.preventDefault()}>Reset game?</h2>
        <div className="dialog-actions"><button onClick={() => setConfirmReset(false)}>Cancel</button><button className="confirm" onClick={() => { reset(); setConfirmReset(false); }}>Reset</button></div>
    </dialog>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
