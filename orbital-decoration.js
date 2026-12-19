/* Cursor displacement projected onto fixed orbits, with fast, bounded motion. */
(() => {
  const svg = document.querySelector('.celestial-decoration svg');
  if (!svg) return;
  const paths = [...svg.querySelectorAll('.orbit-path')];
  const planets = [...svg.querySelectorAll('.orbit-planet')];
  const trail = svg.querySelector('.cursor-trail');
  const trailGradient = svg.querySelector('#cursor-sunset');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TRAIL_LIFETIME = 480; // 25% slower fade than the former 360 ms.
  const MOTION_RATIO = .45;
  const burstLayer = svg.querySelector('.planet-bursts');
  const burstNodes = planets.map(() => {
    const make = name => document.createElementNS('http://www.w3.org/2000/svg', name);
    const group = make('g');
    group.setAttribute('opacity', '0');
    group.setAttribute('fill', '#eaa6a2');
    const ring = make('circle');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', '#d3a0c5');
    ring.setAttribute('stroke-width', '.7');
    const particles = Array.from({ length: 6 }, () => make('circle'));
    group.append(ring, ...particles);
    burstLayer.append(group);
    return { group, ring, particles };
  });
  const onScreen = p => p.x >= 18 && p.y >= 18 && p.x <= innerWidth - 18 && p.y <= innerHeight - 18;
  let tracks = [];
  let active = false;
  let frame = null;
  // Choose a different starting composition per page load, stable on resize.
  const offsets = [{ x: -80, y: -20 }, { x: 65, y: -45 }, { x: -15, y: 65 }]
    .map(offset => ({ x: offset.x + (Math.random() - .5) * 140, y: offset.y + (Math.random() - .5) * 100 }));
  let target = { x: innerWidth * (.65 + Math.random() * .25), y: innerHeight * (.65 + Math.random() * .25) };
  let previousPointer = null;
  let previousTime = null;
  let history = [];

  function rebuild() {
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    tracks = paths.map(path => {
      const length = path.getTotalLength();
      const matrix = path.getScreenCTM();
      const at = distance => {
        const p = path.getPointAtLength(Math.max(0, Math.min(length, distance)));
        return new DOMPoint(p.x, p.y).matrixTransform(matrix);
      };
      return {
        length, at, inverse,
        scale: Math.hypot(matrix.a ?? 1, matrix.b ?? 0),
        closed: path.tagName?.toLowerCase() === 'ellipse',
        position: 0, target: 0, velocity: 0, opacity: .4, start: 0, respawn: 0, burst: null, spawn: 1,
      };
    });
    chooseTargets(target);
    tracks.forEach((track, index) => {
      // Fall back to any visible portion if separation constraints have no solution.
      if (!onScreen(track.at(track.target))) {
        for (let i = 0; i <= 512; i++) {
          const candidate = track.length * i / 512;
          if (onScreen(track.at(candidate))) { track.target = candidate; break; }
        }
      }
      track.position = track.start = track.target;
      track.respawn = middleOfVisibleOrbit(track);
      burstNodes[index].group.setAttribute('opacity', '0');
    });
    renderPlanets(1);
    svg.querySelector('.orbit-planets').setAttribute('visibility', 'visible');
  }
  function middleOfVisibleOrbit(track) {
    // Use the center of the longest visible arc, well away from either screen edge.
    const runs = [];
    let start = null;
    const steps = 512;
    for (let i = 0; i <= steps; i++) {
      const visible = onScreen(track.at(track.length * i / steps));
      if (visible && start === null) start = i;
      if (start !== null && (!visible || i === steps)) {
        runs.push({ from: start, to: visible ? i : i - 1 });
        start = null;
      }
    }
    if (track.closed && runs.length > 1 && runs[0].from === 0 && runs[runs.length - 1].to === steps) {
      const first = runs.shift(), last = runs.pop();
      runs.push({ from: last.from, to: first.to + steps });
    }
    const middle = runs.sort((a, b) => (b.to - b.from) - (a.to - a.from))[0];
    if (!middle) return track.start;
    const center = (middle.from + middle.to) / 2;
    return (track.closed ? center % steps : center) / steps * track.length;
  }
  function chooseTargets(point) {
    const placed = [];
    tracks.forEach((track, index) => {
      // Find a nearby segment, then refine on the actual SVG geometry.
      let best = 0, score = Infinity;
      const aim = { x: point.x + offsets[index].x, y: point.y + offsets[index].y };
      const distance = position => {
        const p = track.at(position);
        if (!onScreen(p)) return Infinity;
        if (placed.some(other => Math.hypot(p.x - other.x, p.y - other.y) < 30)) return Infinity;
        if (placed.length === 2) {
          const [a, b] = placed;
          const separation = Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) /
            Math.hypot(b.x - a.x, b.y - a.y);
          if (separation < 18) return Infinity;
        }
        return (p.x - aim.x) ** 2 + (p.y - aim.y) ** 2;
      };
      for (let i = 0; i <= 128; i++) {
        const position = track.length * i / 128;
        const next = distance(position);
        if (next < score) { score = next; best = position; }
      }
      let low = Math.max(0, best - track.length / 128);
      let high = Math.min(track.length, best + track.length / 128);
      for (let i = 0; i < 14; i++) {
        const a = low + (high - low) / 3;
        const b = high - (high - low) / 3;
        const da = distance(a), db = distance(b);
        if (da < score) { score = da; best = a; }
        if (db < score) { score = db; best = b; }
        if (da < db) high = b; else low = a;
      }
      const screen = track.at(best);
      placed.push(screen);
      track.target = best;
    });
  }
  function renderPlanets(alpha) {
    tracks.forEach((track, index) => {
      const screen = track.at(track.position);
      const proximity = Math.exp(-Math.hypot(screen.x - target.x, screen.y - target.y) / 300);
      const brightness = .25 + proximity * .45 + .05 * (1 + Math.sin(track.position / track.length * Math.PI * 2 + index * 2));
      track.opacity += (brightness - track.opacity) * alpha;
      planets[index].setAttribute('opacity', track.burst ? 0 : track.opacity * track.spawn);
      const p = screen.matrixTransform(track.inverse);
      planets[index].setAttribute('cx', p.x);
      planets[index].setAttribute('cy', p.y);
    });
  }
  function advancePlanets(dt) {
    let moving = false;
    tracks.forEach((track, index) => {
      if (track.burst) return;
      let error = track.target - track.position;
      if (track.closed) error = ((error + track.length * 1.5) % track.length) - track.length / 2;
      if (Math.abs(error) * track.scale < .1) { track.velocity = 0; return; }
      // Cursor coordinates are CSS pixels, independent of mouse DPI settings.
      const maxSpeed = 12000 / track.scale;
      const desiredVelocity = Math.max(-maxSpeed, Math.min(maxSpeed, error / .035));
      // Acceleration and speed are both bounded, including after a fast cursor sweep.
      const acceleration = 240000 / track.scale * dt;
      track.velocity += Math.max(-acceleration, Math.min(acceleration, desiredVelocity - track.velocity));
      let step = track.velocity * dt;
      if (Math.sign(step) === Math.sign(error) && Math.abs(step) > Math.abs(error)) {
        step = error;
        track.velocity = 0;
      }
      const wrap = value => track.closed ? (value % track.length + track.length) % track.length : Math.max(0, Math.min(track.length, value));
      // Check the swept arc, not just its endpoint, even during a fast stroke.
      const samples = Math.max(1, Math.ceil(Math.abs(step) * track.scale / 6));
      let safe = track.position;
      for (let i = 1; i <= samples; i++) {
        const next = wrap(track.position + step * i / samples);
        if (!onScreen(track.at(next))) {
          track.position = safe;
          track.burst = { age: 0, point: track.at(safe) };
          track.velocity = 0;
          break;
        }
        safe = next;
      }
      if (!track.burst) track.position = safe;
      moving = true;
    });
    renderPlanets(1 - Math.exp(-dt * 8));
    return moving;
  }
  function updateBursts(dt) {
    let animating = false;
    tracks.forEach((track, index) => {
      if (track.burst) {
        animating = true;
        track.burst.age += dt;
        const progress = Math.min(1, track.burst.age / .24);
        const origin = track.burst.point.matrixTransform(track.inverse);
        const { group, ring, particles } = burstNodes[index];
        const radius = (3 + progress * 12) / track.scale;
        group.setAttribute('opacity', (1 - progress) * .65);
        ring.setAttribute('cx', origin.x);
        ring.setAttribute('cy', origin.y);
        ring.setAttribute('r', radius);
        particles.forEach((particle, i) => {
          const angle = i / particles.length * Math.PI * 2;
          particle.setAttribute('cx', origin.x + Math.cos(angle) * radius);
          particle.setAttribute('cy', origin.y + Math.sin(angle) * radius);
          particle.setAttribute('r', (1 - progress) * 1.5 / track.scale);
        });
        if (progress === 1) {
          group.setAttribute('opacity', '0');
          track.burst = null;
          track.position = track.target = track.respawn;
          track.spawn = 0;
        }
      } else if (track.spawn < 1) {
        animating = true;
        track.spawn = Math.min(1, track.spawn + dt / .2);
      }
    });
    return animating;
  }
  function schedule() {
    if (frame === null) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = null;
    if (motion.matches) { history = []; trail.setAttribute('opacity', '0'); return; }
    const dt = previousTime === null ? 1 / 60 : Math.min(Math.max((now - previousTime) / 1000, 0), 1 / 30);
    previousTime = now;
    const moving = active && advancePlanets(dt);
    const bursting = updateBursts(dt);
    if (bursting) renderPlanets(1 - Math.exp(-dt * 8));
    history = history.filter(p => now - p.time < TRAIL_LIFETIME);
    const inverse = svg.getScreenCTM()?.inverse();
    if (inverse && history.length) {
      const points = history.map(p => new DOMPoint(p.x, p.y).matrixTransform(inverse));
      const first = points[0], last = points[points.length - 1];
      trailGradient.setAttribute('x1', first.x);
      trailGradient.setAttribute('y1', first.y);
      trailGradient.setAttribute('x2', last.x + .01);
      trailGradient.setAttribute('y2', last.y + .01);
      trail.setAttribute('d', points.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' '));
      trail.setAttribute('opacity', .3 * (1 - (now - history[history.length - 1].time) / TRAIL_LIFETIME));
    } else trail.setAttribute('opacity', '0');
    if (moving || bursting || history.length) schedule();
    else previousTime = null;
  }
  function leave() { active = false; previousPointer = null; previousTime = null; tracks.forEach(track => { track.velocity = 0; }); }
  function projectMovement(dx, dy) {
    tracks.forEach(track => {
      if (track.burst || track.spawn < 1) return;
      // Sample the tangent at the destination so successive strokes follow curvature.
      const sample = distance => track.at(track.closed ? (distance % track.length + track.length) % track.length : distance);
      const before = sample(track.target - 1);
      const after = sample(track.target + 1);
      const tx = after.x - before.x, ty = after.y - before.y;
      const magnitude = Math.hypot(tx, ty);
      if (magnitude < .0001) return;
      const projected = (dx * tx + dy * ty) / magnitude;
      track.target += projected * MOTION_RATIO / track.scale;
      track.target = track.closed ? (track.target % track.length + track.length) % track.length : Math.max(0, Math.min(track.length, track.target));
    });
  }
  window.addEventListener('pointermove', event => {
    const eligible = !motion.matches && event.pointerType !== 'touch' &&
      event.clientX >= 0 && event.clientY >= 0 &&
      event.clientX <= innerWidth && event.clientY <= innerHeight;
    if (!eligible) { leave(); return; }
    active = true;
    const coalesced = event.getCoalescedEvents?.();
    const samples = coalesced?.length ? coalesced : [event];
    for (const sample of samples) {
      if (previousPointer) projectMovement(sample.clientX - previousPointer.x, sample.clientY - previousPointer.y);
      previousPointer = { x: sample.clientX, y: sample.clientY };
      target = { ...previousPointer };
      history.push({ ...previousPointer, time: performance.now() });
    }
    if (history.length > 64) history.splice(0, history.length - 64);
    schedule();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('resize', () => { leave(); history = []; rebuild(); });
  motion.addEventListener('change', () => { leave(); history = []; trail.setAttribute('opacity', '0'); tracks.forEach((track, index) => { track.burst = null; track.position = track.target = track.start; track.spawn = 1; burstNodes[index].group.setAttribute('opacity', '0'); }); renderPlanets(1); });
  rebuild();
})();
