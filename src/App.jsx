import { useCallback, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HeroCube } from './portfolio/HeroCube';
import { Loader, shouldBoot } from './portfolio/Loader';
import { ProjectStage } from './portfolio/ProjectStage';
import { Rise, SplitHeading } from './portfolio/Reveal';
import { SkillStack } from './portfolio/SkillStack';
import { portfolio } from './portfolio/content';
import './portfolio/reference.css';
import profile from './assets/ProfileCircle.png';

const sections = [
  ['01', 'About', '#about'],
  ['02', 'Projects', '#projects'],
  ['03', 'Experience', '#experience'],
  ['04', 'Skills', '#skills'],
];

const ease = [0.2, 0.8, 0.2, 1];

function Action({ href, children, accent = false, download = false, external = false }) {
  return (
    <a
      className={`ua-action${accent ? ' ua-action--orange' : ''}`}
      href={href}
      download={download || undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {children}<b aria-hidden="true">{download ? '↓' : '↗'}</b>
    </a>
  );
}

function Header() {
  return (
    <header className="ua-header ua-shell">
      <a className="ua-brand" href="#home"><span aria-hidden="true"><i /><i /><i /><i /></span>Ujwol Aryal</a>
      <nav className="ua-desktop-nav" aria-label="Main navigation">
        {sections.map(([n, label, href]) => <a key={href} href={href}><b>{n}</b> {label}</a>)}
      </nav>
      <div className="ua-header-contact"><Action href="#contact">Contact</Action></div>
      <details className="ua-mobile-nav">
        <summary>Menu <span aria-hidden="true">+</span></summary>
        <nav aria-label="Mobile navigation">
          {[...sections, ['05', 'Contact', '#contact']].map(([n, label, href]) =>
            <a key={href} href={href} onClick={(event) => { event.currentTarget.closest('details').open = false; }}><b>{n}</b> {label}</a>
          )}
        </nav>
      </details>
    </header>
  );
}

function CubeFallback() {
  const x = [57, 32], y = [-57, 32], z = -65;
  const blocks = [0, 1].flatMap((level) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => ({ a, b, level })));
  return (
    <svg className="ua-cube-fallback" viewBox="0 0 420 360" role="presentation" aria-hidden="true">
      <defs>
        <linearGradient id="uaSteelTop" x2="0.88" y2="1"><stop stopColor="#787475" /><stop offset="1" stopColor="#29292d" /></linearGradient>
        <linearGradient id="uaSteelLeft" x2="1" y2="1"><stop stopColor="#47464b" /><stop offset=".85" stopColor="#151518" /></linearGradient>
        <linearGradient id="uaSteelRight" x2="1" y2=".9"><stop stopColor="#2e2d31" /><stop offset="1" stopColor="#111115" /></linearGradient>
        <linearGradient id="uaOrangeTop" x2=".76" y2="1"><stop stopColor="#ffd5a9" /><stop offset=".39" stopColor="#ff8d47" /><stop offset="1" stopColor="#ff531c" /></linearGradient>
        <linearGradient id="uaOrangeLeft" x2=".8" y2="1"><stop stopColor="#f66a2f" /><stop offset="1" stopColor="#9c2809" /></linearGradient>
        <linearGradient id="uaOrangeRight" x2=".8" y2="1"><stop stopColor="#f04c15" /><stop offset="1" stopColor="#70290f" /></linearGradient>
        <radialGradient id="uaFloor"><stop stopColor="#e057244b" /><stop offset="1" stopColor="#100f1000" /></radialGradient>
      </defs>
      <ellipse cx="210" cy="299" rx="148" ry="30" fill="url(#uaFloor)" />
      <g className="ua-cube-float">
        {blocks.map(({ a, b, level }) => {
          const p = [210 + (a * x[0] + b * y[0]) * 1.085, 202 + (a * x[1] + b * y[1]) * 1.085 + level * z * 1.085];
          const orange = a === 1 && b === 0 && level === 1;
          const tone = orange ? 'Orange' : 'Steel';
          const coords = (items) => items.map(([u, v]) => `${u},${v}`).join(' ');
          return (
            <g key={`${a}-${b}-${level}`} transform={`translate(${p.join(' ')})`}>
              <g className={orange ? 'ua-cube-accent' : undefined} stroke={orange ? '#ffad75' : '#666368'} strokeOpacity={orange ? '.65' : '.62'} strokeWidth="1.2" strokeLinejoin="round">
                <polygon points={coords([y, [0, 64], [0, 129], [-57, 97]])} fill={`url(#ua${tone}Left)`} />
                <polygon points={coords([[0, 64], x, [57, 97], [0, 129]])} fill={`url(#ua${tone}Right)`} />
                <polygon points={coords([[0, 0], x, [0, 64], y])} fill={`url(#ua${tone}Top)`} />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Hero({ ready }) {
  const hero = useRef(null);
  const reduce = useReducedMotion();
  const show = reduce || ready;
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const leftShift = useTransform(scrollYProgress, [0, 1], ['0vw', '-10vw']);
  const rightShift = useTransform(scrollYProgress, [0, 1], ['0vw', '10vw']);
  const cubeShift = useTransform(scrollYProgress, [0, 1], ['0vh', '-8vh']);
  const cubeScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  return (
    <div className="ua-hero" id="home" ref={hero}>
      <Header />
      <div className="ua-hero-inner ua-shell">
        <motion.div
          className="ua-hero-meta ua-mono"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.7, ease }}
        >
          <span>[01] {portfolio.role}</span><span className="ua-availability"><i /> Available for work</span><span>Kathmandu, Nepal</span>
        </motion.div>
        <div className="ua-hero-stage">
          <h1 className="ua-wordmark" aria-label={portfolio.name}>
            <span className="ua-wordmark-line">
              <motion.span style={reduce ? undefined : { x: leftShift }} initial={reduce ? false : { y: '110%' }} animate={{ y: show ? '0%' : '110%' }} transition={{ duration: 1, ease }}>Ujwol</motion.span>
            </span>
            <span className="ua-wordmark-line">
              <motion.span style={reduce ? undefined : { x: rightShift }} initial={reduce ? false : { y: '110%' }} animate={{ y: show ? '0%' : '110%' }} transition={{ duration: 1, delay: 0.08, ease }}>Aryal<span aria-hidden="true">.</span></motion.span>
            </span>
          </h1>
          <motion.div className="ua-cube-motion" style={reduce ? undefined : { y: cubeShift, scale: cubeScale }}>
            <HeroCube><CubeFallback /></HeroCube>
          </motion.div>
        </div>
        <motion.div
          className="ua-hero-bottom"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.85, delay: 0.28, ease }}
        >
          <div>
            <p>{portfolio.intro}</p>
            <div className="ua-actions"><Action href="#projects" accent>View My Work</Action><Action href="#contact">Get In Touch</Action></div>
          </div>
          <dl className="ua-hero-index">
            <div><dt>React / Next.js</dt><dd>Frontend</dd></div>
            <div><dt>Node.js / FastAPI</dt><dd>Backend</dd></div>
            <div><dt>AWS / Docker</dt><dd>Deployment</dd></div>
          </dl>
        </motion.div>
      </div>
    </div>
  );
}

function Heading({ label, id, children }) {
  return (
    <div className="ua-section-head">
      <Rise as="p" className="ua-mono">{`[ ${label} ]`}</Rise>
      <SplitHeading id={id}>{children}</SplitHeading>
    </div>
  );
}

function Tags({ tags }) {
  return <ul className="ua-tags" aria-label="Technologies">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>;
}

function About() {
  const reduce = useReducedMotion();
  return (
    <section className="ua-light ua-about" id="about" aria-labelledby="ua-about-title">
      <div className="ua-shell ua-section">
        <Heading label="01 / PROFILE" id="ua-about-title">About Me</Heading>
        <div className="ua-about-grid">
          <div>
            <Rise as="p" className="ua-lead">{portfolio.aboutIntro}</Rise>
            <Rise as="p" delay={0.08}>{portfolio.about}</Rise>
            <Rise as="h3" className="ua-focus-title" delay={0.12}>Engineering Focus</Rise>
            <div className="ua-focus">
              {portfolio.focus.map((item, index) => (
                <Rise key={item.title} delay={0.08 + index * 0.06}>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </Rise>
              ))}
            </div>
          </div>
          <Rise className="ua-about-photo" delay={0.1}>
            <figure>
              <motion.img src={profile} alt="Ujwol Aryal" loading="lazy" initial={reduce ? false : { scale: 1.06 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 1.4, ease: [0.16, 0.84, 0.24, 1] }} />
              <figcaption className="ua-mono">[ {portfolio.name} ]</figcaption>
            </figure>
          </Rise>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="ua-light" id="projects" aria-labelledby="ua-work-title">
      <ProjectStage projects={portfolio.projects} Tags={Tags} heading={<Heading label="02 / WORK" id="ua-work-title">Featured Projects</Heading>} />
    </section>
  );
}

function Experience() {
  return (
    <section className="ua-dark" id="experience" aria-labelledby="ua-experience-title">
      <div className="ua-shell ua-section">
        <Heading label="03 / EXPERIENCE" id="ua-experience-title">Professional Journey</Heading>
        <div className="ua-experience">
          {portfolio.experience.map((item, i) => (
            <Rise as="article" key={item.company} delay={i * 0.05}>
              <div className="ua-experience-key ua-mono"><span>0{i + 1}</span><span>{item.period}<br />{item.location}</span></div>
              <div><h3>{item.title}</h3><p className="ua-company">{item.company}</p><p>{item.description}</p><Tags tags={item.technologies} /></div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" aria-labelledby="ua-skills-title">
      <SkillStack skills={portfolio.skills} />
      <div className="ua-light">
        <div className="ua-shell ua-section ua-skill-practices">
          <Rise className="ua-practices">
            <h3>How I Work</h3>
            <ul>{portfolio.practices.map((item) => <li key={item}>{item}</li>)}</ul>
          </Rise>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const resume = `${import.meta.env.BASE_URL}Ujwol%20Aryal%20-%20Resume.pdf`;
  return (
    <section className="ua-dark ua-contact" id="contact" aria-labelledby="ua-contact-title">
      <div className="ua-shell ua-section">
        <div className="ua-section-head">
          <Rise as="p" className="ua-mono">[ 05 / CONTACT ]</Rise>
          <Rise as="h2" id="ua-contact-title">Let’s Get In Touch<span aria-hidden="true">.</span></Rise>
        </div>
        <Rise as="p">{portfolio.contactIntro}</Rise>
        <Rise className="ua-actions" delay={0.08}><Action href={portfolio.links.email} accent>Start a Conversation</Action><Action href={resume} download>Download Resume</Action></Rise>
        <Rise as="ul" className="ua-contact-links" delay={0.12}>
          <li><a href={portfolio.links.email}>Email ↗</a></li><li><a href={portfolio.links.linkedin}>LinkedIn ↗</a></li>
          <li><a href={portfolio.links.github}>GitHub ↗</a></li><li><a href={portfolio.links.phone}>Phone ↗</a></li>
        </Rise>
      </div>
    </section>
  );
}

export default function App() {
  const [booting, setBooting] = useState(shouldBoot);
  const [ready, setReady] = useState(false);
  const reveal = useCallback(() => setReady(true), []);
  const finish = useCallback(() => setBooting(false), []);

  return (
    <>
      {booting && <Loader onReveal={reveal} onDone={finish} />}
    <div className="ua">
      <a className="ua-skip" href="#main-content">Skip to content</a>
      <main id="main-content">
        <Hero ready={ready} />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <footer className="ua-dark"><div className="ua-shell ua-footer ua-mono"><span>Ujwol Aryal / Kathmandu, Nepal</span><a href="#home">Back to top ↑</a></div></footer>
    </div>
    </>
  );
}
