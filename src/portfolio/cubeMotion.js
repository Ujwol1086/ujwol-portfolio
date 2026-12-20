import {
  ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, Group, MathUtils,
  Mesh, MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Quaternion, Scene,
  SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const { clamp, damp, lerp } = MathUtils;
const SHIP_LABELS = ['Accent · incoming', 'Snapping into place', 'Ready to ship'];
const CYCLE = 7.5;

const easeOutBack = (value) => {
  const t = clamp(value, 0, 1);
  return 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
};
const easeInCubic = (value) => clamp(value, 0, 1) ** 3;

export function mountCube(root) {
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const callout = root.querySelector('.ua-cube-callout');
  const calloutText = callout?.querySelector('span');
  const calloutMark = callout?.querySelector('i');
  const dragBadge = root.querySelector('.ua-cube-drag');
  const stage = root.closest('.ua-hero-stage') ?? root;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return;
  }
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(0, 0, 6.85);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const studio = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(studio, 0.045);
  scene.environment = reflection.texture;
  studio.dispose();
  pmrem.dispose();

  scene.add(new AmbientLight(0xffffff, 0.16));
  const addLight = (color, power, x, y, z) => {
    const light = new DirectionalLight(color, power);
    light.position.set(x, y, z);
    scene.add(light);
  };
  addLight(0xfff4e8, 2.8, -3.2, 6.4, 4.2);
  addLight(0xff5a1f, 3.4, 4.2, -1.8, -1.6);
  addLight(0xdfe6ff, 1.15, -4.6, 0.4, -3.2);

  const model = new Group();
  model.rotation.order = 'YXZ';
  scene.add(model);
  const shape = new RoundedBoxGeometry(1, 1, 1, 5, 0.09);
  const graphite = new MeshPhysicalMaterial({
    color: new Color('#0d0d0f'), metalness: 0.94, roughness: 0.28,
    envMapIntensity: 0.92, clearcoat: 0.7, clearcoatRoughness: 0.2,
  });
  const orange = new MeshPhysicalMaterial({
    color: new Color('#ff5a1f'), metalness: 0.34, roughness: 0.22,
    envMapIntensity: 0.9, clearcoat: 0.92, clearcoatRoughness: 0.12,
    emissive: new Color('#ff5a1f'), emissiveIntensity: 0.08,
  });

  const blocks = [];
  let index = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const mesh = new Mesh(shape, graphite);
    const base = new Vector3(x * 0.56, y * 0.56, z * 0.56);
    const axis = new Vector3(Math.sin(index * 2.1 + 1), Math.cos(index * 1.7), Math.sin(index * 3.3 + 2)).normalize();
    mesh.position.copy(base);
    model.add(mesh);
    blocks.push({ mesh, base, axis, index });
    index += 1;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const spin = { x: 0, y: 0, vx: 0, vy: 0 };
  const tilt = { x: 0, y: 0 };
  const pitch = 0.42, yaw = -0.7;
  const world = new Vector3();
  const tumble = new Quaternion();
  let pointer = null;
  let hover = 0, hoverGoal = 0, flash = 0, gap = 0.9;
  let ship = 7, phase = -1, cycleMark = 99;
  let progress = 0, smoothedScroll = 0, seconds = 0, last = 0, frame = 0;
  let visible = true, disposed = false, ready = false;
  model.rotation.set(pitch, yaw, 0.08);
  root.tabIndex = 0;
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', 'Interactive 3D cube. Drag or use arrow keys to rotate. Press Home to reset.');

  const running = () => visible && !document.hidden && !disposed;
  const schedule = () => {
    if (!frame && running()) frame = requestAnimationFrame(draw);
  };
  const setLabel = (next) => {
    if (next === phase || !calloutText) return;
    phase = next;
    calloutText.textContent = SHIP_LABELS[next];
    calloutMark?.classList.toggle('is-ok', next === 2);
    callout?.classList.remove('is-swap');
    void callout?.offsetWidth;
    callout?.classList.add('is-swap');
  };
  const paintShip = () => {
    blocks.forEach((block) => {
      block.mesh.material = block.index === ship ? orange : graphite;
    });
  };
  const placeDrag = (event) => {
    if (!dragBadge || !finePointer.matches) return;
    const bounds = root.getBoundingClientRect();
    dragBadge.style.left = `${event.clientX - bounds.left}px`;
    dragBadge.style.top = `${event.clientY - bounds.top}px`;
  };
  const resize = () => {
    const width = root.clientWidth, height = root.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    schedule();
  };
  const renderScroll = () => {
    const { top, height } = stage.getBoundingClientRect();
    progress = clamp((90 - top) / Math.max(height, 1), 0, 1);
    schedule();
  };
  const clearHover = () => {
    hoverGoal = 0;
    tilt.x = 0;
    tilt.y = 0;
    root.removeAttribute('data-hover');
    schedule();
  };
  const look = (event) => {
    if (event.pointerType === 'touch' || reduced.matches) return;
    const bounds = root.getBoundingClientRect();
    const nx = (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5;
    const ny = (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5;
    tilt.x = nx;
    tilt.y = ny;
    hoverGoal = clamp(1 - Math.hypot(nx, ny) / 0.42, 0, 1);
    root.setAttribute('data-hover', '');
    placeDrag(event);
    schedule();
  };
  const start = (event) => {
    if (pointer || !event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    spin.vx = spin.vy = 0;
    flash = 1;
    root.setPointerCapture(event.pointerId);
    root.setAttribute('data-dragging', '');
    schedule();
  };
  const drag = (event) => {
    if (event.pointerId !== pointer?.id) return;
    const now = performance.now();
    const dt = Math.max((now - pointer.time) / 1000, 0.012);
    const dx = (event.clientX - pointer.x) * 0.009;
    const dy = (event.clientY - pointer.y) * 0.006;
    spin.y += dx;
    spin.x = clamp(spin.x + dy, -1.2, 0.6);
    spin.vx = lerp(spin.vx, clamp(dy / dt, -4.3, 4.3), 0.48);
    spin.vy = lerp(spin.vy, clamp(dx / dt, -5.7, 5.7), 0.48);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.time = now;
    placeDrag(event);
    schedule();
  };
  const finish = (event) => {
    if (event.pointerId !== pointer?.id) return;
    if (event.type !== 'pointerup' || performance.now() - pointer.time > 90) spin.vx = spin.vy = 0;
    pointer = null;
    root.removeAttribute('data-dragging');
    if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
    schedule();
  };
  const key = (event) => {
    if (event.key === 'ArrowRight') spin.y += 0.24;
    else if (event.key === 'ArrowLeft') spin.y -= 0.24;
    else if (event.key === 'ArrowUp') spin.x = clamp(spin.x - 0.2, -1.2, 0.6);
    else if (event.key === 'ArrowDown') spin.x = clamp(spin.x + 0.2, -1.2, 0.6);
    else if (event.key === 'Home') spin.x = spin.y = 0;
    else return;
    event.preventDefault();
    spin.vx = spin.vy = 0;
    schedule();
  };

  function draw(now) {
    frame = 0;
    if (!running()) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    const animated = !reduced.matches;
    if (animated) seconds += dt;
    if (!ready && seconds > 0.12) ready = true;
    if (!pointer && animated) {
      spin.x = clamp(spin.x + spin.vx * dt, -1.2, 0.6);
      spin.y += spin.vy * dt;
      spin.vx *= Math.exp(-4.5 * dt);
      spin.vy *= Math.exp(-4.0 * dt);
    }
    if (!animated) spin.vx = spin.vy = 0;
    const damping = pointer ? 23 : 6;
    smoothedScroll = animated ? damp(smoothedScroll, progress, 7, dt) : 0;
    hover = animated ? damp(hover, hoverGoal, 8, dt) : 0;
    flash = animated ? flash * Math.exp(-3.7 * dt) : 0;
    if (flash < 0.01) flash = 0;

    const idle = animated ? 0.07 + 0.04 * Math.sin(seconds * 1.3) : 0;
    const gapGoal = !animated ? 0 : ready
      ? Math.max(0, idle + hover * 0.78 + flash * 1.1 - smoothedScroll * 0.3)
      : 0.9;
    gap = damp(gap, gapGoal, ready || !animated ? 4.4 : 8, dt);

    if (animated && !pointer) spin.y += (0.0032 + smoothedScroll * 0.02) * dt * 60;
    const goalX = pitch + spin.x + tilt.y * 0.35;
    const goalY = yaw + spin.y + tilt.x * 0.5;
    model.rotation.x = animated ? damp(model.rotation.x, goalX, damping, dt) : goalX;
    model.rotation.y = animated ? damp(model.rotation.y, goalY, damping, dt) : goalY;
    model.rotation.z = 0.08;
    model.position.y = animated ? Math.sin(seconds * 0.92) * 0.04 : 0;
    model.scale.setScalar(1 - smoothedScroll * 0.08);
    camera.position.z = 6.85 + gap * 0.42;

    let fly = 0, snapFlash = 0, nextPhase = 2;
    if (animated && ready) {
      const cycle = ((seconds - 1.2) % CYCLE + CYCLE) % CYCLE;
      if (cycle < cycleMark) {
        let best = -Infinity;
        model.updateMatrixWorld(true);
        for (const block of blocks) {
          block.mesh.getWorldPosition(world);
          const score = world.z + world.y * 0.3;
          if (score > best) {
            best = score;
            ship = block.index;
          }
        }
        paintShip();
      }
      cycleMark = cycle;
      if (cycle < 1.2) {
        fly = 1 - easeOutBack(cycle / 1.2);
        nextPhase = 0;
      } else if (cycle < 5.6) {
        fly = 0;
        snapFlash = Math.max(0, 1 - (cycle - 1.2) / 0.9);
        nextPhase = cycle < 2.2 ? 1 : 2;
      } else if (cycle < 6.6) {
        fly = easeInCubic((cycle - 5.6) / 1);
        nextPhase = 2;
      } else {
        fly = 1;
        nextPhase = 0;
      }
    } else {
      fly = ready ? 0 : 1;
      nextPhase = ready ? 2 : 0;
      cycleMark = 99;
    }
    setLabel(nextPhase);
    orange.emissiveIntensity = 0.08 + snapFlash * 0.85;
    root.style.setProperty('--cube-flash', snapFlash.toFixed(3));
    root.style.setProperty('--cube-shadow', `${-smoothedScroll * 36}px`);

    for (const block of blocks) {
      const { mesh, base, axis, index: blockIndex } = block;
      const spread = 1 + gap * 0.95;
      mesh.position.set(
        base.x * spread + axis.x * gap * 0.35,
        base.y * spread + axis.y * gap * 0.35,
        base.z * spread + axis.z * gap * 0.35,
      );
      tumble.setFromAxisAngle(axis, gap * (0.9 + blockIndex * 0.07));
      mesh.quaternion.copy(tumble);
      let scale = 1;
      if (blockIndex === ship) {
        mesh.position.x += fly * 5.6 * Math.sign(base.x);
        mesh.position.y += fly * 4 * Math.sign(base.y);
        mesh.position.z += fly * 3;
        mesh.rotateOnAxis(new Vector3(0.3, 0.8, 0.5).normalize(), fly * 3.2);
        scale = fly > 0.97 ? 0.001 : 1 - fly * 0.2;
      }
      mesh.scale.setScalar(scale);
      mesh.visible = scale > 0.01;
    }

    renderer.render(scene, camera);
    if (!root.hasAttribute('data-renderer')) root.dataset.renderer = '3d';
    if (animated) schedule();
  }

  paintShip();
  setLabel(0);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (!visible) clearHover();
    else schedule();
  }, { rootMargin: '80px' });
  observer.observe(root);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root);
  const onContextLoss = (event) => {
    event.preventDefault();
    cleanup();
  };
  const add = (node, name, listener, options) => {
    node.addEventListener(name, listener, options);
    return () => node.removeEventListener(name, listener, options);
  };
  const listeners = [
    add(root, 'pointermove', look, { passive: true }),
    add(root, 'pointerleave', () => { if (!pointer) clearHover(); }),
    add(root, 'pointerdown', start),
    add(root, 'pointermove', drag),
    ...['pointerup', 'pointercancel', 'lostpointercapture'].map((name) => add(root, name, finish)),
    add(root, 'keydown', key),
    add(window, 'scroll', renderScroll, { passive: true }),
    add(document, 'visibilitychange', schedule),
    add(reduced, 'change', schedule),
    add(canvas, 'webglcontextlost', onContextLoss),
  ];

  function cleanup() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    listeners.forEach((remove) => remove());
    renderer.dispose();
    reflection.dispose();
    shape.dispose();
    graphite.dispose();
    orange.dispose();
    root.removeAttribute('data-renderer');
    root.removeAttribute('data-dragging');
    root.removeAttribute('data-hover');
    root.removeAttribute('role');
    root.removeAttribute('tabindex');
    root.removeAttribute('aria-label');
  }

  resize();
  renderScroll();
  return cleanup;
}
