/* Continuous, quiet background meteors; paused offscreen and for reduced motion. */
(() => {
  const canvas = document.querySelector('.meteor-shower');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['168,139,214', '230,143,183', '245,174,134'];
  let frame = null, started = 0, meteors = [], width = 0, height = 0;
  let still = false;

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    ctx.clearRect(0, 0, width, height);
  }
  function protectContent() {
    // Clear these areas even when a control has a transparent background.
    document.querySelectorAll('button, a, [role="button"], .minimal-header, .portrait-space, .folder-panel').forEach(element => {
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.display === 'none') return;
      for (const rect of element.getClientRects()) {
        if (rect.width && rect.height) ctx.clearRect(rect.left - 10, rect.top - 10, rect.width + 20, rect.height + 20);
      }
    });
  }
  function draw(now) {
    frame = null;
    const elapsed = now - started;
    ctx.clearRect(0, 0, width, height);
    const envelope = still ? 1 : Math.min(1, elapsed / 500);
    meteors.forEach(meteor => {
      if (!still && elapsed > meteor.born + meteor.life) Object.assign(meteor, makeMeteor(elapsed + 100 + Math.random() * 300));
      const age = still ? meteor.life / 2 : elapsed - meteor.born;
      if (age < 0) return;
      const progress = age / meteor.life;
      const intensity = Math.max(0, Math.sin(progress * Math.PI));
      // Ease to zero with a flat slope instead of visibly cutting the tail off.
      const fade = intensity * intensity * (3 - 2 * intensity);
      const alpha = fade * envelope * (still ? .15 : .28);
      const travel = still ? 0 : meteor.speed * age / 1000;
      const x = meteor.x + travel * .78;
      const y = meteor.y + travel * .63;
      const tailX = x - meteor.length * .78, tailY = y - meteor.length * .63;
      const gradient = ctx.createLinearGradient(tailX, tailY, x, y);
      gradient.addColorStop(0, `rgba(${colors[0]},0)`);
      gradient.addColorStop(.5, `rgba(${colors[1]},${alpha * .55})`);
      gradient.addColorStop(1, `rgba(${colors[2]},${alpha})`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = meteor.thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = `rgba(250,222,214,${alpha * 1.2})`;
      ctx.beginPath();
      ctx.arc(x, y, meteor.thickness * .8, 0, Math.PI * 2);
      ctx.fill();
    });
    protectContent();
    if (!still) frame = requestAnimationFrame(draw);
  }
  function makeMeteor(born) {
    return {
      born,
      life: (750 + Math.random() * 300) * 1.2,
      x: Math.random() * width,
      y: Math.random() * height * .8 - (still ? 0 : 100),
      speed: 480 + Math.random() * 320,
      length: 55 + Math.random() * 65,
      thickness: .65 + Math.random() * .55,
    };
  }
  function start() {
    stop();
    if (document.hidden) return;
    resize();
    still = reducedMotion.matches;
    // Recycle a small pool instead of accumulating meteors over time.
    meteors = Array.from({ length: still ? 3 : 6 }, (_, index) => makeMeteor(index * 220));
    started = performance.now();
    draw(started);
  }
  window.addEventListener('resize', start);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reducedMotion.addEventListener('change', start);
  start();
})();
