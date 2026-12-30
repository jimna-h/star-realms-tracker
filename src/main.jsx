import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import tradeIcon from '../assets/trade-150x150.webp';
import combatIcon from '../assets/combat2-150x150.webp';
import spaceBackground from '../assets/blue-cosmic-dust-debris-rising-dark-rocky-surface-scattered-with-stars-moody-space-scene-with-wide-copy-space-great-scifi-posters-tech-visuals-title-cards_2101-1645.avif';

const initial = { player: 50, opponent: 50, trade: 0, combat: 0, flipped: false };

function App() {
  const [game, setGame] = useState(initial);
  const adjust = (key, amount) => setGame((g) => ({ ...g, [key]: Math.max(0, g[key] + amount) }));
  const pass = () => setGame((g) => ({ ...g, trade: 0, combat: 0, flipped: !g.flipped }));
  const reset = () => setGame(initial);

  const authority = (key, label, opposite = false) => (
    <section className={`authority ${opposite ? 'opponent' : ''}`} aria-label={`${label} authority`}>
      <button className="authority-change" onClick={() => adjust(key, -1)} aria-label={`Decrease ${label} authority`}>−</button>
      <div className="authority-total"><span>{game[key]}</span><small>AUTHORITY</small></div>
      <button className="authority-change" onClick={() => adjust(key, 1)} aria-label={`Increase ${label} authority`}>+</button>
    </section>
  );

  const resource = (key, label, image, tone) => (
    <div className={`resource ${tone}`}>
      <button onClick={() => adjust(key, -1)} aria-label={`Spend one ${label}`}>−</button>
      <div className="resource-readout">
        <img src={image} alt="" />
        <strong>{game[key]}</strong>
        <span>{label}</span>
      </div>
      <button onClick={() => adjust(key, 1)} aria-label={`Add one ${label}`}>+</button>
    </div>
  );

  return <main className="table" style={{ '--space-background': `url("${spaceBackground}")` }}>
    <header><span>STAR REALMS</span><button className="reset" onClick={reset} aria-label="Reset game">↻</button></header>
    {authority('opponent', 'Opponent', true)}
    <section className={`pool ${game.flipped ? 'flipped' : ''}`} aria-label="Turn pools">
      {resource('trade', 'TRADE', tradeIcon, 'trade')}
      <button className="pass" onClick={pass} aria-label="Pass turn: clear trade and combat, then rotate the pool row"><span>↻</span><small>PASS</small></button>
      {resource('combat', 'COMBAT', combatIcon, 'combat')}
    </section>
    {authority('player', 'Your', false)}
    <footer><span>TRADE &amp; COMBAT CLEAR WHEN YOU PASS</span></footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
