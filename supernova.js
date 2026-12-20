/* Toggle a broad, smoothly blended sunset bloom rising from the corners. */
(() => {
  const button = document.querySelector('.supernova-button');
  const canvas = document.querySelector('.supernova-aura');
  const notice = document.querySelector('.supernova-notice');
  const ctx = canvas?.getContext('2d');
  if (!button || !notice || !ctx) return;
  let on = false, lastToggle = -Infinity, fadeUntil = 0, frame = null, noticeTimer = null;

  function paint() {
    frame = null;
    if (!on && performance.now() > fadeUntil) return;
    const width = innerWidth, height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const size = Math.hypot(width, height);
    const glows = [
      { x: 0, y: height, radius: size * .82, color: '244,155,112', strength: .34 },
      { x: width, y: height, radius: size * .85, color: '237,118,146', strength: .32 },
      { x: 0, y: 0, radius: size * .72, color: '177,117,207', strength: .2 },
      { x: width, y: 0, radius: size * .75, color: '240,173,130', strength: .22 },
    ];
    glows.forEach(glow => {
      const gradient = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.radius);
      gradient.addColorStop(0, `rgba(${glow.color},${glow.strength})`);
      gradient.addColorStop(.3, `rgba(${glow.color},${glow.strength * .6})`);
      gradient.addColorStop(.65, `rgba(${glow.color},${glow.strength * .18})`);
      gradient.addColorStop(1, `rgba(${glow.color},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    });
  }
  function schedulePaint() {
    if (frame === null && (on || performance.now() <= fadeUntil)) frame = requestAnimationFrame(paint);
  }
  function warn() {
    clearTimeout(noticeTimer);
    notice.textContent = 'slow down!';
    notice.classList.add('is-visible');
    noticeTimer = setTimeout(() => {
      notice.classList.remove('is-visible');
      notice.textContent = '';
      noticeTimer = null;
    }, 1200);
  }
  button.addEventListener('click', event => {
    event.stopPropagation();
    const now = performance.now();
    if (now - lastToggle < 500) { warn(); return; }
    lastToggle = now;
    on = !on;
    fadeUntil = now + 1600;
    document.body.classList.toggle('supernova-active', on);
    button.setAttribute('aria-pressed', String(on));
    notice.classList.remove('is-visible');
    notice.textContent = '';
    schedulePaint();
  });
  window.addEventListener('resize', schedulePaint);
  window.addEventListener('pagehide', () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    clearTimeout(noticeTimer);
    notice.classList.remove('is-visible');
    notice.textContent = '';
  });
})();
