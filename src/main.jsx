import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import tradeIcon from '../assets/trade-transparent.png';
import combatIcon from '../assets/combat-transparent.png';
import authorityIcon from '../assets/authority-transparent.png';
import spaceBackground from '../assets/blue-cosmic-dust-debris-rising-dark-rocky-surface-scattered-with-stars-moody-space-scene-with-wide-copy-space-great-scifi-posters-tech-visuals-title-cards_2101-1645.avif';

const makeInitial = () => {
  return { player: 50, opponent: 50, trade: 0, combat: 0, turns: 0, first: 0, rotationSteps: 0, animateRotation: true };
};

function App() {
  const [game, setGame] = useState(makeInitial);
  const gameRef = useRef(game);
  gameRef.current = game;
  const [recentLife, setRecentLife] = useState({ player: 0, opponent: 0 });
  const deltaTimers = useRef({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [highlightSeat, setHighlightSeat] = useState(null);
  const [choosingFirst, setChoosingFirst] = useState(false);
  const spinTimer = useRef(null);
  const holdTimer = useRef(null);
  const held = useRef(false);
  const lifeHold = useRef(null);
  const lifeRepeat = useRef(null);
  const pointerLife = useRef(false);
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
  const reset = () => chooseFirstPlayer(true);
  const startHold = () => {
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      setConfirmReset(true);
    }, 650);
  };
  const cancelHold = () => window.clearTimeout(holdTimer.current);
  const tapPass = () => {
    cancelHold();
    if (held.current) { held.current = false; return; }
    pass();
  };
  const startLifeChange = (key, delta) => (event) => {
    event.preventDefault();
    pointerLife.current = true;
    lifeHold.current = window.setTimeout(() => {
      adjust(key, delta * 10);
      lifeRepeat.current = window.setInterval(() => adjust(key, delta * 10), 400);
      lifeHold.current = null;
    }, 400);
  };
  const stopLifeChange = (key, delta) => (event) => {
    event.preventDefault();
    window.clearTimeout(lifeHold.current);
    window.clearInterval(lifeRepeat.current);
    if (lifeHold.current) adjust(key, delta);
    lifeHold.current = null;
    lifeRepeat.current = null;
    window.setTimeout(() => { pointerLife.current = false; }, 0);
  };
  const keyboardLifeChange = (key, delta) => (event) => {
    if (event.detail === 0 && !pointerLife.current) adjust(key, delta);
  };

  const authority = (key, label, seat, opposite = false) => (
    <section className={`authority ${opposite ? 'opponent' : ''} ${highlightSeat === seat ? 'starting' : ''}`} aria-label={`${label} authority`}>
      <button className="authority-change minus-hit" onPointerDown={startLifeChange(key, -1)} onPointerUp={stopLifeChange(key, -1)} onPointerCancel={(event) => { window.clearTimeout(lifeHold.current); window.clearInterval(lifeRepeat.current); lifeHold.current = null; lifeRepeat.current = null; pointerLife.current = false; }} onLostPointerCapture={(event) => { window.clearTimeout(lifeHold.current); window.clearInterval(lifeRepeat.current); lifeHold.current = null; lifeRepeat.current = null; pointerLife.current = false; }} onClick={keyboardLifeChange(key, -1)} aria-label={`Decrease ${label} authority`}>−</button>
      <div className="authority-total">
        <img src={authorityIcon} alt="" />
        <span>{game[key]}</span>
        {recentLife[key] !== 0 && <b className={`life-delta ${recentLife[key] < 0 ? 'loss' : 'gain'}`}>{recentLife[key] > 0 ? '+' : ''}{recentLife[key]}</b>}
      </div>
      <button className="authority-change plus-hit" onPointerDown={startLifeChange(key, 1)} onPointerUp={stopLifeChange(key, 1)} onPointerCancel={(event) => { window.clearTimeout(lifeHold.current); window.clearInterval(lifeRepeat.current); lifeHold.current = null; lifeRepeat.current = null; pointerLife.current = false; }} onLostPointerCapture={(event) => { window.clearTimeout(lifeHold.current); window.clearInterval(lifeRepeat.current); lifeHold.current = null; lifeRepeat.current = null; pointerLife.current = false; }} onClick={keyboardLifeChange(key, 1)} aria-label={`Increase ${label} authority`}>+</button>
    </section>
  );

  const resource = (key, label, image, tone) => (
    <div className={`resource ${tone}`}>
      <button className="resource-hit minus-hit" onClick={() => adjust(key, -1)} aria-label={`Spend one ${label}`}>−</button>
      <div className="resource-readout">
        <img src={image} alt="" />
        <strong>{game[key]}</strong>
      </div>
      <button className="resource-hit plus-hit" onClick={() => adjust(key, 1)} aria-label={`Add one ${label}`}>+</button>
    </div>
  );

  return <main className="table" style={{ '--space-background': `url("${spaceBackground}")` }}>
    {authority('opponent', 'Opponent', 1, true)}
    <section className="pool" style={{ '--turn-rotation': `${game.rotationSteps * 180}deg`, '--turn-transition': game.animateRotation ? 'transform .35s ease' : 'none' }} aria-label="Turn pools">
      {resource('trade', 'TRADE', tradeIcon, 'trade')}
      <button className="pass" disabled={choosingFirst} onPointerDown={startHold} onPointerUp={cancelHold} onPointerLeave={cancelHold} onPointerCancel={cancelHold} onContextMenu={(event) => event.preventDefault()} onClick={tapPass} aria-label="Pass turn; hold to reset game"><span>↻</span><small>PASS</small></button>
      {resource('combat', 'COMBAT', combatIcon, 'combat')}
    </section>
    {authority('player', 'Your', 0, false)}
    {confirmReset && <div className="dialog-backdrop" role="presentation" onClick={() => setConfirmReset(false)}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-title" onClick={(event) => event.stopPropagation()}>
        <h2 id="reset-title">Reset game?</h2>
        <div className="dialog-actions"><button onClick={() => setConfirmReset(false)}>Cancel</button><button className="confirm" onClick={() => { reset(); setConfirmReset(false); }}>Reset</button></div>
      </section>
    </div>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
