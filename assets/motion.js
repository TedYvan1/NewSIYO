/* ============ SIYO — Motion design ============ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;

  /* ---------- Titres découpés mot à mot ---------- */
  let wi = 0;
  function splitNode(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', wi++);
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('todo') && n.tagName !== 'BR') {
        splitNode(n);
      }
    });
  }
  const splits = $$('.hero h1, .page-hero h1, .sec-head h2, .prose > h2, .rv > h2, .about h2, .cta-band h2, .contact h2');
  splits.forEach((el) => { wi = 0; splitNode(el); el.classList.add('split'); });

  /* ---------- Décalage en cascade des éléments frères ---------- */
  const groups = new Map();
  $$('.rv').forEach((el) => {
    const p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el);
  });
  groups.forEach((els) => {
    if (els.length < 2) return;
    els.forEach((el, i) => {
      const d = Math.min(i, 8) * 90;
      el.style.transitionDelay = d + 'ms';
      // libère le délai après la révélation pour que les survols restent vifs
      el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
    });
  });
  // variantes d'entrée
  $$('.about > .rv:first-child, .dg > .rv:first-child, .contact > .rv:first-child').forEach((el) => el.classList.add('from-left'));
  $$('.about > .rv:last-child, .dg > .rv:last-child, .contact > .rv:last-child').forEach((el) => el.classList.add('from-right'));
  $$('.proj.rv, .commit > .rv, .member.rv, .ccard.rv, .vm-card.rv').forEach((el) => el.classList.add('zoom'));

  if (reduce) {
    splits.forEach((el) => el.classList.add('in'));
    body.classList.add('loaded');
    return;
  }

  /* ---------- Rideau de transition entre pages ---------- */
  const curtain = document.createElement('div');
  curtain.className = 'curtain';
  curtain.innerHTML = '<img src="assets/img/LOGO-SIYO.png" alt=""><span class="drop"></span>';
  body.appendChild(curtain);
  const reveal = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.add('up');
      setTimeout(() => {
        body.classList.add('loaded');
        $$('.hero h1, .page-hero h1').forEach((h) => h.classList.add('in'));
      }, 180);
    }));
  };
  if (document.readyState === 'complete') reveal(); else addEventListener('load', reveal, { once: true });
  setTimeout(() => body.classList.contains('loaded') || reveal(), 1500); // filet de sécurité si une image traîne

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname) return; // ancre interne : défilement normal
    e.preventDefault();
    curtain.classList.remove('up'); curtain.classList.add('below');
    requestAnimationFrame(() => requestAnimationFrame(() => { curtain.classList.remove('below'); }));
    setTimeout(() => { location.href = url.href; }, 560);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) curtain.classList.add('up'); });

  /* ---------- Vagues animées ---------- */
  function wavePath(amp, period, phase) {
    const W = 2880, H = 80, mid = 34;
    let d = `M0 ${mid}`;
    for (let x = 0; x < W; x += period / 2) {
      const up = ((x / (period / 2)) + phase) % 2 === 0 ? -amp : amp;
      d += ` Q${x + period / 4} ${mid + up} ${x + period / 2} ${mid}`;
    }
    return d + ` L${W} ${H} L0 ${H} Z`;
  }
  $$('.hero, .page-hero').forEach((h) => {
    const box = document.createElement('div'); box.className = 'waves';
    box.innerHTML = [[18, 720, 0, 'w1'], [14, 480, 1, 'w2'], [10, 960, 0, 'w3']].map(([a, p, ph, c]) =>
      `<svg class="${c}" viewBox="0 0 2880 80" preserveAspectRatio="none"><path fill="#fff" d="${wavePath(a, p, ph)}"/></svg>`).join('');
    h.appendChild(box);
  });

  /* ---------- Bulles d'eau ---------- */
  $$('.hero, .page-hero, .method').forEach((h) => {
    const b = document.createElement('div'); b.className = 'bubbles';
    const n = innerWidth < 640 ? 8 : 16;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      const s = 4 + Math.random() * 12;
      el.style.cssText = `--x:${Math.random() * 100}%;--s:${s}px;--t:${9 + Math.random() * 11}s;--dl:${-Math.random() * 18}s`;
      b.appendChild(el);
    }
    h.insertBefore(b, h.firstElementChild ? h.firstElementChild.nextSibling : null);
  });

  /* ---------- Bandeau clients en continu ---------- */
  $$('.logos').forEach((l) => {
    const items = l.innerHTML;
    l.innerHTML = `<div class="track">${items}${items}</div><div class="track" aria-hidden="true">${items}${items}</div>`;
    l.classList.add('marquee');
  });

  /* ---------- Observateurs : titres & compteurs ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: 0.3 });
  splits.forEach((el) => { if (!el.closest('.hero, .page-hero')) io.observe(el); });

  const ease = (t) => 1 - Math.pow(2, -10 * t);
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const tn = [...e.target.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.textContent));
    if (!tn) return;
    const end = parseInt(tn.textContent, 10);
    const start = end > 1900 ? end - 25 : 0;
    const t0 = performance.now(), dur = 1800;
    (function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      tn.textContent = Math.round(start + (end - start) * ease(p));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: 0.6 });
  $$('.stat .n').forEach((n) => cio.observe(n));

  /* ---------- Défilement : progression, en-tête, parallaxe, frises ---------- */
  const bar = document.createElement('div'); bar.className = 'progress'; body.appendChild(bar);
  const header = document.querySelector('header');
  const heroBg = $$('.hero-bg');
  const steps = document.querySelector('.steps');
  let sbar; if (steps) { sbar = document.createElement('div'); sbar.className = 'steps-bar'; steps.prepend(sbar); }
  const tl = document.querySelector('.tl');
  let tfill; if (tl) { tfill = document.createElement('div'); tfill.className = 'tl-fill'; tl.prepend(tfill); }
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let lastY = scrollY, ticking = false;
  function onScroll() {
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    header.classList.toggle('scrolled', y > 10);
    header.classList.toggle('hide', y > 300 && y > lastY && !document.getElementById('menu').classList.contains('open'));
    lastY = y;
    heroBg.forEach((bg) => { bg.style.translate = `0 ${Math.min(y, 900) * 0.35}px`; });
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
      sbar.style.setProperty('--p', p);
      $$('.step', steps).forEach((s, i, all) => s.classList.toggle('lit', p >= (i + 0.5) / all.length));
    }
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = clamp((innerHeight * 0.6 - r.top) / r.height);
      tfill.style.setProperty('--p', p);
      $$('.tl-item', tl).forEach((it) => it.classList.toggle('lit', it.getBoundingClientRect().top < innerHeight * 0.6));
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Filtres : cartes qui réapparaissent en cascade ---------- */
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    setTimeout(() => {
      $$('.proj:not(.hide)').forEach((p, i) => p.animate(
        [{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }],
        { duration: 550, delay: i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }, 0);
  }));

  /* ---------- Onde au clic sur les boutons ---------- */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const rp = document.createElement('span'); rp.className = 'ripple';
    rp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(rp); setTimeout(() => rp.remove(), 700);
  });

  if (!fine) return;

  /* ---------- Cartes inclinables en 3D ---------- */
  $$('.proj, .pole, .vm-card, .commit > div, .ccard, .member, .side-cta').forEach((c) => {
    c.classList.add('tilt');
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transition = 'transform .12s ease-out';
      c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    });
    c.addEventListener('pointerleave', () => {
      c.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      c.style.transform = '';
    });
  });

  /* ---------- Boutons magnétiques ---------- */
  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
})();
