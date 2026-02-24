/* ================================================================
   AGENT HUB — main.js
   Modules:
     1. Navigation — scroll state, hamburger, smooth-scroll
     2. Scroll Reveal — IntersectionObserver-based animations
     3. FAQ Accordion — accessible expand/collapse
     4. Ecosystem Tabs — category filter for partner grid
     5. Speed Bar — animate bento feature bar on reveal
     6. Back-To-Top — visibility + click handler
     7. Stat Counter — animated number roll-up
     8. Theme Toggle — dark/light mode
     9. Init
================================================================ */

'use strict';

/* ----------------------------------------------------------------
   1. NAVIGATION
---------------------------------------------------------------- */
const Nav = (() => {
  const navbar       = document.getElementById('navbar');
  const hamburger    = document.getElementById('hamburger');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks  = document.querySelectorAll('.drawer-link, .drawer-cta');

  let lastScrollY = 0;
  let drawerOpen  = false;

  function handleScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScrollY = scrollY;
  }

  function openDrawer() {
    drawerOpen = true;
    mobileDrawer.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawerOpen = false;
    mobileDrawer.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleDrawer() {
    drawerOpen ? closeDrawer() : openDrawer();
  }

  function handleDrawerLinks() {
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => closeDrawer());
    });
  }

  function handleOutsideClick(e) {
    if (drawerOpen && !mobileDrawer.contains(e.target) && !hamburger.contains(e.target)) {
      closeDrawer();
    }
  }

  function init() {
    if (!navbar || !hamburger || !mobileDrawer) return;
    window.addEventListener('scroll', handleScroll, { passive: true });
    hamburger.addEventListener('click', toggleDrawer);
    handleDrawerLinks();
    document.addEventListener('click', handleOutsideClick);
    handleScroll();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   2. SCROLL REVEAL (IntersectionObserver)
---------------------------------------------------------------- */
const ScrollReveal = (() => {
  const THRESHOLD   = 0.1;
  const ROOT_MARGIN = '0px 0px -40px 0px';

  let observer;

  function handleIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }

  function init() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    observer = new IntersectionObserver(handleIntersect, {
      threshold:  THRESHOLD,
      rootMargin: ROOT_MARGIN,
    });

    document.querySelectorAll('.reveal').forEach((el, index) => {
      const siblings = el.parentElement.querySelectorAll('.reveal');
      const position = Array.from(siblings).indexOf(el);
      if (siblings.length > 1 && position > 0) {
        const delay = Math.min(position * 80, 400);
        el.style.transitionDelay = `${delay}ms`;
      }
      observer.observe(el);
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   3. FAQ ACCORDION
---------------------------------------------------------------- */
const FAQ = (() => {
  const faqItems = document.querySelectorAll('.faq-item');

  function closeAll() {
    faqItems.forEach(item => {
      const btn    = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      btn.setAttribute('aria-expanded', 'false');
      answer.style.maxHeight = null;
    });
  }

  function openItem(item) {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    btn.setAttribute('aria-expanded', 'true');
    answer.style.maxHeight = answer.scrollHeight + 'px';
  }

  function handleClick(e) {
    const btn        = e.currentTarget;
    const item       = btn.closest('.faq-item');
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';

    closeAll();

    if (!isExpanded) {
      openItem(item);
    }
  }

  function init() {
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-question');
      if (btn) btn.addEventListener('click', handleClick);
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   4. ECOSYSTEM TABS
---------------------------------------------------------------- */
const EcosystemTabs = (() => {
  const tabs     = document.querySelectorAll('.eco-tab');
  const grid     = document.getElementById('ecosystemGrid');
  const allCards = grid ? grid.querySelectorAll('.partner-card') : [];

  function showCategory(category) {
    allCards.forEach(card => {
      if (card.dataset.category === category) {
        card.style.display = '';
        card.classList.remove('visible');
        setTimeout(() => {
          card.style.opacity   = '';
          card.style.transform = '';
        }, 10);
      } else {
        card.style.display = 'none';
      }
    });

    if ('IntersectionObserver' in window) {
      const visibleCards = grid.querySelectorAll('.partner-card:not([style*="display: none"])');
      visibleCards.forEach((card, i) => {
        card.classList.remove('visible');
        card.style.transitionDelay = `${i * 80}ms`;
        requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight) {
            card.classList.add('visible');
          }
        });
      });
    }
  }

  function handleTabClick(e) {
    const clickedTab = e.currentTarget;
    const category   = clickedTab.dataset.tab;

    tabs.forEach(tab => tab.classList.remove('active'));
    clickedTab.classList.add('active');

    showCategory(category);
  }

  function init() {
    if (!grid) return;
    tabs.forEach(tab => tab.addEventListener('click', handleTabClick));
  }

  return { init };
})();

/* ----------------------------------------------------------------
   5. SPEED BAR ANIMATION
---------------------------------------------------------------- */
const SpeedBar = (() => {
  function init() {
    const speedFill = document.querySelector('.speed-fill');
    if (!speedFill || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.width = '78%';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(speedFill);
  }

  return { init };
})();

/* ----------------------------------------------------------------
   6. BACK-TO-TOP BUTTON
---------------------------------------------------------------- */
const BackToTop = (() => {
  const btn = document.getElementById('backToTop');

  function handleScroll() {
    if (!btn) return;
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    if (!btn) return;
    window.addEventListener('scroll', handleScroll, { passive: true });
    btn.addEventListener('click', scrollToTop);
    handleScroll();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   7. STAT COUNTER — animated number roll-up
---------------------------------------------------------------- */
const StatCounter = (() => {
  const statsBar = document.querySelector('.hero-stats-bar');

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateNumber(el, target, suffix, prefix) {
    const DURATION = 1800;
    const startTime = performance.now();

    function step(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / DURATION, 1);
      const eased    = easeOut(progress);
      const current  = Math.round(eased * target);
      el.textContent = `${prefix}${current}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target}`;
      }
    }

    requestAnimationFrame(step);
  }

  function runCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(statEl => {
      const suffixEl = statEl.querySelector('.stat-plus');
      if (!suffixEl) return;

      const clone   = statEl.cloneNode(true);
      clone.querySelector('.stat-plus').remove();
      const rawText = clone.textContent.trim();
      const suffix  = suffixEl.textContent;

      const prefix  = rawText.replace(/[\d.]+/, '').replace(/\s/g, '');
      const numStr  = rawText.replace(/[^0-9.]/g, '');
      const target  = parseFloat(numStr);

      if (isNaN(target)) return;

      statEl.textContent = '';
      statEl.appendChild(document.createTextNode(`${prefix}0`));
      statEl.appendChild(suffixEl);

      animateNumber(statEl.firstChild, target, suffix, prefix);
    });
  }

  function init() {
    if (!statsBar || !('IntersectionObserver' in window)) return;

    let fired = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !fired) {
          fired = true;
          runCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(statsBar);
  }

  return { init };
})();

/* ----------------------------------------------------------------
   8. THEME TOGGLE — dark / light mode
---------------------------------------------------------------- */
const ThemeToggle = (() => {
  const STORAGE_KEY = 'agent-hub-theme';
  const html        = document.documentElement;

  // Buttons
  const btnDesktop = document.getElementById('themeToggle');
  const btnMobile  = document.getElementById('themeToggleMobile');

  function getPreferred() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    // Respect OS preference
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  function toggle() {
    const current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function init() {
    // Apply initial theme before paint
    applyTheme(getPreferred());

    if (btnDesktop) btnDesktop.addEventListener('click', toggle);
    if (btnMobile)  btnMobile.addEventListener('click', toggle);

    // Sync with OS preference changes
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(e.matches ? 'light' : 'dark');
      }
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   9. SMOOTH ANCHOR SCROLL
---------------------------------------------------------------- */
const SmoothScroll = (() => {
  const HEADER_OFFSET = 80;

  function handleAnchorClick(e) {
    const href = e.currentTarget.getAttribute('href');
    if (!href || !href.startsWith('#')) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function init() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', handleAnchorClick);
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   10. INIT — Boot all modules on DOMContentLoaded
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  ThemeToggle.init();   // Must init first (sets theme before paint)
  Nav.init();
  ScrollReveal.init();
  FAQ.init();
  EcosystemTabs.init();
  SpeedBar.init();
  BackToTop.init();
  StatCounter.init();
  SmoothScroll.init();
});
