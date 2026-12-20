/* Start the full reveal after readiness and a visible, painted closed frame. */
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;
  root.classList.add('startup-pending');
  let ready = false, queued = false, started = false, finished = false;

  function finish() {
    finished = true;
    root.classList.remove('startup-pending', 'startup-paused');
    document.querySelector('.startup-veil')?.remove();
    document.removeEventListener('visibilitychange', visibilityChanged);
    reducedMotion.removeEventListener('change', motionChanged);
  }
  function maybeStart() {
    if (!ready || document.hidden || started || queued || finished) return;
    queued = true;
    // Commit the fully closed curtains first; start timing on the following paint.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      queued = false;
      if (document.hidden || finished) return;
      started = true;
      root.classList.remove('startup-pending');
    }));
  }
  function visibilityChanged() {
    if (!started) maybeStart();
    else root.classList.toggle('startup-paused', document.hidden);
  }
  function motionChanged() {
    if (reducedMotion.matches) finish();
  }
  function waitForAssets() {
    const veil = document.querySelector('.startup-veil');
    if (!veil) { finish(); return; }
    veil.addEventListener('animationend', event => {
      if (event.target === veil && event.animationName === 'arrival-finish') finish();
    });
    const markReady = () => { ready = true; maybeStart(); };
    // Start after critical assets, or after 2.5 seconds if a request stalls.
    const timeout = setTimeout(markReady, 2500);
    const assets = [...document.querySelectorAll('.portrait-space img')].map(image => {
      try { return image.decode ? image.decode().catch(() => {}) : Promise.resolve(); }
      catch { return Promise.resolve(); }
    });
    if (document.fonts?.ready) assets.push(document.fonts.ready);
    Promise.allSettled(assets).then(() => {
      clearTimeout(timeout);
      if (!finished) markReady();
    });
  }
  document.addEventListener('visibilitychange', visibilityChanged);
  reducedMotion.addEventListener('change', motionChanged);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitForAssets, { once: true });
  else waitForAssets();
})();
