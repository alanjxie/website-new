/* Accessible disclosure navigation: one connected folder open at a time. */
(() => {
  document.querySelectorAll('.folder-nav').forEach((nav) => {
    const folders = [...nav.querySelectorAll('.folder')];
    const setOpen = (folder, open) => {
      if (!open) folder.dispatchEvent(new Event('folderclose'));
      folder.classList.toggle('is-open', open);
      folder.querySelector('button').setAttribute('aria-expanded', String(open));
      folder.querySelector('.folder-panel').inert = !open;
    };
    const hasDetail = () => folders.some(folder => folder.querySelector('.folder-panel').dataset.detailOpen === 'true');
    let switchVersion = 0;
    let animations = [];
    const cancelSwitch = () => {
      switchVersion++;
      animations.forEach(animation => animation.cancel());
      animations = [];
      nav.classList.remove('is-switching');
    };
    const closeAll = () => {
      cancelSwitch();
      folders.forEach(folder => setOpen(folder, false));
    };
    const openSection = async folder => {
      cancelSwitch();
      const current = folders.find(item => item.classList.contains('is-open'));
      if (current === folder) { closeAll(); return; }
      const panel = folder.querySelector('.folder-panel');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const version = switchVersion;
      const animateContent = (surface, frames, duration) => {
        const running = [...surface.children].filter(child => !child.hidden)
          .map(child => child.animate(frames, { duration, easing: 'ease-out', fill: 'both' }));
        animations.push(...running);
        return Promise.all(running.map(animation => animation.finished.catch(() => {})));
      };
      if (current && !reducedMotion && panel.animate) {
        nav.classList.add('is-switching');
        await animateContent(current.querySelector('.folder-panel'), [
          { opacity: 1 }, { opacity: 0.25 },
        ], 110);
        if (version !== switchVersion) return;
      }
      // Clear detail state before opening the destination in the same frame.
      folders.forEach(item => { if (item !== folder) setOpen(item, false); });
      setOpen(folder, true);
      animations.forEach(animation => animation.cancel());
      animations = [];
      if (current && !reducedMotion && panel.animate) {
        await animateContent(panel, [
          { opacity: 0.25, transform: 'translateX(6px)' },
          { opacity: 1, transform: 'translateX(0)' },
        ], 150);
        if (version !== switchVersion) return;
      }
      cancelSwitch();
    };
    folders.forEach(folder => {
      const panel = folder.querySelector('.folder-panel');
      panel.addEventListener('click', event => event.stopPropagation());
      folder.querySelector('button').addEventListener('click', () => {
        openSection(folder);
      });
      folder.querySelector('.folder-close').addEventListener('click', () => {
        closeAll();
        folder.querySelector('.folder-tab').focus();
      });
      folder.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        closeAll();
        if (link.hash && link.pathname === location.pathname) {
          const target = document.getElementById(link.hash.slice(1));
          if (target) {
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
          }
        }
      }));
    });
    document.addEventListener('click', event => {
      // Use the original event path even if a Back action removed its target.
      const path = event.composedPath();
      if (folders.some(folder => path.includes(folder.querySelector('.folder-panel')))) return;
      if (!path.includes(nav) || (nav.classList.contains('minimal-layout') &&
          !folders.some(folder => path.includes(folder)))) closeAll();
    });
    nav.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || hasDetail()) return;
      const open = folders.find(folder => folder.classList.contains('is-open'));
      if (open) {
        event.preventDefault();
        closeAll();
        open.querySelector('button').focus();
      }
    });
    nav.addEventListener('focusout', event => {
      if (!hasDetail() && !nav.contains(event.relatedTarget)) closeAll();
    });
  });
})();
