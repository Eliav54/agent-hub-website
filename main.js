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
     8. Init
================================================================ */

'use strict';

/* ----------------------------------------------------------------
   1. NAVIGATION
---------------------------------------------------------------- */
const Nav = (() => {
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link, .drawer-cta');

  let lastScrollY = 0;
  let drawerOpen  = false;

  /** Add .scrolled class once user scrolls past 60px */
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

  /** Close drawer when any nav link inside it is clicked */
  function handleDrawerLinks() {
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });
  }

  /** Close drawer when clicking outside of it */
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

    // Run once on load in case page is scrolled
    handleScroll();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   2. SCROLL REVEAL (IntersectionObserver)
---------------------------------------------------------------- */
const ScrollReveal = (() => {
  const THRESHOLD = 0.12;
  const ROOT_MARGIN = '0px 0px -40px 0px';

  let observer;

  function handleIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Once visible, stop observing (one-shot animation)
        observer.unobserve(entry.target);
      }
    });
  }

  function init() {
    // Skip if browser doesn't support IntersectionObserver
    if (!('IntersectionObserver' in window)) {
      // Immediately show all elements as fallback
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    observer = new IntersectionObserver(handleIntersect, {
      threshold:  THRESHOLD,
      rootMargin: ROOT_MARGIN,
    });

    // Observe all .reveal elements
    document.querySelectorAll('.reveal').forEach((el, index) => {
      // Add staggered transition delay based on siblings
      const siblings = el.parentElement.querySelectorAll('.reveal');
      const position = Array.from(siblings).indexOf(el);
      if (siblings.length > 1 && position > 0) {
        const delay = Math.min(position * 80, 400); // cap at 400ms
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
    // Set maxHeight to scrollHeight to animate open
    answer.style.maxHeight = answer.scrollHeight + 'px';
  }

  function handleClick(e) {
    const btn  = e.currentTarget;
    const item = btn.closest('.faq-item');
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';

    // Close all first (accordion behavior)
    closeAll();

    // If it was closed, now open it
    if (!isExpanded) {
      openItem(item);
    }
  }

  function init() {
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-question');
      if (btn) {
        btn.addEventListener('click', handleClick);
      }
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   4. ECOSYSTEM TABS
---------------------------------------------------------------- */
const EcosystemTabs = (() => {
  const tabs        = document.querySelectorAll('.eco-tab');
  const grid        = document.getElementById('ecosystemGrid');
  const allCards    = grid ? grid.querySelectorAll('.partner-card') : [];

  function showCategory(category) {
    allCards.forEach(card => {
      if (card.dataset.category === category) {
        card.style.display = '';
        // Re-trigger reveal animation for newly shown cards
        card.classList.remove('visible');
        // Small delay before re-observing
        setTimeout(() => {
          card.style.opacity   = '';
          card.style.transform = '';
        }, 10);
      } else {
        card.style.display = 'none';
      }
    });

    // Re-observe visible cards so animations fire again
    if ('IntersectionObserver' in window) {
      const visibleCards = grid.querySelectorAll('.partner-card:not([style*="display: none"])');
      visibleCards.forEach((card, i) => {
        card.classList.remove('visible');
        card.style.transitionDelay = `${i * 80}ms`;
        // Trigger layout, then re-add to observer
        requestAnimationFrame(() => {
          // Manually trigger since we're already past the fold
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

    // Update active state
    tabs.forEach(tab => tab.classList.remove('active'));
    clickedTab.classList.add('active');

    showCategory(category);
  }

  function init() {
    if (!grid) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', handleTabClick);
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   5. SPEED BAR ANIMATION
   Triggers the bento card's speed bar fill when it enters viewport
---------------------------------------------------------------- */
const SpeedBar = (() => {
  function init() {
    const speedFill = document.querySelector('.speed-fill');
    if (!speedFill || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Animate to 78% (representing ~48h vs max)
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
   Fires when the stat bar enters the viewport
---------------------------------------------------------------- */
const StatCounter = (() => {
  const statsBar = document.querySelector('.hero-stats-bar');

  /**
   * Easing: easeOutCubic
   * @param {number} t - progress 0..1
   * @returns {number}
   */
  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /**
   * Animate a single number element from 0 to its target value.
   * @param {Element} el     - the element containing the number
   * @param {number}  target - the numeric end value
   * @param {string}  suffix - e.g. "+", "%", "h", "M+"
   * @param {string}  prefix - e.g. "$"
   */
  function animateNumber(el, target, suffix, prefix) {
    const DURATION = 1800; // ms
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
      // Find the suffix span inside the stat-number
      const suffixEl = statEl.querySelector('.stat-plus');
      if (!suffixEl) return;

      // Read the raw text (number only) and the suffix text
      // Clone the element to read just the text node
      const clone     = statEl.cloneNode(true);
      clone.querySelector('.stat-plus').remove();
      const rawText   = clone.textContent.trim();
      const suffix    = suffixEl.textContent;

      // Strip non-numeric chars from raw text to get prefix + number
      const prefix    = rawText.replace(/[\d.]+/, '').replace(/\s/g, '');
      const numStr    = rawText.replace(/[^0-9.]/g, '');
      const target    = parseFloat(numStr);

      if (isNaN(target)) return;

      // Rebuild element: text node + suffix span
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
   8. SMOOTH ANCHOR SCROLL
   Intercepts all in-page anchor clicks and applies smooth scroll
   with offset to account for the fixed header height.
---------------------------------------------------------------- */
const SmoothScroll = (() => {
  const HEADER_OFFSET = 80; // px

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
   9. INIT — Boot all modules on DOMContentLoaded
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  Nav.init();
  ScrollReveal.init();
  FAQ.init();
  EcosystemTabs.init();
  SpeedBar.init();
  BackToTop.init();
  StatCounter.init();
  SmoothScroll.init();
});
