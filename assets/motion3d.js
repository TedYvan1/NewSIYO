/* ============ SIYO — Curseur personnalisé & effets 3D ============ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- Entrée 3D de la carte de chiffres ---------- */
  const sc = document.querySelector('.stats-card');
  if (sc && !reduce) {
    sc.classList.add('d3');
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { sc.classList.add('in'); o.disconnect(); } }), { threshold: 0.2 });
    o.observe(sc);
  }
  if (reduce) return;

  /* ---------- Couches de profondeur dans les cartes ---------- */
  const layers = { '.proj': [['.meta', 20], ['h3', 45], ['p', 22], ['.loc', 32]], '.commit > div': [['.ico', 55], ['h3', 35], ['.pill', 45]], '.member': [['.av', 55], ['b', 30]], '.ccard': [['.ic', 45]], '.vm-card': [['h3', 40]], '.side-cta': [['h4', 35], ['.btn', 25]] };
  Object.entries(layers).forEach(([card, list]) => $$(card).forEach((c) => list.forEach(([sel, z]) => {
    const el = c.querySelector(sel); if (el) { el.classList.add('d3-layer'); el.style.setProperty('--z', z + 'px'); }
  })));

  /* ---------- Globe 3D dans le héros de l'accueil ---------- */
  const hero = document.querySelector('.hero');
  let globeTilt = null;
  if (hero) {
    const R = 190;
    let rings = '';
    for (let i = 0; i < 9; i++) rings += `<i style="width:${2 * R}px;height:${2 * R}px;margin:${-R}px 0 0 ${-R}px;transform:rotateY(${i * 20}deg)"></i>`;
    [-60, -30, 0, 30, 60].forEach((lat) => {
      const r = R * Math.cos(lat * Math.PI / 180), y = -R * Math.sin(lat * Math.PI / 180);
      rings += `<i class="${lat === 0 ? 'eq' : ''}" style="width:${2 * r}px;height:${2 * r}px;margin:${-r}px 0 0 ${-r}px;transform:translateY(${y}px) rotateX(90deg)"></i>`;
    });
    const g = document.createElement('div');
    g.className = 'globe-wrap'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = `<div class="globe-tilt"><div class="globe"><span class="core"></span>${rings}</div><span class="orbit"></span><span class="orbit o2"></span></div><span class="globe-label">Au service de l'Afrique</span>`;
    hero.appendChild(g);
    globeTilt = g.querySelector('.globe-tilt');
  }

  /* ---------- Héros : parallaxe souris + bascule au défilement ---------- */
  const heroes = $$('.hero, .page-hero');
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (fine) addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });

  function frame() {
    mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;
    heroes.forEach((h) => {
      const r = h.getBoundingClientRect();
      if (r.bottom < 0) return;
      const s = clamp(-r.top / r.height);
      const inner = h.querySelector('.hero-inner, .inner');
      if (inner) {
        inner.style.transform = `perspective(1200px) rotateX(${s * 22 - my * 4}deg) rotateY(${mx * 6}deg) translate3d(${mx * 12}px, ${s * -40}px, ${-s * 160}px)`;
        inner.style.opacity = 1 - s * 0.95;
      }
      const bg = h.querySelector('.hero-bg');
      if (bg) bg.style.transform = `translate3d(${mx * -28}px, ${my * -18}px, 0)`;
      const bub = h.querySelector('.bubbles');
      if (bub) bub.style.transform = `translate3d(${mx * 40}px, ${my * 30}px, 0)`;
    });
    if (globeTilt) globeTilt.style.transform = `rotateX(${-my * 30}deg) rotateY(${mx * 40}deg)`;
    if (fine) moveCursor();
    requestAnimationFrame(frame);
  }

  /* ---------- Profondeur sur photos, bandeau d'appel et image métier ---------- */
  if (fine) {
    $$('.about-img, .cta-band, img.svc-img, .map, .dg-card').forEach((el) => {
      el.classList.add('depth');
      const max = el.matches('.cta-band') ? 5 : 10;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .15s ease-out';
        el.style.transform = `perspective(1000px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; });
    });
  }

  /* ---------- Curseur personnalisé ---------- */
  let dot, ring, label, cx = -100, cy = -100, rx = -100, ry = -100, lastDrop = 0, px = 0, py = 0;
  const labelFor = (t) => {
    if (t.closest('.proj')) return 'Lire';
    if (t.closest('.svc')) return 'Voir';
    if (t.closest('.logos')) return 'Pause';
    if (t.closest('.map')) return 'Plan';
    if (t.closest('.about-img, img.svc-img')) return 'SIYO';
    return '';
  };
  function moveCursor() {
    rx += (cx - rx) * 0.18; ry += (cy - ry) * 0.18;
    dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
  }
  if (fine) {
    dot = document.createElement('div'); dot.className = 'c-dot';
    ring = document.createElement('div'); ring.className = 'c-ring'; ring.innerHTML = '<span></span>';
    label = ring.firstChild;
    body.append(ring, dot);
    root.classList.add('cursor-on');

    addEventListener('pointermove', (e) => {
      cx = e.clientX; cy = e.clientY;
      const t = e.target;
      const isText = !!t.closest('input, textarea, select');
      const lbl = isText ? '' : labelFor(t);
      root.classList.toggle('c-text', isText);
      root.classList.toggle('c-label', !!lbl);
      root.classList.toggle('c-hover', !lbl && !isText && !!t.closest('a, button, .chips label, .filters button'));
      if (lbl && label.textContent !== lbl) label.textContent = lbl;
      root.classList.remove('c-out');
      // traînée de gouttelettes quand le geste est rapide
      const now = performance.now(), v = Math.hypot(cx - px, cy - py);
      if (v > 18 && now - lastDrop > 35 && !isText) {
        lastDrop = now;
        const d = document.createElement('div'); d.className = 'c-drop';
        const s = 3 + Math.random() * 5;
        d.style.cssText = `--s:${s}px;--x:${cx}px;--y:${cy}px;transform:translate(${cx}px,${cy}px)`;
        body.appendChild(d); setTimeout(() => d.remove(), 700);
      }
      px = cx; py = cy;
    }, { passive: true });
    addEventListener('pointerdown', () => {
      root.classList.add('c-down');
      const s = document.createElement('div'); s.className = 'c-splash';
      s.style.cssText = `--x:${cx}px;--y:${cy}px;transform:translate(${cx}px,${cy}px)`;
      body.appendChild(s); setTimeout(() => s.remove(), 600);
    });
    addEventListener('pointerup', () => root.classList.remove('c-down'));
    document.addEventListener('pointerleave', () => root.classList.add('c-out'));
    document.documentElement.addEventListener('mouseleave', () => root.classList.add('c-out'));
  }

  requestAnimationFrame(frame);
})();
