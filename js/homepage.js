(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function setTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
    toggle.innerHTML = `<i class="fas fa-${dark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
    themeColor.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  }

  setTheme(root.dataset.theme || 'light');
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch (_) {}
  });

  const links = [...document.querySelectorAll('.visible-links a[href^="#"]')];
  const targets = links.map(link => document.querySelector(link.hash)).filter(Boolean);

  function updateNavigation() {
    const threshold = document.getElementById('masthead').offsetHeight + 96;
    let active = targets[0];
    for (const target of targets) {
      if (target.getBoundingClientRect().top <= threshold) active = target;
    }
    for (const link of links) {
      const current = active && link.hash === `#${active.id}`;
      link.classList.toggle('is-active', Boolean(current));
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  let scheduled = false;
  function scheduleNavigation() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { updateNavigation(); scheduled = false; });
  }
  window.addEventListener('scroll', scheduleNavigation, { passive: true });
  window.addEventListener('resize', scheduleNavigation);
  window.addEventListener('load', scheduleNavigation);
  document.fonts?.ready.then(scheduleNavigation);
  updateNavigation();
})();
