import { useEffect, useRef } from 'react';
import { mountCube } from './cubeMotion';

export function HeroCube({ children }) {
  const cube = useRef(null);
  useEffect(() => mountCube(cube.current) ?? undefined, []);
  return (
    <div className="ua-cube" ref={cube} data-hero-cube>
      {children}
      <canvas aria-hidden="true" />
      <div className="ua-cube-callout" aria-hidden="true">
        <i />
        <span>Accent · incoming</span>
      </div>
      <div className="ua-cube-drag" aria-hidden="true">Drag</div>
    </div>
  );
}
