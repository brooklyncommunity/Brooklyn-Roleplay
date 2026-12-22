// =========================================================
// Abertura do app: o BK entra de mansinho, para no meio, olha pro
// lado escuro, rasga a tela (o login aparece de verdade pelo rasgo),
// puxa a logo do Brooklyn lá de dentro e o rasgo fecha.
// BKEntrada.abertura(aoFim) · BKEntrada.login(form)
// =========================================================
(function () {
  'use strict';
  const { desenhar, AZUL } = window.BKGato;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (x) => x * x * (3 - 2 * x);
  const sai = (x) => 1 - Math.pow(1 - x, 3);
  const mola = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const entre = (t, a, b, f = suave) => f(lim((t - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  // trilha de quadros-chave: [[tempo, valor], ...]
  const tr = (t, q, f = suave) => {
    if (t <= q[0][0]) return q[0][1];
    for (let i = 1; i < q.length; i++) if (t < q[i][0]) {
      const k = f((t - q[i - 1][0]) / (q[i][0] - q[i - 1][0])), a = q[i - 1][1], b = q[i][1];
      return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], k)) : mix(a, b, k);
    }
    return q[q.length - 1][1];
  };
  const DUR = 7.2;
  const DENTE = [0, .55, .2, .8, .35, .95, .5, 1, .6, .9, .4, .75, .25, .5, 0];
  const n = (v) => Math.round(v * 10) / 10;

  function quadro(t, W, H) {
    const k = Math.min(W / 390, H / 720) * 1.08, chao = H * .74;
    const meio = W * .35;
    // ---- gato
    const andando = t < 2, f = t * 8.2;
    const amp = 1 - entre(t, 1.75, 2);
    let cx = mix(-110 * k, meio, entre(t, 0, 2, (x) => x < .8 ? x * 1.09 : .872 + .128 * sai((x - .8) / .2)));
    cx += tr(t, [[4.0, 0], [4.35, 18 * k], [4.75, 18 * k], [5.15, 0]]);
    const passo = (d) => [n(100 + (d ? 18 : -18) * (1 - amp) + Math.cos(f + d) * 22 * amp), n(223 - Math.max(0, Math.sin(f + d)) * 20 * amp)];
    const rx = (W * .74 - meio) / k + 100, ry = 232 - 135;       // centro do rasgo no espaço do gato
    const p = {
      peE: passo(0), peD: passo(Math.PI),
      corpo: tr(t, [[0, 8], [1.7, 8], [2.1, 0], [3.25, 0], [3.5, -7], [3.62, 9], [3.95, 2], [4.35, 5], [4.75, 5], [5.05, -5], [5.4, 0]]) + Math.sin(f * 2) * 1.4 * amp,
      cabeca: tr(t, [[0, 3], [1.8, 3], [2.15, -5], [2.75, -5], [3.05, 6], [4.6, 5], [5.1, -3], [5.7, 0], [6.1, 6]]),
      cabY: Math.abs(Math.sin(f)) * -4 * amp + tr(t, [[2.1, 0], [2.3, 5], [2.45, 0], [2.6, 5], [2.75, 0]]),
      rosto: tr(t, [[0, 9], [1.8, 9], [2.15, 0], [2.75, 0], [3.05, 12], [4.75, 12], [5.1, 0]]),
      olhoX: tr(t, [[0, 3], [.7, 3], [.85, -5], [1.25, -5], [1.4, 3], [2.1, 0], [2.75, 0], [2.95, 7], [4.75, 7], [5.1, 0]]),
      olhoY: tr(t, [[4.95, 0], [5.25, -5], [5.8, -5], [6, 0]]),
      palpE: tr(t, [[0, .42], [2.1, .42], [2.3, .5], [2.75, .42], [3.1, .3], [3.55, .1], [4.4, .15], [5.2, .05], [5.9, .3], [6.1, 1.05], [6.4, 1.05], [6.55, .32]]),
      palpD: tr(t, [[0, .42], [2.1, .42], [2.3, .22], [2.75, .42], [3.1, .3], [3.55, .1], [4.4, .15], [5.2, .05], [5.9, .3]]),
      bravo: tr(t, [[0, 15], [3.6, 17], [4.9, 12], [5.2, 3], [6, 12]]),
      pupila: tr(t, [[3.0, 1], [3.2, .6], [3.6, .6], [3.9, 1.5], [5.4, 1.5], [6, 1]]),
      boca: tr(t, [[3.4, 0], [3.55, 1], [3.9, .5], [4.6, 0], [4.95, 1], [5.8, 1], [6.05, 0]]),
      rabo: Math.sin(t * 5) * 9,
      garra: tr(t, [[3.05, 0], [3.25, 1], [3.75, 1], [3.95, 0]]),
      maoE: andando ? [92, n(166 + Math.sin(f) * 3)] : tr(t, [[2, [92, 166]], [2.2, [88, 172]], [2.35, [98, 166]], [2.5, [88, 172]], [2.65, [98, 166]], [3.1, [58, 186]], [4.85, [58, 186]], [5.15, [36, 92]], [5.75, [36, 92]], [6.1, [58, 186]]]),
      maoD: andando ? [148, n(160 - Math.sin(f) * 3)] : tr(t, [[2, [148, 160]], [2.2, [114, 166]], [2.35, [106, 172]], [2.5, [114, 166]], [2.65, [106, 172]], [3.05, [142, 180]], [3.35, [172, 34]], [3.42, [172, 34]], [3.6, [rx - 26, 200]], [3.95, [156, 176]], [4.35, [rx - 14, ry]], [4.6, [rx - 14, ry]], [5.0, [158, 56]], [5.75, [160, 56]], [6.1, [140, 186]]]),
      cotE: andando || t < 2.8 ? -16 : -12, cotD: tr(t, [[3, 12], [3.3, 22], [3.6, 6], [5, 18]]),
    };
    // piscada rápida andando
    if (t > 1.05 && t < 1.17) p.palpE = p.palpD = 1.05;

    // ---- rasgo (3 garras): traço, abre, fecha
    const RX = W * .74, RY = chao - 142 * k;
    const traco = entre(t, 3.42, 3.6, sai), larg = tr(t, [[3.44, 0], [3.6, .3], [3.75, .22], [4.1, 1], [4.75, 1], [5.05, 0]], suave);
    let furos = '', linhas = '';
    if (traco > 0 && larg > .004) for (let g = -1; g <= 1; g++) {
      const comp = (g ? 145 : 185) * k, aberto = larg * (g ? 27 : 40) * k;
      const ox = RX + g * 48 * k, oy = RY + g * 10 * k, esq = [], dir = [];
      const N = DENTE.length - 1;
      for (let i = 0; i <= N; i++) {
        const u = i / N * traco, v = u * 2 - 1, env = Math.pow(Math.max(0, Math.sin(Math.PI * (i / N))), .7);
        const x = ox - v * comp * .30, y = oy + v * comp;
        const e = aberto * env * (.62 + .38 * DENTE[i]), d = aberto * env * (.62 + .38 * DENTE[N - ((i * 5) % (N + 1))]);
        esq.push(n(x - e) + ' ' + n(y - e * .3)); dir.unshift(n(x + d) + ' ' + n(y + d * .3));
      }
      const c = 'M' + esq.join('L') + 'L' + dir.join('L') + 'Z';
      furos += c; linhas += c;
    }
    const fundo = `M-20-20H${W + 20}V${H + 20}H-20Z${furos}`;
    const luz = tr(t, [[0, .16], [2.7, .2], [3.2, .08], [4.6, .1], [5.2, .42], [6, .3]]);
    const treme = t > 3.46 && t < 3.85 ? Math.sin(t * 90) * 5 * (1 - (t - 3.46) / .39) * k : 0;

    // ---- logo: sai do rasgo na mão dele e sobe
    let logo = '';
    if (t > 4.5) {
      const maoX = cx + (p.maoD[0] - 100) * k, maoY = chao + (p.maoD[1] - 236) * k;
      const s = entre(t, 5.15, 5.6, mola), some = entre(t, 4.5, 4.72);
      const alvoY = Math.max(H * .17, 96 * k), lx = mix(maoX, W / 2, entre(t, 5.15, 5.55)), ly = mix(maoY - 26 * k, alvoY, entre(t, 5.15, 5.55, sai));
      const tam = mix(74 * k * some, 168 * k, s), gira = mix(-16, 0, entre(t, 4.6, 5.5)) + (t > 5.15 ? 360 * entre(t, 5.15, 5.6) : 0);
      const onda = lim((t - 5.55) / .7), txt = entre(t, 5.6, 5.95, sai);
      if (onda > 0 && onda < 1) logo += `<circle cx="${n(lx)}" cy="${n(ly)}" r="${n(60 * k + 190 * k * sai(onda))}" fill="none" stroke="${AZUL}" stroke-width="${n(5 * (1 - onda) * k)}" opacity="${n((1 - onda) * 10) / 10}"/>`;
      logo += `<circle cx="${n(lx)}" cy="${n(ly)}" r="${n(tam * .85)}" fill="url(#cLuz)" opacity="${n(some * 10) / 10}"/>`;
      logo += `<image href="assets/logo.png" x="${n(-tam / 2)}" y="${n(-tam / 2)}" width="${n(tam)}" height="${n(tam)}" transform="translate(${n(lx)} ${n(ly)}) rotate(${n(gira)})"/>`;
      if (txt > 0) logo += `<g opacity="${txt.toFixed(2)}" text-anchor="middle" transform="translate(${W / 2} ${n(alvoY + (108 + 16 * (1 - txt)) * k)})"><text font-family="Anton, sans-serif" font-size="${n(46 * k)}" letter-spacing="${n(3 * k)}" fill="#fff">BROOKLYN</text><text y="${n(22 * k)}" font-family="Inter, sans-serif" font-weight="800" font-size="${n(12 * k)}" letter-spacing="${n(6.500 * k)}" fill="${AZUL}">ROLEPLAY</text></g>`;
    }
    // faíscas do rasgo
    let fais = '';
    const ft = lim((t - 3.46) / .55);
    if (ft > 0 && ft < 1) for (let i = 0; i < 12; i++) {
      const a = i * 2.4, r = (30 + (i * 37) % 90) * k * sai(ft);
      fais += `<circle cx="${n(RX + Math.cos(a) * r)}" cy="${n(RY + Math.sin(a) * r + 60 * k * ft * ft)}" r="${n((1.500 + i % 3) * k * (1 - ft))}" fill="#dff5ff"/>`;
    }
    const brilhoL = larg > .004 ? `<path d="${linhas}" fill="${AZUL}" opacity=".1"/><path d="${linhas}" fill="none" stroke="${AZUL}" stroke-width="${n(11 * k)}" opacity=".22" stroke-linejoin="round"/><path d="${linhas}" fill="none" stroke="${AZUL}" stroke-width="${n(2.600 * k)}" stroke-linejoin="round"/>` : '';
    return `<defs><radialGradient id="cLuz"><stop offset="0" stop-color="${AZUL}" stop-opacity=".55"/><stop offset="1" stop-color="${AZUL}" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="cPalco" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(chao - 90 * k)}" r="${n(300 * k)}"><stop offset="0" stop-color="${AZUL}" stop-opacity="${luz.toFixed(3)}"/><stop offset="1" stop-color="${AZUL}" stop-opacity="0"/></radialGradient></defs>`
      + `<g transform="translate(${n(treme)} ${n(-treme * .6)})"><path d="${fundo}" fill="#05070a" fill-rule="evenodd" stroke="#05070a" stroke-width="0"/><path d="${fundo}" fill="url(#cPalco)" fill-rule="evenodd"/>${brilhoL}`
      + `<ellipse cx="${n(cx)}" cy="${n(chao + 3 * k)}" rx="${n(74 * k)}" ry="${n(9 * k)}" fill="${AZUL}" opacity=".22"/>`
      + `<g transform="translate(${n(cx - 100 * k)} ${n(chao - 236 * k)}) scale(${k.toFixed(3)})">${desenhar(p, { id: 'cg' })}</g>${fais}${logo}</g>`;
  }

  function abertura(aoFim) {
    const sp = document.getElementById('splash'), cena = document.getElementById('cena');
    if (!sp) return aoFim();
    let W, H, ini = null, fim = false, parado = false;
    const medir = () => { W = innerWidth; H = innerHeight; cena.setAttribute('viewBox', `0 0 ${W} ${H}`); };
    const pintar = (t) => { cena.innerHTML = quadro(t, W, H); };
    const acabar = () => {
      if (fim) return; fim = true;
      sp.classList.add('fim'); removeEventListener('resize', medir);
      setTimeout(() => sp.remove(), 500); aoFim();
    };
    medir(); addEventListener('resize', medir); sp.classList.add('cena'); sp.onclick = acabar;
    if (calmo) { pintar(6.6); setTimeout(acabar, 1200); return; }
    pintar(0);
    const passo = (agora) => {
      if (fim || parado) return;
      if (ini === null) ini = agora;
      const t = (agora - ini) / 1000;
      if (t >= DUR) return acabar();
      pintar(t); requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    window.__cena = { ir: (t) => { parado = true; pintar(t); }, acabar };
  }

  // ---------------- o gato espiando no login
  function login() {
    const svg = document.querySelector('#lgGato svg'), conta = document.getElementById('lConta'), senha = document.getElementById('lSenha'), ver = document.getElementById('lVer');
    const BORDA = 137;                     // altura da beirada do campo no espaço do gato
    const BASE = { maoE: [50, BORDA], maoD: [150, BORDA], cotE: -12, cotD: 12, cabY: -4, palpE: .3, palpD: .3, bravo: 11, olhoX: 0, olhoY: 0, boca: 0, cabeca: 0, feliz: 0, rabo: 0, pupila: 1, cabX: 0 };
    let atual = { ...BASE, cabY: 90, maoE: [50, 210], maoD: [150, 210] }, alvo = { ...BASE }, vivo = false, humor = '', humorAte = 0, pisca = 0;
    const chega = (a, b, k) => Array.isArray(b) ? b.map((v, i) => chega(a[i], v, k)) : (Math.abs(b - a) < .02 ? b : a + (b - a) * k);
    function decidir() {
      const a = { ...BASE }, foco = document.activeElement;
      if (foco === conta) { a.olhoX = lim(-6 + conta.value.length * .8, -6, 7); a.olhoY = 6; a.cabeca = a.olhoX * .6; a.palpE = a.palpD = .16; a.bravo = 5; a.pupila = 1.500; }
      else if (foco === senha) {
        a.maoE = [73, 85]; a.maoD = [127, 85]; a.cotE = -26; a.cotD = 26; a.cabY = -3;
        if (senha.type === 'text') { a.maoD = [146, 124]; a.palpD = .3; a.olhoY = 6; a.cabeca = 5; }   // espiando por entre as patas
      }
      if (humor === 'feliz') { a.feliz = 1; a.boca = 1; a.cabY = -10; a.maoE = [36, 84]; a.maoD = [164, 84]; }
      if (humor === 'erro') { a.palpE = a.palpD = .12; a.bravo = -9; a.maoE = [50, BORDA]; a.maoD = [150, BORDA]; }
      alvo = a;
    }
    function laco(agora) {
      if (!vivo) return;
      if (humor && agora > humorAte) { humor = ''; }
      decidir();
      if (humor === 'erro') alvo.cabX = Math.sin(agora / 45) * 7;
      if (agora > pisca + 130) pisca = agora + 2200 + Math.random() * 3000;
      for (const c in alvo) atual[c] = c === 'feliz' ? alvo[c] : chega(atual[c], alvo[c], calmo ? 1 : .2);
      const p = { ...atual, cabY: atual.cabY + (calmo ? 0 : Math.sin(agora / 700) * 1.500) };
      if (agora > pisca) p.palpE = p.palpD = 1.05;
      svg.innerHTML = desenhar(p, { id: 'lg', busto: BORDA });
      requestAnimationFrame(laco);
    }
    ver.addEventListener('click', () => { const on = senha.type === 'password'; senha.type = on ? 'text' : 'password'; ver.setAttribute('aria-pressed', on); ver.setAttribute('aria-label', on ? 'Esconder senha' : 'Mostrar senha'); senha.focus(); });
    return {
      ligar() { if (!vivo) { vivo = true; requestAnimationFrame(laco); } },
      desligar() { vivo = false; },
      humor(h, ms = 1400) { humor = h; humorAte = performance.now() + ms; },
    };
  }
  window.BKEntrada = { abertura, login };
})();
