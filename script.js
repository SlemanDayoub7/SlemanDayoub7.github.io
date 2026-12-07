(() => {
  'use strict';

  const body = document.body;
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const panel = document.getElementById('nav-panel');
  const tagline = document.getElementById('tagline-text');
  const yearEl = document.getElementById('year');

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --------------------------
  // Header state
  // --------------------------
  function setupHeader() {
    if (!header) return;
    let ticking = false;

    const update = () => {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 16);
    };

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  // --------------------------
  // Mobile nav
  // --------------------------
  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.classList.toggle('is-open', open);
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      setMenu(!toggle.classList.contains('is-open'));
    });
  }

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) setMenu(false);
    });
  });

  document.addEventListener('click', (e) => {
    if (!toggle || !panel) return;
    if (window.innerWidth > 768) return;
    if (!toggle.classList.contains('is-open')) return;
    if (header && !header.contains(e.target)) setMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle && toggle.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 768) setMenu(false);
    }, 100);
  });

  // --------------------------
  // Tagline word-by-word reveal
  // --------------------------
  let taglineObserver = null;

  function buildTaglineWords() {
    if (!tagline) return;
    const text = tagline.textContent.trim();
    const words = text.split(/\s+/);

    tagline.innerHTML = '';

    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'tagline-word';
      span.textContent = word;
      span.dataset.index = String(index);
      tagline.appendChild(span);
      if (index < words.length - 1) {
        tagline.appendChild(document.createTextNode(' '));
      }
    });

    setupTaglineObserver();
  }

  function setupTaglineObserver() {
    if (!tagline) return;
    if (taglineObserver) {
      taglineObserver.disconnect();
      taglineObserver = null;
    }

    const words = tagline.querySelectorAll('.tagline-word');

    if (reducedMotion()) {
      words.forEach((w) => w.classList.add('is-lit'));
      return;
    }

    words.forEach((w) => w.classList.remove('is-lit'));

    const section = tagline.closest('.tagline-section') || tagline;
    let ticking = false;

    function updateWords() {
      ticking = false;
      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight || document.documentElement.clientHeight;
      const start = viewportH * 0.85;
      const end = viewportH * 0.35;
      const total = rect.height + (start - end);
      const progressed = start - rect.top;
      const ratio = Math.min(1, Math.max(0, progressed / total));
      const activeCount = Math.floor(ratio * words.length);

      words.forEach((w, i) => {
        w.classList.toggle('is-lit', i < activeCount);
      });
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateWords);
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', onScroll, { passive: true });
          onScroll();
        } else {
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onScroll);
        }
      });
    }, { threshold: 0 });

    io.observe(section);
    taglineObserver = {
      disconnect() {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    };

    onScroll();
  }

  // --------------------------
  // Scroll reveal
  // --------------------------
  function setupReveals() {
    const reveals = document.querySelectorAll('.reveal');

    if (reducedMotion()) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach((el) => io.observe(el));
  }

  // --------------------------
  // Hero entrance
  // --------------------------
  function animateHero() {
    const items = document.querySelectorAll('.hero-animate');

    if (reducedMotion()) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    items.forEach((el, i) => {
      window.setTimeout(() => {
        el.classList.add('is-visible');
      }, 120 + i * 110);
    });
  }

  // --------------------------
  // Active nav link on scroll
  // --------------------------
  function setupActiveNav() {
    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = links
      .map((link) => {
        const id = link.getAttribute('href');
        try { return document.querySelector(id); } catch (e) { return null; }
      })
      .filter(Boolean);

    if (!links.length || !sections.length) return;

    function update() {
      const line = window.scrollY + window.innerHeight * 0.35;
      let current = null;

      sections.forEach((section) => {
        if (section.offsetTop <= line) current = section;
      });

      links.forEach((link) => {
        link.classList.toggle('is-active', !!current && link.getAttribute('href') === '#' + current.id);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // --------------------------
  // Interactive background
  // Soft aurora lights drift behind the page, lean toward the pointer
  // with a little parallax, and a fine dot grid parts and brightens
  // around it. Background only: the native cursor is untouched.
  // --------------------------
  function setupBackground() {
    const canvas = document.createElement('canvas');
    canvas.className = 'bg-field';
    canvas.setAttribute('aria-hidden', 'true');
    body.insertBefore(canvas, body.firstChild);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;

    const GRID = 30;
    const INFLUENCE = 260;
    const PUSH = 15;
    const SWIRL = 7;
    const DOT_ALPHA = 0.085;
    const ACCENT = [215, 244, 106];

    const blobs = [
      { x: 0.18, y: 0.16, wx: 0.15, wy: 0.1, r: 0.52, color: [215, 244, 106], alpha: 0.1, speed: 0.00007, phase: 0.4, parallax: 95 },
      { x: 0.86, y: 0.3, wx: 0.12, wy: 0.15, r: 0.6, color: [240, 160, 136], alpha: 0.07, speed: 0.000055, phase: 2.4, parallax: 140 },
      { x: 0.55, y: 0.92, wx: 0.18, wy: 0.1, r: 0.62, color: [120, 170, 255], alpha: 0.055, speed: 0.000045, phase: 4.6, parallax: 65 }
    ];

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;

    const mouse = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      active: 0,
      strength: 0
    };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0);
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);

      // Aurora lights
      ctx.globalCompositeOperation = 'lighter';

      blobs.forEach((blob) => {
        const driftX = Math.sin(now * blob.speed + blob.phase) * blob.wx * w;
        const driftY = Math.cos(now * blob.speed * 0.8 + blob.phase * 1.3) * blob.wy * h;
        const leanX = mouse.strength * (mouse.x - w / 2) * (blob.parallax / 1200);
        const leanY = mouse.strength * (mouse.y - h / 2) * (blob.parallax / 1200);

        const cx = blob.x * w + driftX + leanX;
        const cy = blob.y * h + driftY + leanY;
        const radius = blob.r * Math.max(w, h * 1.25);

        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        const c = blob.color.join(',');
        gradient.addColorStop(0, 'rgba(' + c + ',' + blob.alpha + ')');
        gradient.addColorStop(0.55, 'rgba(' + c + ',' + (blob.alpha * 0.4).toFixed(3) + ')');
        gradient.addColorStop(1, 'rgba(' + c + ',0)');

        ctx.fillStyle = gradient;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      });

      // Pointer spotlight
      if (mouse.strength > 0.005) {
        const spot = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 420);
        spot.addColorStop(0, 'rgba(' + ACCENT.join(',') + ',' + (0.07 * mouse.strength).toFixed(4) + ')');
        spot.addColorStop(1, 'rgba(' + ACCENT.join(',') + ',0)');
        ctx.fillStyle = spot;
        ctx.fillRect(mouse.x - 420, mouse.y - 420, 840, 840);
      }

      ctx.globalCompositeOperation = 'source-over';

      // Dot grid: quiet base, bright and displaced near the pointer
      const baseDots = [];
      const nearDots = [];
      const radiusSq = INFLUENCE * INFLUENCE;

      for (let y = GRID / 2; y < h; y += GRID) {
        for (let x = GRID / 2; x < w; x += GRID) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d2 = dx * dx + dy * dy;

          if (mouse.strength > 0.01 && d2 < radiusSq) {
            nearDots.push(x, y, dx, dy, Math.sqrt(d2));
          } else {
            baseDots.push(x, y);
          }
        }
      }

      ctx.fillStyle = 'rgba(245,245,240,' + DOT_ALPHA + ')';
      ctx.beginPath();
      for (let i = 0; i < baseDots.length; i += 2) {
        ctx.rect(baseDots[i] - 0.7, baseDots[i + 1] - 0.7, 1.4, 1.4);
      }
      ctx.fill();

      if (nearDots.length) {
        for (let i = 0; i < nearDots.length; i += 5) {
          const x = nearDots[i];
          const y = nearDots[i + 1];
          const dx = nearDots[i + 2];
          const dy = nearDots[i + 3];
          const d = nearDots[i + 4];
          const t = 1 - d / INFLUENCE;
          const k = t * t * (3 - 2 * t) * mouse.strength;
          const nx = d > 0 ? dx / d : 0;
          const ny = d > 0 ? dy / d : 0;

          const px = x + nx * PUSH * k - ny * SWIRL * k;
          const py = y + ny * PUSH * k + nx * SWIRL * k;
          const dotRadius = 0.8 + k * 1.9;
          const dotAlpha = Math.min(1, DOT_ALPHA + k * 0.85);

          ctx.fillStyle = 'rgba(' + ACCENT.join(',') + ',' + dotAlpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function frame(now) {
      mouse.strength += ((mouse.active ? 1 : 0) - mouse.strength) * 0.06;
      mouse.x += (mouse.tx - mouse.x) * 0.13;
      mouse.y += (mouse.ty - mouse.y) * 0.13;

      if (mouse.strength < 0.002 && !mouse.active) {
        mouse.strength = 0;
      }

      draw(now);
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId || reduced) return;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // With reduced motion the ambient lights stay still, but the grid and
    // the glow still answer the pointer directly instead of animating.
    let reducedFrame = 0;
    function drawReduced() {
      if (reducedFrame) return;
      reducedFrame = window.requestAnimationFrame(() => {
        reducedFrame = 0;
        draw(0);
      });
    }

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!mouse.active) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.active = 1;

      if (reduced) {
        mouse.strength = 1;
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        drawReduced();
      }
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => {
      mouse.active = 0;
      if (reduced) {
        mouse.strength = 0;
        drawReduced();
      }
    });

    window.addEventListener('blur', () => {
      mouse.active = 0;
      if (reduced) {
        mouse.strength = 0;
        drawReduced();
      }
    });

    let resizeDebounce;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeDebounce);
      resizeDebounce = window.setTimeout(resize, 120);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    if (reducedQuery.addEventListener) {
      reducedQuery.addEventListener('change', (event) => {
        reduced = event.matches;
        if (reduced) {
          stop();
          mouse.strength = 0;
          draw(0);
        } else {
          start();
        }
      });
    }

    resize();
    if (reduced) {
      draw(0);
    } else {
      start();
    }
  }

  // --------------------------
  // Spotlight that follows the pointer inside cards
  // --------------------------
  function setupSpotlights() {
    document.querySelectorAll('[data-spotlight]').forEach((el) => {
      let queued = false;
      let lastX = 0;
      let lastY = 0;

      el.addEventListener('pointermove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(() => {
          queued = false;
          const rect = el.getBoundingClientRect();
          el.style.setProperty('--mx', ((lastX - rect.left) / rect.width * 100).toFixed(2) + '%');
          el.style.setProperty('--my', ((lastY - rect.top) / rect.height * 100).toFixed(2) + '%');
        });
      }, { passive: true });
    });
  }

  // --------------------------
  // Subtle 3D tilt
  // --------------------------
  function setupTilt() {
    if (reducedMotion() || !finePointer()) return;

    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 4;
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let rafId = 0;

      const apply = () => {
        el.style.setProperty('--rx', currentX.toFixed(2) + 'deg');
        el.style.setProperty('--ry', currentY.toFixed(2) + 'deg');
      };

      const loop = () => {
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;

        if (Math.abs(targetX - currentX) < 0.02 && Math.abs(targetY - currentY) < 0.02) {
          currentX = targetX;
          currentY = targetY;
          apply();
          rafId = 0;
          return;
        }

        apply();
        rafId = window.requestAnimationFrame(loop);
      };

      const kick = () => {
        if (!rafId) rafId = window.requestAnimationFrame(loop);
      };

      el.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = -py * max * 2;
        targetY = px * max * 2;
        el.classList.add('is-tilting');
        kick();
      }, { passive: true });

      el.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        el.classList.remove('is-tilting');
        kick();
      });
    });
  }

  // --------------------------
  // Interactive app galleries
  // --------------------------
  function setupGalleries() {
    document.querySelectorAll('[data-gallery]').forEach((gallery) => {
      const images = Array.from(gallery.querySelectorAll('.gallery-img'));
      const thumbs = Array.from(gallery.querySelectorAll('.gallery-thumb'));
      const count = gallery.querySelector('[data-gallery-count]');
      const total = images.length;

      if (!total || thumbs.length !== total) return;

      const pad = (n) => String(n).padStart(2, '0');

      function select(index) {
        const next = (index + total) % total;

        images.forEach((img, i) => img.classList.toggle('is-active', i === next));
        thumbs.forEach((thumb, i) => {
          const active = i === next;
          thumb.classList.toggle('is-active', active);
          thumb.setAttribute('aria-pressed', String(active));
        });

        if (count) count.textContent = pad(next + 1) + ' / ' + pad(total);
      }

      thumbs.forEach((thumb, i) => {
        thumb.addEventListener('pointerenter', () => select(i));
        thumb.addEventListener('focus', () => select(i));
        thumb.addEventListener('click', () => select(i));

        thumb.addEventListener('keydown', (e) => {
          let next = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % total;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + total) % total;
          if (next === null) return;
          e.preventDefault();
          select(next);
          thumbs[next].focus();
        });
      });
    });
  }

  // --------------------------
  // Init
  // --------------------------
  function init() {
    setupHeader();
    buildTaglineWords();
    setupReveals();
    animateHero();
    setupActiveNav();
    setupBackground();
    setupSpotlights();
    setupTilt();
    setupGalleries();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
