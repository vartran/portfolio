(() => {
  'use strict';

  const doc = document;
  const body = doc.body;
  const header = doc.getElementById('siteHeader');
  const menuToggle = doc.querySelector('.menu-toggle');
  const mobileMenu = doc.getElementById('mobileMenu');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window;

  /* ----------------------------- Footer year ----------------------------- */
  const yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----------------------------- Header state ----------------------------- */
  const setHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  /* ----------------------------- Mobile menu ------------------------------ */
  const setMenu = (open, returnFocus = true) => {
    body.classList.toggle('menu-open', open);
    header.classList.toggle('is-menu-open', open);
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

    if (open) {
      const firstLink = mobileMenu.querySelector('a[href]');
      if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 90);
    } else if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  const isMenuOpen = () => body.classList.contains('menu-open');

  menuToggle.addEventListener('click', () => setMenu(!isMenuOpen(), false));

  mobileMenu.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => setMenu(false, false));
  });

  doc.addEventListener('keydown', (event) => {
    if (!isMenuOpen()) return;

    if (event.key === 'Escape') {
      setMenu(false, true);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = [menuToggle, ...mobileMenu.querySelectorAll('a[href], button:not([disabled])')];
      const current = focusable.indexOf(doc.activeElement);
      if (event.shiftKey) {
        if (current <= 0) {
          event.preventDefault();
          focusable[focusable.length - 1].focus();
        }
      } else if (current === focusable.length - 1) {
        event.preventDefault();
        focusable[0].focus();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && isMenuOpen()) setMenu(false, false);
  });

  // Close the menu if the viewport becomes wide through rotation/zoom.
  const wideQuery = window.matchMedia('(min-width: 901px)');
  if (wideQuery.addEventListener) {
    wideQuery.addEventListener('change', (event) => {
      if (event.matches && isMenuOpen()) setMenu(false, false);
    });
  }

  /* ----------------------------- Active nav link -------------------------- */
  const navLinks = Array.from(doc.querySelectorAll('.desktop-nav .nav-link'));
  const sections = navLinks
    .map((link) => doc.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  let navTicking = false;
  const updateActiveLink = () => {
    navTicking = false;
    if (!sections.length) return;

    const marker = window.innerHeight * 0.4;
    let currentId = '';

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) currentId = section.id;
    });

    // At the very bottom of the page, keep Contact highlighted.
    const atBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
    if (atBottom) currentId = sections[sections.length - 1].id;

    setActiveLink(currentId);
  };

  const requestNavUpdate = () => {
    if (navTicking) return;
    navTicking = true;
    window.requestAnimationFrame(updateActiveLink);
  };

  window.addEventListener('scroll', requestNavUpdate, { passive: true });
  window.addEventListener('resize', requestNavUpdate);
  updateActiveLink();

  /* ----------------------------- Scroll reveals --------------------------- */
  const revealEls = Array.from(doc.querySelectorAll('[data-reveal]'));
  const heroTitle = doc.querySelector('.hero-title');

  const showImmediately = () => {
    revealEls.forEach((el) => {
      el.classList.add('is-visible');
      el.removeAttribute('data-reveal');
    });
    if (heroTitle) heroTitle.classList.add('is-visible');
  };

  if (reduceMotion || !canObserve) {
    showImmediately();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          el.classList.add('is-visible');

          const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
          window.setTimeout(() => {
            el.removeAttribute('data-reveal');
            el.classList.remove('is-visible');
          }, 840 + delay * 1000);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    if (heroTitle) {
      const titleObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              heroTitle.classList.add('is-visible');
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      titleObserver.observe(heroTitle);
    }
  }
})();
