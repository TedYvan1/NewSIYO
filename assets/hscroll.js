/* ============ SIYO — Défilement horizontal ============ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v) => Math.max(0, Math.min(1, v));

  /* ---------- Bandeaux de texte géant ---------- */
  const metiers = ['Forage', 'Eau potable', 'Assainissement', 'VRD', 'Réhabilitation', 'Construction'];
  const valeurs = ['Hydraulique & BTP', "Côte d'Ivoire", 'Depuis 2015', '170 collaborateurs', '50+ projets'];
  const row = (words, cls) => `<div class="tk-row ${cls}">${Array(4).fill(words.map((w) => `<span>${w}</span>`).join('')).join('')}</div>`;
  const makeTicker = (dark) => {
    const t = document.createElement('div');
    t.className = 'ticker' + (dark ? ' dark' : ''); t.setAttribute('aria-hidden', 'true');
    t.innerHTML = row(metiers, '') + row(valeurs, 'o');
    return t;
  };
  const spots = [];
  const real = document.getElementById('realisations');
  if (real) spots.push([real, false]);
  const homeContact = document.querySelector('#contact.sec');
  if (homeContact) spots.push([homeContact, true]);
  const cta = document.querySelector('.cta-band');
  if (cta) spots.push([cta.closest('section'), true]);
  const devis = document.getElementById('devis');
  if (devis && !homeContact) spots.push([devis.closest('section'), false]);
  spots.forEach(([before, dark]) => before && before.parentNode.insertBefore(makeTicker(dark), before));
  const tickers = $$('.ticker');

  /* ---------- Réalisations épinglées (ordinateur uniquement) ---------- */
  const pin = real && !reduce && innerWidth > 900;
  let track, dist = 0, cards = [], fill, count;
  if (pin) {
    real.classList.add('hs');
    const wrap = real.querySelector('.wrap');
    const sticky = document.createElement('div'); sticky.className = 'hs-sticky';
    real.insertBefore(sticky, wrap); sticky.appendChild(wrap);
    track = real.querySelector('.projects'); track.classList.add('hs-track');
    $$('.proj', track).forEach((p, i) => p.insertAdjacentHTML('beforeend', `<span class="num">${String(i + 1).padStart(2, '0')}</span>`));
    track.insertAdjacentHTML('beforeend', `<div class="hs-end"><h3>Votre chantier sera <em>le prochain</em>.</h3><p>Forage, réseau d'eau, assainissement ou VRD : parlons de votre projet.</p><a class="btn btn-sun" href="#contact">Demander un devis</a></div>`);
    const head = real.querySelector('.sec-head > div');
    head.insertAdjacentHTML('beforeend', `<div class="hs-meter"><span class="hs-count">01 / 06</span><i><b></b></i><span class="hs-hint">Faites défiler <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>`);
    fill = real.querySelector('.hs-meter b'); count = real.querySelector('.hs-count');
  }
  function layout() {
    if (!pin) return;
    cards = $$('.proj:not(.hide)', track);
    const view = real.querySelector('.wrap').clientWidth;
    dist = Math.max(0, track.scrollWidth - view);
    real.style.height = innerHeight + dist + 'px';
    update();
  }

  /* ---------- Boucle de rendu ---------- */
  let lastY = scrollY, vel = 0, t0 = performance.now(), drift = 0;
  function update() {
    if (pin) {
      const r = real.getBoundingClientRect();
      const span = real.offsetHeight - innerHeight;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      fill.style.transform = `scaleX(${p})`;
      const n = cards.length || 1;
      count.textContent = `${String(Math.min(n, 1 + Math.round(p * (n - 1)))).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      cards.forEach((c) => {
        const b = c.getBoundingClientRect();
        const off = (b.left + b.width / 2) / innerWidth - 0.5;
        c.style.rotate = `y ${(-off * 28).toFixed(2)}deg`;
        c.style.scale = (1 - Math.min(0.14, Math.abs(off) * 0.16)).toFixed(3);
      });
    }
  }
  function frame(now) {
    const dt = Math.min(64, now - t0); t0 = now;
    const y = scrollY;
    vel += ((y - lastY) - vel) * 0.12; lastY = y;
    drift += reduce ? 0 : dt * 0.03;
    tickers.forEach((tk) => {
      const r = tk.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const rel = (innerHeight - r.top) * 0.6;
      const skew = reduce ? 0 : Math.max(-12, Math.min(12, vel * -0.35));
      const rows = tk.children;
      for (let i = 0; i < rows.length; i++) {
        const seg = rows[i].scrollWidth / 4;
        const dir = i % 2 ? 1 : -1;
        let x = ((rel + drift) % seg + seg) % seg;
        x = dir < 0 ? -x : x - seg;
        rows[i].style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
      }
    });
    update();
    requestAnimationFrame(frame);
  }

  if (pin) {
    $$('.filters button', real).forEach((b) => b.addEventListener('click', () => setTimeout(layout, 30)));
    addEventListener('resize', layout);
    addEventListener('load', layout);
    layout();
  }
  requestAnimationFrame(frame);
})();
