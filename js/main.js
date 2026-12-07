(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Data: the 24 doors ---------- */
  // type: can | pre | spe
  const DOORS = [
    [1, 'Frozen Bombsicle', 'can', 205],
    [2, 'Sour Blue Razzilla', 'can', 215],
    [3, 'Icy Blue Razz', 'pre', 195],
    [4, 'Cherry Bomb Frost', 'can', 350],
    [5, 'Frost Bitten Citrus', 'can', 165],
    [6, 'Jolly Rancher Watermelon', 'can', 345],
    [7, 'Arctic Snow Cone', 'can', 200],
    [8, 'Hawaiian Punch', 'can', 8],
    [9, 'Freedom Ice', 'can', 225],
    [10, 'Fruit Punch', 'pre', 355],
    [11, 'Jolly Rancher Green Apple', 'can', 110],
    [12, 'Peach Mango', 'can', 28],
    [13, 'Blood Orange Yuzu', 'can', 15],
    [14, 'Cherry Berry Lime', 'can', 340],
    [15, 'Cereal Killer', 'pre', 300],
    [16, 'Jolly Rancher Cherry', 'pre', 350],
    [17, 'Cosmic Rainbow', 'can', 280],
    [18, 'Atomic Grape', 'can', 275],
    [19, 'Tropical Passion Fruit', 'can', 38],
    [20, 'Strawberry Blast', 'can', 350],
    [21, 'Nectarine Guava Knockout', 'can', 320],
    [22, 'Gingerbread Cookie', 'spe', 28],
    [23, 'Candy Cane Rush', 'spe', 352],
    [24, 'Winter Wonderland', 'spe', 205],
  ];
  const TYPE_LABEL = { can: 'Energy drink', pre: 'Pre-workout', spe: 'Special edition' };

  const grid = $('#doorGrid');
  const now = new Date();
  const today = now.getMonth() === 11 && now.getDate() <= 24 ? now.getDate() : 0;

  DOORS.forEach(([n, name, type, hue], i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'door' + (type === 'spe' ? ' spe-door' : '') + (n === today ? ' today' : '');
    el.style.setProperty('--i', i % 6);
    el.style.setProperty('--h', hue);
    el.setAttribute('aria-label', `Door ${n}`);
    el.innerHTML = `
      <div class="door-back"><small>Day ${n}</small><strong>${name}</strong><span class="tag">${TYPE_LABEL[type]}</span></div>
      <div class="door-front"><b>${n}</b></div>`;
    el.addEventListener('click', () => {
      el.classList.toggle('open');
      syncToggle();
      if (type === 'spe' && el.classList.contains('open')) {
        setTimeout(() => { if (el.classList.contains('open') && confirmedScroll) $('#special').scrollIntoView({ behavior: 'smooth' }); }, 1100);
      }
    });
    grid.appendChild(el);
  });
  const confirmedScroll = false; // keep doors from hijacking scroll; flip to true to jump to the special section

  const toggleAll = $('#toggleAll');
  const doors = $$('.door');
  function syncToggle() { toggleAll.textContent = doors.every(d => d.classList.contains('open')) ? 'Close all' : 'Open all'; }
  toggleAll.addEventListener('click', () => {
    const open = !doors.every(d => d.classList.contains('open'));
    doors.forEach((d, i) => setTimeout(() => d.classList.toggle('open', open), i * 45));
    setTimeout(syncToggle, doors.length * 45 + 50);
  });

  /* ---------- Reveal on view ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], .door').forEach(el => io.observe(el));

  /* ---------- Count-up ---------- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), dur = 1600;
    const tick = t => {
      const p = clamp((t - t0) / dur);
      el.textContent = Math.round(to * easeOut(p));
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = to) : requestAnimationFrame(tick);
    countIO.unobserve(el);
  }), { threshold: .6 });
  $$('.count').forEach(el => countIO.observe(el));

  /* ---------- Snow ---------- */
  function snow(canvas, amount) {
    const ctx = canvas.getContext('2d');
    let w, h, flakes = [], running = false, raf;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + .6, v: Math.random() * .7 + .25, s: Math.random() * Math.PI * 2, o: Math.random() * .6 + .25 });
    resize();
    flakes = Array.from({ length: amount }, make);
    addEventListener('resize', resize);
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v; f.s += .01; f.x += Math.sin(f.s) * .35;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = `rgba(255,255,255,${f.o})`; ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running && !reduce) { cancelAnimationFrame(raf); frame(); }
    }).observe(canvas);
  }
  snow($('#snow-hero'), 110);
  snow($('#snow-special'), 90);

  /* ---------- Scroll-driven stuff ---------- */
  const nav = $('#nav'), bar = $('#progress');
  const hero = $('#top'), heroText = $('#heroText'), heroCard = $('#heroCard'), heroEnd = $('#heroEnd'), hint = $('#hint');
  const special = $('#special'), slides = $$('.slide'), dots = $$('#dots i');
  const scaleEls = $$('[data-scale]');
  let activeSlide = -1, ticking = false;

  function stickyProgress(el) {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  }

  function update() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('scrolled', y > 10);
    bar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;

    // Hero: card rises + grows, title lifts + fades, end line arrives
    const p = stickyProgress(hero);
    const e = easeInOut(clamp(p / .62));
    const small = innerWidth < 720;
    const ty = (1 - e) * (small ? 38 : 42) - e * (small ? 4 : 7);   // vh
    const b0 = small ? .62 : .58, sc = b0 + ((small ? .92 : .88) - b0) * e;
    heroCard.style.transform = `translate(-50%, calc(-50% + ${ty}vh)) scale(${sc})`;
    heroCard.style.borderRadius = `${36 - 12 * e}px`;
    const t = clamp(p / .45);
    heroText.style.opacity = 1 - easeOut(clamp(p / .35));
    heroText.style.transform = `translateY(${-t * 90}px) scale(${1 - t * .08})`;
    const endP = clamp((p - .66) / .22);
    heroEnd.style.opacity = easeOut(endP);
    heroEnd.style.transform = `translateY(${(1 - easeOut(endP)) * 50}px)`;
    hint.style.opacity = 1 - clamp(p / .06);

    // Scale-in cards (Apple-style zoom as they enter the viewport)
    scaleEls.forEach(el => {
      const r = el.getBoundingClientRect();
      const prog = clamp(1 - (r.top - vh * .15) / (vh * .75));
      const s = .82 + .18 * easeOut(prog);
      el.style.transform = `scale(${s})`;
      el.style.borderRadius = `${46 - 14 * easeOut(prog)}px`;
    });

    // Special editions: pinned story, one slide per third
    const sp = stickyProgress(special);
    const idx = clamp(Math.floor(sp * 3), 0, 2);
    const visible = special.getBoundingClientRect().top < vh * .5 && special.getBoundingClientRect().bottom > vh * .5;
    const want = visible ? idx : -1;
    if (want !== activeSlide) {
      activeSlide = want;
      slides.forEach((s, i) => s.classList.toggle('active', i === want));
      dots.forEach((d, i) => d.classList.toggle('on', i === want));
    }
    // light parallax inside the active slide
    if (want >= 0) {
      const local = clamp(sp * 3 - want);
      const img = $('.slide-img', slides[want]);
      img.style.setProperty('--py', `${(local - .5) * -50}px`);
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  /* ---------- Product tilt ---------- */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(box => {
      const img = $('img', box);
      const stage = box.closest('.slide');
      stage.addEventListener('mousemove', ev => {
        const r = box.getBoundingClientRect();
        const x = (ev.clientX - (r.left + r.width / 2)) / innerWidth;
        const yv = (ev.clientY - (r.top + r.height / 2)) / innerHeight;
        img.style.transform = `rotateY(${x * 26}deg) rotateX(${-yv * 22}deg) translateY(var(--py,0px))`;
      });
      stage.addEventListener('mouseleave', () => { img.style.transform = 'translateY(var(--py,0px))'; });
      img.style.transform = 'translateY(var(--py,0px))';
    });
  } else {
    $$('.slide-img img').forEach(i => (i.style.transform = 'translateY(var(--py,0px))'));
  }

  /* ---------- QR (points back to this site) ---------- */
  function qrSvg(text) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + m * 2} ${n + m * 2}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  const url = new URL('./?src=qr', location.href).href;
  $('#qrBox').innerHTML = qrSvg(url);
  window.__qrSvg = qrSvg;
})();
