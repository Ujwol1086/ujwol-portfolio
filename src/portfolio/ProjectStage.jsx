import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const pad = (value) => String(value + 1).padStart(2, '0');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const art = ['</>', '01', '↗', '{ }', 'Aa'];

export function ProjectStage({ projects, Tags, heading }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [pin, setPin] = useState(false);
  const reduce = useReducedMotion();
  const count = projects.length;
  const current = projects[active] ?? projects[0];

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
      node.style.setProperty('--work-progress', progress.toFixed(4));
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
    window.scrollTo({
      top: top + span * ((index + 0.5) / count),
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  if (!pin) {
    return (
      <div className="ua-shell ua-section">
        {heading}
        <div className="ua-project-grid">
        {projects.map((project, i) => (
          <article key={project.title} className="ua-project">
            <div className={`ua-project-art ua-project-art--${i}`} aria-hidden="true">
              <span className="ua-art-index">0{i + 1} / 0{projects.length}</span>
              <span className="ua-art-mark">{art[i]}</span>
              <span className="ua-art-status">{project.status}</span>
            </div>
            <div className="ua-project-copy">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <Tags tags={project.tech} />
              <a className="ua-text-link" href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} on GitHub`}>View Project <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={root}
      className="ua-work-stage is-pin"
      style={{ height: `${count * 62 + 28}vh` }}
    >
      <div className="ua-work-stick">
        <div className="ua-shell ua-work-wrap">
          <div className="ua-work-copy">
            {heading}
            <p className="ua-mono ua-work-count"><b>{pad(active)}</b> / {pad(count - 1)}</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.title}
                initial={reduce ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -18 }}
                transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <p className="ua-mono ua-work-status">{current.status}</p>
                <h3>{current.title}</h3>
                <p>{current.description}</p>
                <Tags tags={current.tech} />
                <a className="ua-text-link" href={current.link} target="_blank" rel="noopener noreferrer" aria-label={`View ${current.title} on GitHub`}>View Project <span aria-hidden="true">↗</span></a>
              </motion.div>
            </AnimatePresence>
            <ol className="ua-work-index" aria-label="Projects">
              {projects.map((project, index) => (
                <li key={project.title}>
                  <button type="button" className={index === active ? 'is-act' : undefined} aria-current={index === active ? 'true' : undefined} onClick={() => jump(index)}>
                    <span>{pad(index)}</span>{project.title}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="ua-work-visual" aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.title}
                className={`ua-project-art ua-project-art--${active} ua-work-art`}
                initial={reduce ? false : { opacity: 0, scale: 1.06, y: 36 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.98, y: -24 }}
                transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <span className="ua-art-index">{pad(active)} / {pad(count - 1)}</span>
                <span className="ua-art-mark">{art[active]}</span>
                <span className="ua-art-status">{current.status}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
