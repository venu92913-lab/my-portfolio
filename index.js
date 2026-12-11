'use strict';
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
    menuToggle.innerHTML = opened ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));
}
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Subtle reveal-on-scroll; content remains visible when reduced motion is preferred.
const revealItems = document.querySelectorAll('.section-heading, .about-main, .fact, .skill-card, .timeline-item, .project-card, .education-item, .cert-panel');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealItems.forEach(el => el.classList.add('reveal'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(el => observer.observe(el));
}


// Premium interaction layer: scroll progress, ambient particles, cursor glow,
// staggered reveals, and gentle pointer tilt for project cards.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.createElement('div');
  progress.id = 'scroll-progress';
  document.body.appendChild(progress);

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Slight stagger makes grouped content feel intentional, not abrupt.
  document.querySelectorAll('.skills-grid .skill-card, .projects-grid .project-card, .timeline .timeline-item, .about-facts .fact').forEach((el, i) => {
    el.style.setProperty('--stagger', `${(i % 6) * 130}ms`);
  });

  if (reduced) return;

  // Soft orange cursor halo on mouse/trackpad devices.
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);
    window.addEventListener('pointermove', e => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  // Floating orange light orbs behind the content.
  const orbLayer = document.createElement('div');
  orbLayer.className = 'orb-layer';
  orbLayer.setAttribute('aria-hidden', 'true');
  ['orb-one', 'orb-two', 'orb-three', 'orb-four'].forEach(name => {
    const orb = document.createElement('span');
    orb.className = `glow-orb ${name}`;
    orbLayer.appendChild(orb);
  });
  document.body.prepend(orbLayer);

  // Animated particle network, drawn on one lightweight canvas.
  const canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, particles = [];
  const count = Math.min(76, Math.max(34, Math.floor(window.innerWidth / 19)));
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .34, vy: (Math.random() - .5) * .34,
      r: Math.random() * 1.8 + .7, a: Math.random() * .48 + .22
    }));
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  let frame = 0;
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -5) p.x = width + 5; if (p.x > width + 5) p.x = -5;
      if (p.y < -5) p.y = height + 5; if (p.y > height + 5) p.y = -5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,133,78,${p.a})`; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
        const d = Math.hypot(dx, dy);
        if (d < 135) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(255,125,66,${(1 - d / 135) * .16})`;
          ctx.lineWidth = .7; ctx.stroke();
        }
      }
    });
    frame = requestAnimationFrame(draw);
  };
  draw();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else draw();
  });

  // Small 3D tilt only on desktop; reset cleanly when pointer leaves.
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg) translateY(-5px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
})();


// Accessible dark/light theme switch. Preference is remembered on this device.
(() => {
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const icon = button.querySelector('i');
  const label = button.querySelector('span');
  const applyTheme = (theme) => {
    const light = theme === 'light';
    document.body.classList.toggle('light-mode', light);
    button.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    button.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    icon.className = light ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    if (label) label.textContent = light ? 'Dark' : 'Light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = light ? '#f5f3ef' : '#0b0b0d';
  };
  let saved = 'dark';
  try { saved = localStorage.getItem('portfolio-theme') || 'dark'; } catch (_) {}
  applyTheme(saved);
  button.addEventListener('click', () => {
    const next = document.body.classList.contains('light-mode') ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('portfolio-theme', next); } catch (_) {}
  });
})();
