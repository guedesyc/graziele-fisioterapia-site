/* Graziele Leite · Fisioterapia Pediátrica
   Um único loop de rAF para a página: Lenis avança primeiro, depois cada
   seção guiada pelo scroll lê o próprio progresso e escreve estilos direto. */
(() => {
  'use strict';

  /* ---------- configuração ---------- */
  const WHATSAPP = '5571986789985';
  const WA_TEXT = 'Olá, Graziele! Vim pelo site e gostaria de agendar uma primeira conversa.';

  const STEPS = [
    { label: 'Conversa', title: 'Primeira conversa', body: 'Você conta a história do seu filho — gestação, parto, rotina e o que tem te preocupado. Sem pressa e sem julgamentos.' },
    { label: 'Avaliação', title: 'Avaliação', body: 'Observo como a criança se move, respira e explora, por meio de brincadeiras, para entender o que ela já faz e o que precisa de estímulo.' },
    { label: 'Plano', title: 'Plano de cuidado', body: 'Combinamos juntos os objetivos, a frequência das sessões e as orientações para o dia a dia em casa.' },
    { label: 'Acompanhamento', title: 'Acompanhamento', body: 'Sessões lúdicas e reavaliações periódicas, para que cada conquista seja vista — e celebrada em família.' },
  ];

  /* ---------- helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - (1 - t) ** 3;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- loop ---------- */
  const subs = new Set();
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  }
  const loop = (time) => {
    lenis?.raf(time);
    subs.forEach((fn) => fn(time));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  function drive(section, render) {
    let last = -1;
    subs.add(() => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const p = clamp(-rect.top / Math.max(1, rect.height - vh));
      if (Math.abs(p - last) < 0.00005) return;
      last = p;
      render(p);
    });
    return () => { last = -1; };
  }

  /* ---------- links internos deslizam ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#' ? null : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: id === '#topo' ? 0 : -10 });
    else target.scrollIntoView();
    history.replaceState(null, '', id);
  });

  /* ---------- WhatsApp com mensagem pronta ---------- */
  const waHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WA_TEXT)}`;
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waHref; });

  const waFloat = document.querySelector('[data-wa-float]');
  const contact = document.querySelector('#contato');
  let waOn = null;
  let navDark = null;
  const nav = document.querySelector('[data-nav]');
  subs.add(() => {
    const vh = window.innerHeight;
    const pastHero = window.scrollY > vh * 0.7;
    const atContact = contact.getBoundingClientRect().top < vh * 0.85;
    const on = pastHero && !atContact;
    if (on !== waOn) { waOn = on; waFloat.classList.toggle('is-on', on); }
    const dark = contact.getBoundingClientRect().top < 60;
    if (dark !== navDark) { navDark = dark; nav.classList.toggle('is-dark', dark); }
  });

  /* ---------- relógio de Salvador ---------- */
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Bahia' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 15000);
  }
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- reveals ---------- */
  const targets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- a trilha (o momento do scroll) ----------
     0.00–0.06  chega: título no lugar, trilha fantasma visível
     0.06–0.92  quatro trechos se desenham, um por etapa; a etapa ativa troca o texto
     0.92–1.00  segura com tudo desenhado antes de soltar */
  const WINDOW = [0.06, 0.92];
  const stage = document.querySelector('#processo');
  const svg = stage.querySelector('[data-trail]');
  const gGhost = svg.querySelector('.trail__ghost');
  const gLegs = svg.querySelector('.trail__legs');
  const gMarks = svg.querySelector('.trail__marks');
  const rider = svg.querySelector('.trail__rider');
  const stepN = stage.querySelector('[data-step-n]');
  const stepTitle = stage.querySelector('[data-step-title]');
  const stepBody = stage.querySelector('[data-step-body]');
  const bars = [...stage.querySelectorAll('.bars li')];
  const arts = [...stage.querySelectorAll('.art img')];
  const NS = 'http://www.w3.org/2000/svg';

  // pontos em frações da área: início + 4 marcos
  const LAYOUT = {
    wide: [[0.03, 0.8], [0.27, 0.26], [0.5, 0.74], [0.73, 0.24], [0.96, 0.62]],
    tall: [[0.1, 0.04], [0.84, 0.25], [0.16, 0.5], [0.84, 0.73], [0.36, 0.95]],
  };

  let legs = [];
  let marks = [];
  let current = -1;
  let redraw = () => {};

  function el(name, attrs) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function build() {
    const box = svg.parentElement.getBoundingClientRect();
    const w = Math.max(200, box.width);
    const h = Math.max(200, box.height);
    const wide = w > h * 1.1;
    const pts = LAYOUT[wide ? 'wide' : 'tall'].map(([x, y]) => [x * w, y * h]);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    gGhost.replaceChildren();
    gLegs.replaceChildren();
    gMarks.replaceChildren();
    legs = [];
    marks = [];

    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const d = wide
        ? `M${ax} ${ay} C${ax + (bx - ax) * 0.55} ${ay} ${bx - (bx - ax) * 0.55} ${by} ${bx} ${by}`
        : `M${ax} ${ay} C${ax} ${ay + (by - ay) * 0.55} ${bx} ${by - (by - ay) * 0.55} ${bx} ${by}`;
      gGhost.appendChild(el('path', { d }));
      const leg = el('path', { d, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 });
      gLegs.appendChild(leg);
      legs.push(leg);
    }

    // ponto de partida
    gMarks.appendChild(el('circle', { cx: pts[0][0], cy: pts[0][1], r: 4, fill: 'var(--accent)' }));

    pts.slice(1).forEach(([x, y], i) => {
      const g = el('g', { class: 'mark', transform: `translate(${x} ${y})` });
      g.appendChild(el('circle', { class: 'mark__ring', r: 15 }));
      const num = el('text', { class: 'mark__num' });
      num.textContent = pad(i + 1);
      g.appendChild(num);
      const label = el('text', { class: 'mark__label' });
      label.textContent = STEPS[i].label;
      if (wide) {
        const last = i === STEPS.length - 1;
        const above = y > h * 0.5 && !last;
        label.setAttribute('y', above ? -30 : 38);
        label.setAttribute('text-anchor', i === STEPS.length - 1 ? 'end' : 'middle');
        if (i === STEPS.length - 1) label.setAttribute('x', 15);
      } else {
        const right = x < w * 0.5;
        label.setAttribute('x', right ? 26 : -26);
        label.setAttribute('y', 4);
        label.setAttribute('text-anchor', right ? 'start' : 'end');
      }
      g.appendChild(label);
      gMarks.appendChild(g);
      marks.push(g);
    });
    current = -1;
    redraw();
  }

  function render(p) {
    if (!legs.length) return;
    const u = range(p, WINDOW[0], WINDOW[1]) * legs.length;
    const active = clamp(Math.floor(u), 0, legs.length - 1);
    legs.forEach((path, i) => {
      const k = easeOutCubic(clamp(u - i));
      path.style.strokeDashoffset = String(1 - k);
      if (i === active) {
        const pt = path.getPointAtLength(path.getTotalLength() * k);
        rider.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      }
      marks[i].classList.toggle('is-on', u >= i + 0.98);
    });
    if (active !== current) {
      current = active;
      stepN.textContent = pad(active + 1);
      stepTitle.textContent = STEPS[active].title;
      stepBody.textContent = STEPS[active].body;
      bars.forEach((b, i) => b.classList.toggle('is-on', i <= active));
      arts.forEach((img, i) => img.classList.toggle('is-on', i === active));
    }
  }

  const reset = drive(stage, render);
  redraw = () => {
    reset();
    const rect = stage.getBoundingClientRect();
    render(clamp(-rect.top / Math.max(1, rect.height - window.innerHeight)));
  };

  /* ---------- assinatura ajustada à largura ---------- */
  const fit = document.querySelector('[data-fit]');
  function fitWord() {
    if (!fit) return;
    const box = fit.parentElement;
    box.style.fontSize = '100px';
    const ratio = box.clientWidth / fit.getBoundingClientRect().width;
    box.style.fontSize = `${Math.floor(100 * ratio * 0.995)}px`;
  }

  let rt = 0;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // no celular a barra do navegador muda a altura: só reconstrói quando a largura muda
      if (window.innerWidth === lastW && legs.length) return;
      lastW = window.innerWidth;
      build();
      fitWord();
    }, 120);
  });

  build();
  fitWord();
  document.fonts?.ready.then(() => { build(); fitWord(); });
})();
