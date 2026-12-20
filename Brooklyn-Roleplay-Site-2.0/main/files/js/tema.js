/* =========================================================
   BROOKLYN ROLEPLAY — tema ao vivo
   O site segue o tema escolhido no BK Studio (Natal, Ano Novo,
   Carnaval...). Confere o servidor a cada 20 s e troca sozinho.
   Também mostra quantas pessoas estão na cidade agora.
   ========================================================= */
(() => {
  'use strict';
  const TEMAS = {
    padrao:    { nome: '',                 cor: '#ff2d87', fx: null },
    natal:     { nome: 'Natal na cidade',  cor: '#ff3b4e', fx: 'neve' },
    anonovo:   { nome: 'Ano Novo',         cor: '#f4c542', fx: 'fogos' },
    carnaval:  { nome: 'Carnaval',         cor: '#b14cff', fx: 'confete' },
    pascoa:    { nome: 'Páscoa',           cor: '#ff9cc6', fx: 'confete' },
    junina:    { nome: 'Festa Junina',     cor: '#ff9f1c', fx: 'brasa' },
    halloween: { nome: 'Halloween',        cor: '#ff6a00', fx: 'morcegos' },
    criancas:  { nome: 'Dia das Crianças', cor: '#2ec4f1', fx: 'confete' },
  };
  const html = document.documentElement;
  let atual = null;

  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  function aplicar(id) {
    const t = TEMAS[id] || TEMAS.padrao;
    if (atual === id) return;
    atual = id;
    html.dataset.tema = TEMAS[id] ? id : 'padrao';
    const s = html.style;
    s.setProperty('--pink', t.cor); s.setProperty('--orange', t.cor);
    s.setProperty('--orange-2', t.cor); s.setProperty('--orange-glow', hexA(t.cor, .5));
    s.setProperty('--orange-soft', hexA(t.cor, .14)); s.setProperty('--pink-a', hexA(t.cor, .35));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = t.cor;
    const tg = document.getElementById('vi-tema');
    if (tg) { tg.hidden = !t.nome; tg.textContent = t.nome; }
    efeito(t.fx);
  }

  async function conferir() {
    try {
      const r = await fetch('/api/mta/bk_portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(['cidade', {}, '']) });
      const d = (await r.json())[0] || {};
      if (!d.ok) throw 0;
      aplicar(d.tema || 'padrao');
      const txt = d.online === 1 ? '1 pessoa na cidade agora' : `${d.online} pessoas na cidade agora`;
      ['vi-online', 'vi-app-on'].forEach(k => { const e = document.getElementById(k); if (e) e.textContent = txt; });
      html.classList.add('cidade-on'); html.classList.remove('cidade-off');
    } catch (e) {
      if (!atual) aplicar('padrao');
      const e1 = document.getElementById('vi-online'); if (e1) e1.textContent = 'Closed Beta · 18+';
      html.classList.add('cidade-off');
    }
  }

  /* ---------------- efeitos (um canvas só, leve) ---------------- */
  let cv, ctx, W, H, parts = [], tipo = null, rodando = false;
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function efeito(fx) {
    tipo = fx;
    cv = cv || document.getElementById('snow');
    if (!cv || calmo) return;
    ctx = ctx || cv.getContext('2d');
    tam(); criar();
    if (fx && !rodando) { rodando = true; requestAnimationFrame(tick); }
    if (!fx) ctx.clearRect(0, 0, W, H);
  }
  function tam() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  addEventListener('resize', () => { if (cv) { tam(); criar(); } });
  const R = (a, b) => a + Math.random() * (b - a);
  const CORES = ['#ff2d87', '#ffffff', '#f4c542', '#2ec4f1', '#b14cff', '#2bd46a'];
  function nova(inicio) {
    const y = inicio ? R(0, H) : -10;
    switch (tipo) {
      case 'neve': return { x: R(0, W), y, r: R(.6, 2.6), v: R(.25, .9), d: R(0, 6), o: R(.25, .8) };
      case 'confete': return { x: R(0, W), y, w: R(4, 9), h: R(2, 5), v: R(.6, 1.6), d: R(0, 6), a: R(0, 6), c: CORES[(Math.random() * CORES.length) | 0] };
      case 'brasa': return { x: R(0, W), y: inicio ? R(0, H) : H + 10, r: R(.8, 2.2), v: R(.3, .9), d: R(0, 6), o: R(.3, .9) };
      case 'morcegos': return { x: inicio ? R(0, W) : -30, y: R(40, H * .6), s: R(.6, 1.3), v: R(.6, 1.6), d: R(0, 6) };
      case 'fogos': return { x: R(W * .1, W * .9), y: R(H * .1, H * .5), t: inicio ? R(0, 1) : 0, c: CORES[(Math.random() * 3) | 0], n: 26 };
    }
  }
  function criar() {
    const n = { neve: Math.min(110, W / 14), confete: Math.min(70, W / 22), brasa: Math.min(60, W / 26), morcegos: 7, fogos: 3 }[tipo] || 0;
    parts = Array.from({ length: Math.round(n) }, () => nova(true));
  }
  function tick() {
    if (!tipo || document.hidden) { rodando = false; return; }
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (tipo === 'neve') {
        p.y += p.v; p.d += .01; p.x += Math.sin(p.d) * .35;
        ctx.globalAlpha = p.o; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        if (p.y > H + 5) parts[i] = nova();
      } else if (tipo === 'confete') {
        p.y += p.v; p.d += .03; p.a += .05; p.x += Math.sin(p.d) * .6;
        ctx.globalAlpha = .85; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.a))); ctx.restore();
        if (p.y > H + 10) parts[i] = nova();
      } else if (tipo === 'brasa') {
        p.y -= p.v; p.d += .02; p.x += Math.sin(p.d) * .4; p.o -= .0015;
        ctx.globalAlpha = Math.max(0, p.o); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        if (p.y < -10 || p.o <= 0) parts[i] = nova();
      } else if (tipo === 'morcegos') {
        p.x += p.v; p.d += .15; const b = Math.sin(p.d) * 6 * p.s;
        ctx.globalAlpha = .7; ctx.fillStyle = '#000'; ctx.strokeStyle = '#000';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x - 9 * p.s, p.y - 4 * p.s - b, p.x - 18 * p.s, p.y + b);
        ctx.quadraticCurveTo(p.x - 9 * p.s, p.y + 1, p.x, p.y + 3 * p.s); ctx.quadraticCurveTo(p.x + 9 * p.s, p.y + 1, p.x + 18 * p.s, p.y + b);
        ctx.quadraticCurveTo(p.x + 9 * p.s, p.y - 4 * p.s - b, p.x, p.y); ctx.fill();
        if (p.x > W + 30) parts[i] = nova();
      } else if (tipo === 'fogos') {
        p.t += .008; const rr = p.t * 120;
        for (let k = 0; k < p.n; k++) {
          const a = k / p.n * Math.PI * 2;
          ctx.globalAlpha = Math.max(0, 1 - p.t) * .8; ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr + p.t * p.t * 40, 1.8, 0, 7); ctx.fill();
        }
        if (p.t >= 1) parts[i] = nova();
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && tipo && !rodando) { rodando = true; requestAnimationFrame(tick); } });

  conferir();
  setInterval(conferir, 20000);
  window.bkTema = aplicar; // para testar no console: bkTema('natal')
})();
