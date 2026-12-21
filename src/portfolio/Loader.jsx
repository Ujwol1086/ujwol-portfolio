import { useEffect, useMemo, useState } from 'react';
import { portfolio } from './content';

const STEPS = ['Loading portfolio', 'Preparing projects', 'Building interface', 'Ready'];
const FULL_NAME = portfolio.name;
const FILL_MS = 1300;
const MARK_AT = FILL_MS;
const PAIR_AT = MARK_AT + 780;
const NAME_AT = MARK_AT + 1480;
const EXIT_AT = MARK_AT + 3100;
const GONE_AT = EXIT_AT + 1140;

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function easeInOut(value) {
  const t = clamp(value);
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function pixelRank() {
  const order = Array.from({ length: 64 }, (_, index) => index).sort((a, b) => {
    const ha = (Math.sin(a * 12.9898) * 43758.5453 % 1 + 1) % 1;
    const hb = (Math.sin(b * 12.9898) * 43758.5453 % 1 + 1) % 1;
    return ha - hb;
  });
  const rank = [];
  order.forEach((cell, index) => { rank[cell] = index; });
  return rank;
}

const RANKS = pixelRank();

function blockStyle(index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  const noise = (Math.sin(index * 7.13) * 9973 % 1 + 1) % 1;
  return {
    '--d': `${Math.round((5 - col) * 45 + (3 - row) * 60 + noise * 90)}ms`,
    '--r': `${(noise - 0.5) * 16}deg`,
  };
}

export function shouldBoot() {
  return true;
}

export function Loader({ onReveal, onDone }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [phase, setPhase] = useState(reduce ? 'mark' : 'fill');
  const [percent, setPercent] = useState(reduce ? 100 : 0);
  const [beat, setBeat] = useState(reduce ? 'named' : 'idle');
  const pixels = useMemo(() => Array.from({ length: 64 }, (_, index) => {
    const x = index % 8;
    const y = Math.floor(index / 8);
    const quadrant = (y < 4 ? 0 : 2) + (x < 4 ? 0 : 1);
    return {
      x,
      y,
      quadrant,
      accent: RANKS[index] % 9 === 4,
      delay: `${Math.round(RANKS[index] / 64 * 1100)}ms`,
      tx: quadrant % 2,
      ty: quadrant > 1 ? 1 : 0,
    };
  }), []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('ua-booting');
    const timers = [];
    let frame = 0;
    let alive = true;

    const finish = () => {
      html.classList.remove('ua-booting');
      onDone();
    };

    if (reduce) {
      setPhase('mark');
      setBeat('named');
      setPercent(100);
      timers.push(window.setTimeout(() => { onReveal(); setPhase('exit'); }, 450));
      timers.push(window.setTimeout(finish, 850));
      return () => {
        alive = false;
        timers.forEach((id) => window.clearTimeout(id));
        html.classList.remove('ua-booting');
      };
    }

    const origin = performance.now();
    const tick = (now) => {
      if (!alive) return;
      const progress = clamp((now - origin) / FILL_MS);
      setPercent(Math.round(easeInOut(progress) * 100));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    timers.push(window.setTimeout(() => {
      setPhase('mark');
      setBeat('u');
    }, MARK_AT));
    timers.push(window.setTimeout(() => setBeat('paired'), PAIR_AT));
    timers.push(window.setTimeout(() => setBeat('named'), NAME_AT));

    timers.push(window.setTimeout(() => {
      setPhase('exit');
      onReveal();
    }, EXIT_AT));

    timers.push(window.setTimeout(finish, GONE_AT));

    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [onDone, onReveal, reduce]);

  const activeStep = Math.min(STEPS.length - 1, Math.floor(percent / 100 * STEPS.length + 1e-4));

  return (
    <div className={`ua-loader ua-loader--${phase}${beat === 'idle' ? '' : ` ua-loader--${beat}`}`} role="status" aria-live="polite" aria-label={`Loading ${percent}%`}>
      <div className="ua-loader-blocks" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => <i key={index} style={blockStyle(index)} />)}
      </div>
      <div className="ua-loader-stage" aria-hidden="true">
        <div className="ua-loader-grid">
          {pixels.map((pixel, index) => (
            <i
              key={index}
              className={`q${pixel.quadrant}${pixel.accent ? ' is-o' : ''}`}
              style={{ '--x': pixel.x, '--y': pixel.y, '--fd': pixel.delay, '--tx': pixel.tx, '--ty': pixel.ty }}
            />
          ))}
        </div>
        <p className="ua-loader-initials" aria-label="UA">
          <span className="ua-loader-u">U</span>
          <span className="ua-loader-a">A</span>
        </p>
        <p className="ua-loader-name">
          {FULL_NAME.split('').map((letter, index) => (
            <span key={`${letter}-${index}`}>
              <i style={{ '--i': index }}>{letter === ' ' ? '\u00a0' : letter}</i>
            </span>
          ))}
        </p>
      </div>
      <div className="ua-loader-log" aria-hidden="true">
        <span className="ua-loader-pct">{String(percent).padStart(3, '0')}</span>
        <ul>
          {STEPS.map((step, index) => (
            <li key={step} className={index < activeStep ? 'is-done' : index === activeStep ? 'is-on' : ''}>
              <i />{step}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
