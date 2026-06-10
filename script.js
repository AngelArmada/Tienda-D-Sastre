/* ============================================================
   D-SASTRE – script.js (v3 – 3D & Particles Enhanced)
   ============================================================ */
(function () {
  'use strict';

  /* ── 1. Header scroll & active nav ─────────────────────── */
  const header   = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 60);

    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── 2. Hamburger ───────────────────────────────────────── */
  const hamburger   = document.getElementById('hamburger');
  const navLinksEl  = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinksEl.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  navLinksEl.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinksEl.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ── 3. Smooth anchor scroll ────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - header.offsetHeight, behavior: 'smooth' });
    });
  });

  /* ── 4. Scroll-reveal ───────────────────────────────────── */
  const observables = document.querySelectorAll('[data-animate]');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    observables.forEach(el => obs.observe(el));
  } else {
    observables.forEach(el => el.classList.add('visible'));
  }

  /* ── 6. 3D T-SHIRTS & PANTS FLOATING IN HERO ─────────── */
  function buildTShirt(color, size = 80) {
    const s = size;
    const sw = s * 0.03; // stroke-width
    return `<svg width="${s}" height="${Math.round(s*0.85)}" viewBox="0 0 80 68" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- shoulders -->
      <path d="M20 6 L4 20 L14 26 L14 64 L66 64 L66 26 L76 20 L60 6" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" fill="${color}" fill-opacity="0.08"/>
      <!-- collar -->
      <path d="M20 6 C24 14 34 18 40 18 C46 18 56 14 60 6" stroke="${color}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <!-- sleeve lines -->
      <line x1="4" y1="20" x2="14" y2="26" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="76" y1="20" x2="66" y2="26" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  function buildPants(color, size = 80) {
    const s = size;
    return `<svg width="${s}" height="${Math.round(s*1.2)}" viewBox="0 0 80 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- waistband -->
      <rect x="8" y="4" width="64" height="12" rx="3" stroke="${color}" stroke-width="2.5" fill="${color}" fill-opacity="0.08"/>
      <!-- belt loops + button detail -->
      <line x1="40" y1="4" x2="40" y2="16" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="40" cy="10" r="2" fill="${color}" fill-opacity="0.4"/>
      <!-- left leg -->
      <path d="M8 16 L14 88 L44 88 L40 16" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" fill="${color}" fill-opacity="0.06"/>
      <!-- right leg -->
      <path d="M40 16 L36 88 L66 88 L72 16" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" fill="${color}" fill-opacity="0.06"/>
      <!-- seam lines -->
      <line x1="27" y1="16" x2="30" y2="88" stroke="${color}" stroke-width="1" stroke-dasharray="4 4" opacity="0.4"/>
      <line x1="53" y1="16" x2="50" y2="88" stroke="${color}" stroke-width="1" stroke-dasharray="4 4" opacity="0.4"/>
    </svg>`;
  }

  function buildHanger(color = '#ffffff') {
    return `<svg width="60" height="52" viewBox="0 0 60 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 4 C30 4, 38 4, 38 12 C38 16, 34 18, 30 18" stroke="${color}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M4 36 L30 18 L56 36" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M2 38 L58 38" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  /* Clothing items in hero – varied sizes & positions */
  const clothingScene = document.getElementById('clothingScene');
  if (clothingScene) {
    const clothingItems = [
      // T-shirts
      { type: 'tshirt', left: '4%',  top: '8%',  size: 90,  color: '#4a88d8', op: 0.22, dur: 7,   delay: 0,   tiltFrom: -6, tiltTo: 4,  ryFrom: -20, ryTo: 15, rx: 8  },
      { type: 'tshirt', left: '82%', top: '10%', size: 110, color: '#c8a84b', op: 0.18, dur: 9,   delay: 1.5, tiltFrom: 5,  tiltTo: -3, ryFrom: 18,  ryTo: -12,rx: -6 },
      { type: 'tshirt', left: '70%', top: '55%', size: 75,  color: '#a8c4f0', op: 0.15, dur: 6.5, delay: 0.8, tiltFrom: -4, tiltTo: 6,  ryFrom: -14, ryTo: 20, rx: 4  },
      { type: 'tshirt', left: '15%', top: '60%', size: 65,  color: '#e8c96a', op: 0.12, dur: 8,   delay: 2.2, tiltFrom: 6,  tiltTo: -5, ryFrom: 16,  ryTo: -18,rx: -8 },
      // Pants
      { type: 'pants',  left: '88%', top: '35%', size: 70,  color: '#4a88d8', op: 0.16, dur: 10,  delay: 0.5, tiltFrom: -8, tiltTo: 5,  ryFrom: -18, ryTo: 14, rx: 6  },
      { type: 'pants',  left: '2%',  top: '35%', size: 80,  color: '#c8a84b', op: 0.14, dur: 7.5, delay: 1.8, tiltFrom: 4,  tiltTo: -6, ryFrom: 12,  ryTo: -16,rx: -4 },
      { type: 'pants',  left: '55%', top: '72%', size: 60,  color: '#a8c4f0', op: 0.12, dur: 8.5, delay: 3,   tiltFrom: -5, tiltTo: 7,  ryFrom: -10, ryTo: 18, rx: 3  },
      { type: 'tshirt', left: '42%', top: '2%',  size: 55,  color: '#dce8ff', op: 0.10, dur: 6,   delay: 1,   tiltFrom: -3, tiltTo: 5,  ryFrom: -8,  ryTo: 12, rx: -3 },
    ];

    clothingItems.forEach(item => {
      const el = document.createElement('div');
      el.className = 'float-clothing';
      el.style.cssText = `
        left: ${item.left};
        top: ${item.top};
        --float-dur: ${item.dur}s;
        --float-delay: ${item.delay}s;
        --clothing-opacity: ${item.op};
        --tilt-from: ${item.tiltFrom}deg;
        --tilt-to: ${item.tiltTo}deg;
        --ry-from: ${item.ryFrom}deg;
        --ry-to: ${item.ryTo}deg;
        --rx: ${item.rx}deg;
      `;
      el.innerHTML = item.type === 'tshirt'
        ? buildTShirt(item.color, item.size)
        : buildPants(item.color, item.size);
      clothingScene.appendChild(el);
    });
  }

  /* ── 7. 3D Floating Hangers (hero) ─────────────────────── */
  const scene = document.getElementById('hangersScene');
  if (scene) {
    const hangerData = [
      { left: '6%',  delay: 0,    dur: 5.5, from: -9,  to:  7,  ry1: -12, ry2: 10, op: 0.16, color: '#a8c4f0' },
      { left: '18%', delay: 1.2,  dur: 7,   from: -6,  to:  8,  ry1:  8,  ry2: -8, op: 0.12, color: '#c8a84b' },
      { left: '33%', delay: 0.6,  dur: 6,   from: -11, to:  5,  ry1: -8,  ry2: 12, op: 0.14, color: '#a8c4f0' },
      { left: '50%', delay: 2,    dur: 8,   from: -5,  to:  9,  ry1: 10,  ry2: -6, op: 0.10, color: '#dce8ff' },
      { left: '65%', delay: 0.4,  dur: 5,   from: -10, to:  6,  ry1: -6,  ry2:  8, op: 0.15, color: '#a8c4f0' },
      { left: '78%', delay: 1.7,  dur: 6.5, from: -7,  to:  10, ry1: 12,  ry2: -10,op: 0.11, color: '#c8a84b' },
      { left: '90%', delay: 0.9,  dur: 7.5, from: -8,  to:  7,  ry1: -10, ry2:  8, op: 0.13, color: '#dce8ff' },
    ];

    hangerData.forEach(h => {
      const el = document.createElement('div');
      el.className = 'hanger';
      el.style.cssText = `
        left: ${h.left};
        --swing-dur: ${h.dur}s;
        --swing-delay: ${h.delay}s;
        --swing-from: ${h.from}deg;
        --swing-to: ${h.to}deg;
        --rot-y: ${h.ry1}deg;
        --rot-y-end: ${h.ry2}deg;
        --hanger-opacity: ${h.op};
      `;
      el.innerHTML = buildHanger(h.color);
      scene.appendChild(el);
    });
  }

  /* ── 8. Footer mini hangers ─────────────────────────────── */
  const footerHangers = document.getElementById('footerHangers');
  if (footerHangers) {
    const fData = [
      { left: '5%',  delay: 0,   dur: 6,   op: 0.07, color: '#4a88d8' },
      { left: '22%', delay: 1.5, dur: 7.5, op: 0.06, color: '#c8a84b' },
      { left: '42%', delay: 0.8, dur: 5.5, op: 0.07, color: '#4a88d8' },
      { left: '62%', delay: 2.2, dur: 8,   op: 0.05, color: '#c8a84b' },
      { left: '80%', delay: 1,   dur: 6.5, op: 0.07, color: '#4a88d8' },
      { left: '93%', delay: 0.4, dur: 5,   op: 0.06, color: '#c8a84b' },
    ];
    fData.forEach(h => {
      const el = document.createElement('div');
      el.className = 'hanger';
      el.style.cssText = `
        left: ${h.left};
        --swing-dur: ${h.dur}s;
        --swing-delay: ${h.delay}s;
        --swing-from: -7deg;
        --swing-to: 7deg;
        --rot-y: -6deg;
        --rot-y-end: 6deg;
        --hanger-opacity: ${h.op};
      `;
      el.innerHTML = buildHanger(h.color);
      footerHangers.appendChild(el);
    });
  }

  /* ── 9. Productos section – background clothing deco ───── */
  const productosDeco = document.getElementById('productosDeco');
  if (productosDeco) {
    const decoItems = [
      { type: 'tshirt', left:'5%',  top:'10%', size:120, color:'#1a4a8a', rotFrom:-8,  rotTo:5  },
      { type: 'pants',  left:'90%', top:'15%', size:100, color:'#1a4a8a', rotFrom:6,   rotTo:-4 },
      { type: 'tshirt', left:'80%', top:'65%', size:90,  color:'#c8a84b', rotFrom:-5,  rotTo:7  },
      { type: 'pants',  left:'2%',  top:'60%', size:110, color:'#2563c8', rotFrom:4,   rotTo:-6 },
    ];
    decoItems.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'deco-clothing';
      el.style.cssText = `
        left:${item.left}; top:${item.top};
        --deco-dur:${10 + i * 2}s;
        --deco-delay:${i * 0.7}s;
        --deco-rot-from:${item.rotFrom}deg;
        --deco-rot-to:${item.rotTo}deg;
      `;
      el.innerHTML = item.type === 'tshirt'
        ? buildTShirt(item.color, item.size)
        : buildPants(item.color, item.size);
      productosDeco.appendChild(el);
    });
  }

  /* ── 10. 3D Tilt on product cards (desktop) ──────────────── */
  if (!('ontouchstart' in window)) {
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r   = card.getBoundingClientRect();
        const rotX = -((e.clientY - r.top  - r.height / 2) / r.height * 2) * 5;
        const rotY =  ((e.clientX - r.left - r.width  / 2) / r.width  * 2) * 5;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ── 11. Parallax – blobs & clothing on hero scroll ──── */
  const blobs = document.querySelectorAll('.blob');
  const floatClothing = document.querySelectorAll('.float-clothing');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    // Parallax blobs
    blobs.forEach((b, i) => {
      const speed = [0.08, 0.05, 0.03, 0.06][i] || 0.05;
      b.style.transform = `translateY(${y * speed}px)`;
    });
    // Parallax clothing (slower)
    floatClothing.forEach((c, i) => {
      const speed = (i % 3 === 0 ? 0.04 : i % 3 === 1 ? 0.06 : 0.03);
      const dir   = i % 2 === 0 ? 1 : -1;
      const base  = c.style.transform || '';
      // Only shift vertically relative to scroll (avoid overriding existing animation)
      c.style.setProperty('--parallax-y', `${y * speed * dir}px`);
    });
  }, { passive: true });

  /* ── 12. Mouse-parallax: clothing reacts to cursor ──── */
  const hero = document.querySelector('.hero');
  if (hero && !('ontouchstart' in window)) {
    hero.addEventListener('mousemove', e => {
      const { innerWidth: W, innerHeight: H } = window;
      const dx = (e.clientX / W - 0.5) * 2;  // -1 to 1
      const dy = (e.clientY / H - 0.5) * 2;

      floatClothing.forEach((c, i) => {
        const depth = 0.008 + (i % 4) * 0.004;
        const cx = dx * W * depth;
        const cy = dy * H * depth;
        c.style.translate = `${cx}px ${cy}px`;
      });
    });

    hero.addEventListener('mouseleave', () => {
      floatClothing.forEach(c => { c.style.translate = ''; });
    });
  }

})();
