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
  const hashes = new Set(links.map(link => link.hash));
  const targets = [...document.querySelectorAll('main > [id]')]
    .filter(section => hashes.has(`#${section.id}`));
  const menu = document.querySelector('.nav-more');
  const publications = document.getElementById('publications');

  function openPublications(hash) {
    if (hash === '#publications' || hash === '#preprints') publications.open = true;
  }

  openPublications(window.location.hash);
  window.addEventListener('hashchange', () => openPublications(window.location.hash));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#publications"], a[href="#preprints"]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      openPublications(link.hash);
    }
  });

  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  function updateNavigation() {
    const threshold = Number.parseFloat(getComputedStyle(targets[0]).scrollMarginTop) + 8;
    let active;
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
