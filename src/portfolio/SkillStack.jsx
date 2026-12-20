import { useEffect, useRef, useState } from 'react';

const pad = (value) => String(value + 1).padStart(2, '0');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function SkillStack({ skills }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(0);
  const [pin, setPin] = useState(false);
  const count = skills.length;
  const current = skills[active] ?? skills[0];

  useEffect(() => {
    const media = matchMedia('(min-width: 1100px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPin(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!pin) return undefined;
    const node = root.current;
    if (!node) return undefined;
    let frame = 0;
    const read = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const view = window.innerHeight || 1;
      const progress = rect.height > view * 1.05 ? clamp(-rect.top / (rect.height - view), 0, 1) : 0;
      node.style.setProperty('--skill-progress', progress.toFixed(4));
      const next = Math.min(count - 1, Math.max(0, Math.floor(progress * count * 0.9999)));
      setActive((currentIndex) => (currentIndex === next ? currentIndex : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pin, count]);

  const jump = (index) => {
    setActive(index);
    const node = root.current;
    if (!pin || !node) return;
    const top = node.getBoundingClientRect().top + window.scrollY;
    const span = Math.max(node.offsetHeight - window.innerHeight, 0);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: top + span * ((index + 0.5) / count),
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      ref={root}
      className={`ua-skill-stack${pin ? ' is-pin' : ' is-list'}`}
      style={pin ? { height: `${Math.max(2, count) * 58 + 40}vh` } : undefined}
    >
      {pin ? (
        <div className="ua-skill-stick">
          <div className="ua-shell ua-skill-wrap">
            <div className="ua-skill-copy">
              <div>
                <p className="ua-mono">[ 03 / STACK ]</p>
                <h2 id="ua-skills-title">Skills &amp; Expertise</h2>
              </div>
              <div className="ua-skill-panel" key={current.name}>
                <p className="ua-skill-count ua-mono"><b>{pad(active)}</b> / {pad(count - 1)}</p>
                <h3>{current.name}</h3>
                <ul className="ua-tags" aria-label={`${current.name} technologies`}>
                  {current.stack.split(', ').map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </div>
              <ol className="ua-skill-index" aria-label="Skill layers">
                {skills.map((skill, index) => (
                  <li key={skill.name}>
                    <button type="button" className={index === active ? 'is-act' : undefined} aria-current={index === active ? 'true' : undefined} onClick={() => jump(index)}>
                      <span>{pad(index)}</span>{skill.name}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="ua-skill-scene" aria-hidden="true">
              <div className="ua-skill-iso">
                {skills.map((skill, index) => (
                  <div
                    key={skill.name}
                    className={`ua-skill-slab${index === active ? ' is-act' : ''}${index < active ? ' is-past' : ''}`}
                    style={{ '--z': count - 1 - index }}
                  >
                    <div className="ua-skill-top">
                      <span className="ua-skill-num">{pad(index)}</span>
                      <span className="ua-skill-name">{skill.name}</span>
                      <span className="ua-skill-grid" />
                    </div>
                    <div className="ua-skill-face ua-skill-face--front" />
                    <div className="ua-skill-face ua-skill-face--side" />
                  </div>
                ))}
              </div>
              <p className="ua-skill-cap ua-mono"><i />{pad(active)} · {current.name}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="ua-shell ua-skill-list">
          <p className="ua-mono">[ 03 / STACK ]</p>
          <h2 id="ua-skills-title">Skills &amp; Expertise</h2>
          <ul className="ua-skill-acc">
            {skills.map((skill, index) => {
              const expanded = open === index;
              return (
                <li key={skill.name} className={expanded ? 'is-open' : undefined}>
                  <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : index)}>
                    <span className="ua-mono">{pad(index)}</span>
                    <strong>{skill.name}</strong>
                    <i aria-hidden="true" />
                  </button>
                  <div className="ua-skill-acc-body" hidden={!expanded}>
                    <ul className="ua-tags" aria-label={`${skill.name} technologies`}>
                      {skill.stack.split(', ').map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
