/* ============================================================
   HOUSTON LEAD — GLOBAL JS
   Intro coin flip, nav, scroll reveal, mobile menu.
   ============================================================ */

(function () {
  'use strict';

  // ------------------------------------------------------------
  // INTRO COIN FLIP (index page only)
  // ------------------------------------------------------------
  const intro = document.getElementById('intro');
  const skipBtn = document.getElementById('intro-skip');

  function dismissIntro() {
    if (!intro) return;
    intro.classList.add('fade');
    setTimeout(() => intro.classList.add('done'), 900);
    document.body.style.overflow = '';
    try { sessionStorage.setItem('hl-intro-seen', '1'); } catch (e) {}
  }

  if (intro) {
    const alreadySeen = (() => { try { return sessionStorage.getItem('hl-intro-seen'); } catch (e) { return null; } })();
    if (alreadySeen) {
      intro.classList.add('done');
    } else {
      document.body.style.overflow = 'hidden';
      // Auto-dismiss after ~3.5s (coin flip 2.6s + expand 0.9s)
      setTimeout(dismissIntro, 3400);
      if (skipBtn) skipBtn.addEventListener('click', dismissIntro);
    }
  }

  // ------------------------------------------------------------
  // HERO VIDEO CAROUSEL — cross-fade 3 clips on loop
  // ------------------------------------------------------------
  const carousel = document.getElementById('hero-carousel');
  if (carousel) {
    const videos = Array.from(carousel.querySelectorAll('.hero-video'));
    const FADE_S = 1.4; // matches CSS transition
    let current = 0;
    let switching = false;

    // Kick off video 0 with playsinline autoplay (some browsers block)
    const safePlay = (v) => {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };
    videos.forEach(v => { v.muted = true; v.playsInline = true; });
    safePlay(videos[0]);

    const advance = () => {
      if (switching) return;
      switching = true;
      const next = (current + 1) % videos.length;
      // Prime next video from start
      try { videos[next].currentTime = 0; } catch (e) {}
      safePlay(videos[next]);
      // Cross-fade
      videos[next].classList.add('is-active');
      videos[current].classList.remove('is-active');
      // After fade, pause the old one so we don't waste GPU
      setTimeout(() => {
        try { videos[current].pause(); } catch (e) {}
        current = next;
        switching = false;
      }, FADE_S * 1000);
    };

    videos.forEach(v => {
      // Cross-fade when approaching end (smoother than waiting for 'ended')
      v.addEventListener('timeupdate', () => {
        if (!v.classList.contains('is-active')) return;
        if (!v.duration || isNaN(v.duration)) return;
        if (v.duration - v.currentTime <= FADE_S && !switching) advance();
      });
      // Safety net: if 'timeupdate' missed, ended fires
      v.addEventListener('ended', () => { if (v.classList.contains('is-active')) advance(); });
    });
  }

  // ------------------------------------------------------------
  // NAV: scrolled state
  // ------------------------------------------------------------
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ------------------------------------------------------------
  // NAV: mobile menu
  // ------------------------------------------------------------
  const hamburger = document.querySelector('.hamburger');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const open = nav.classList.toggle('mobile-open');
      hamburger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('.nav-links a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('mobile-open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ------------------------------------------------------------
  // ACTIVE NAV LINK based on current page
  // ------------------------------------------------------------
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href === path || (path === '' && href === 'index.html') || (path === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // ------------------------------------------------------------
  // SCROLL REVEAL
  // ------------------------------------------------------------
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // ------------------------------------------------------------
  // STAT COUNTERS (animate on first view)
  // ------------------------------------------------------------
  const stats = document.querySelectorAll('[data-count]');
  if (stats.length && 'IntersectionObserver' in window) {
    const sObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const dur = 1700;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + Math.floor(target * eased).toLocaleString() + suffix;
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = prefix + target.toLocaleString() + suffix;
        };
        requestAnimationFrame(step);
        sObs.unobserve(el);
      });
    }, { threshold: 0.4 });
    stats.forEach(el => sObs.observe(el));
  }

  // ------------------------------------------------------------
  // ASSESSMENT checkboxes (membership page)
  // ------------------------------------------------------------
  document.querySelectorAll('.assessment-q').forEach(q => {
    q.addEventListener('click', () => q.classList.toggle('checked'));
  });

  // ------------------------------------------------------------
  // ROSTER filter chips
  // ------------------------------------------------------------
  const chips = document.querySelectorAll('.roster-filters .chip');
  if (chips.length) {
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.dataset.filter;
        document.querySelectorAll('.member').forEach(m => {
          if (filter === 'all' || m.dataset.tier === filter) {
            m.style.display = '';
          } else {
            m.style.display = 'none';
          }
        });
      });
    });
  }

  // ------------------------------------------------------------
  // ROSTER search
  // ------------------------------------------------------------
  const rosterSearch = document.getElementById('roster-search');
  if (rosterSearch) {
    rosterSearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.member').forEach(m => {
        const text = m.textContent.toLowerCase();
        m.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  // ------------------------------------------------------------
  // Forms — prevent real submit, show inline thanks
  // ------------------------------------------------------------
  document.querySelectorAll('form[data-demo]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.createElement('div');
      msg.textContent = '✓ Thank you. We received your message and will be in touch shortly.';
      msg.style.cssText = 'margin-top:1.5rem;padding:1.2rem 1.5rem;border:1px solid #c8a84b;background:rgba(200,168,75,0.08);color:#c8a84b;font-size:0.92rem;letter-spacing:0.04em;border-radius:3px;';
      form.appendChild(msg);
      form.reset();
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => msg.remove(), 6000);
    });
  });

})();
