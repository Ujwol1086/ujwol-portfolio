import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const ease = [0.2, 0.8, 0.2, 1];

export function Rise({ children, className, delay = 0, as = 'div', id }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      id={id}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.28 }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </Tag>
  );
}

export function SplitHeading({ id, children, className = '' }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const text = String(children);
  const words = text.split(/\s+/).filter(Boolean);
  const shown = reduce || inView;
  return (
    <h2 id={id} ref={ref} className={`ua-split ${className}`.trim()} aria-label={text}>
      {words.map((word, index) => (
        <span className="ua-split-w" aria-hidden="true" key={`${word}-${index}`}>
          <motion.span
            className="ua-split-i"
            initial={false}
            animate={{ y: shown ? '0%' : '108%' }}
            transition={{ duration: reduce ? 0 : 0.9, delay: shown && !reduce ? index * 0.055 : 0, ease: [0.2, 0.75, 0.2, 1] }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}
