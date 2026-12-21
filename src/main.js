/* KofiGraphix — interaction layer
   Kept deliberately small: header state, scroll-spy, mobile menu,
   reveal transitions, the "View All Projects" expander, lazy motion
   previews and an accessible image lightbox. */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------------------------------------------------------- Header */
function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------------------------------------------------------- Mobile menu */
function initMobileMenu() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = false;
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (!open) {
      window.setTimeout(() => {
        if (toggle.getAttribute('aria-expanded') === 'false') menu.hidden = true;
      }, 320);
    }
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
}

/* ---------------------------------------------------------------- Scroll spy */
function initScrollSpy() {
  const links = Array.from(document.querySelectorAll('.site-nav__link'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map();
  links.forEach((link) => {
    const id = link.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const section = document.querySelector(id);
    if (section) map.set(section, link);
  });
  if (!map.size) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.remove('is-active'));
        const active = map.get(entry.target);
        if (active) active.classList.add('is-active');
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  map.forEach((_link, section) => observer.observe(section));
}

/* ---------------------------------------------------------------- Reveal on scroll
   IntersectionObserver drives reveals, with a lightweight rAF-throttled scroll
   sweep as a safety net so content is never left hidden on fast scrolling,
   jump links or environments with throttled frame delivery. */
function initReveal() {
  const targets = Array.from(document.querySelectorAll('[data-reveal], .work-grid .project'));
  if (!targets.length) return;

  const showAll = () => targets.forEach((el) => el.classList.add('is-visible'));

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  // Opt into the hidden-then-reveal styling only once the observer is live.
  document.documentElement.classList.add('reveal-on');

  const pending = new Set(targets);

  const reveal = (el) => {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('is-visible');
  };

  const sweep = () => {
    if (!pending.size) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    pending.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Reveal anything whose top edge has reached the fold (also catches
      // content skipped by anchor jumps or a reload mid-page).
      if (rect.top < vh * 0.94) reveal(el);
    });
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
  );
  targets.forEach((el) => observer.observe(el));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      sweep();
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', sweep);
  sweep();
}

/* ---------------------------------------------------------------- Work expander */
function initExpanders() {
  document.querySelectorAll('[data-expander]').forEach((button) => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(expanded));
  });

  // Generic expander: toggles `.is-expanded` on the controlled element.
  document.querySelectorAll('[data-expander]').forEach((button) => {
    const targetId = button.getAttribute('aria-controls');
    const target = targetId ? document.getElementById(targetId) : null;
    const label = button.querySelector('[data-expander-label]');
    if (!target) return;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      target.classList.toggle('is-expanded', open);
      if (label) label.textContent = button.dataset[open ? 'labelExpanded' : 'labelCollapsed'];
    });
  });
}

/* ---------------------------------------------------------------- Motion previews
   Videos are only fetched when they approach the viewport, autoplay muted
   while on screen and pause when scrolled away or when the tab is hidden. */
function initMotion() {
  const figures = Array.from(document.querySelectorAll('[data-motion]'));
  if (!figures.length) return;

  const videos = figures
    .map((fig) => fig.querySelector('video[data-src]'))
    .filter(Boolean);

  videos.forEach((video) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const figure = video.closest('[data-motion]');
    const button = figure ? figure.querySelector('[data-motion-toggle]') : null;

    const syncButton = () => {
      if (!button) return;
      const playing = !video.paused && !video.ended;
      button.setAttribute('aria-pressed', String(playing));
      const label = button.getAttribute('aria-label') || '';
      const title = label.replace(/^(Play|Pause) animation: /, '');
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} animation: ${title}`);
    };

    const load = () => {
      if (video.dataset.loaded === 'true') return;
      video.dataset.loaded = 'true';
      video.src = video.dataset.src;
      video.load();
    };

    video.addEventListener('play', syncButton);
    video.addEventListener('pause', syncButton);

    const safePlay = () => {
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => syncButton());
      }
    };

    if (button) {
      button.addEventListener('click', () => {
        load();
        if (video.paused) {
          video.dataset.userPaused = 'false';
          safePlay();
        } else {
          video.dataset.userPaused = 'true';
          video.pause();
        }
      });
    }

    if (!('IntersectionObserver' in window)) return;

    // Load slightly before the card enters the viewport
    const preloader = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            load();
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '260px 0px' }
    );
    preloader.observe(video);

    // Play only while meaningfully visible
    const player = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (prefersReducedMotion.matches) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            load();
            if (video.dataset.userPaused !== 'true') safePlay();
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: [0, 0.35, 0.75] }
    );
    player.observe(video);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !video.paused) video.pause();
    });
  });
}

/* ---------------------------------------------------------------- Lightbox */
function initLightbox() {
  const dialog = document.getElementById('lightbox');
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-trigger]'));
  if (!dialog || !triggers.length || typeof dialog.showModal !== 'function') return;

  const img = dialog.querySelector('[data-lightbox-img]');
  const caption = dialog.querySelector('[data-lightbox-caption]');
  const counter = dialog.querySelector('[data-lightbox-counter]');
  const closeBtn = dialog.querySelector('[data-lightbox-close]');
  const prevBtn = dialog.querySelector('[data-lightbox-prev]');
  const nextBtn = dialog.querySelector('[data-lightbox-next]');

  let current = 0;
  let lastFocused = null;

  const items = triggers
    .map((trigger) => {
      const source = trigger.querySelector('img');
      const figure = trigger.closest('figure');
      const cap = figure ? figure.querySelector('figcaption') : null;
      if (!source) return null;
      return {
        src: source.currentSrc || source.src,
        alt: source.alt,
        caption: cap ? cap.textContent.trim() : source.alt,
      };
    })
    .filter(Boolean);

  const render = () => {
    const item = items[current];
    if (!item) return;
    img.src = item.src;
    img.alt = item.alt;
    caption.textContent = item.caption;
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  };

  const open = (index) => {
    current = index;
    lastFocused = document.activeElement;
    render();
    dialog.showModal();
    document.body.classList.add('menu-open');
  };

  const close = () => {
    dialog.close();
  };

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => open(index));
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => {
    current = (current - 1 + items.length) % items.length;
    render();
  });
  nextBtn.addEventListener('click', () => {
    current = (current + 1) % items.length;
    render();
  });

  // Click on the backdrop closes the viewer
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      current = (current - 1 + items.length) % items.length;
      render();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      current = (current + 1) % items.length;
      render();
    }
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('menu-open');
    img.removeAttribute('src');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  });
}

/* ---------------------------------------------------------------- Boot */
function boot() {
  initHeader();
  initMobileMenu();
  initScrollSpy();
  initReveal();
  initExpanders();
  initMotion();
  initLightbox();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
