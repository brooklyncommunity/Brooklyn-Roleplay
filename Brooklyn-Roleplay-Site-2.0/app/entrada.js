// =========================================================
// Abertura do app: o BK entra de mansinho, para no meio, olha pro
// lado escuro, rasga a tela (o login aparece de verdade pelo rasgo),
// puxa a logo lá de dentro e arrasta pro meio. Tudo apaga, sobra só a
// logo, ela some e o login aparece.
// BKEntrada.abertura(aoFim) · BKEntrada.login(form)
// =========================================================
(function () {
  'use strict';
  const { desenhar, AZUL } = window.BKGato;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (x) => x * x * (3 - 2 * x);
  const sai = (x) => 1 - Math.pow(1 - x, 3);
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
  const DUR = 7.9;
  const DENTE = [0, .55, .2, .8, .35, .95, .5, 1, .6, .9, .4, .75, .25, .5, 0];
  const n = (v) => Math.round(v * 10) / 10;

  function quadro(t, W, H) {
    const k = Math.min(W / 390, H / 720) * 1.08, chao = H * .74;
    const meio = W * .35;
    // ---- gato
    const andando = t < 2, f = t * 8.2;
    const amp = 1 - entre(t, 1.75, 2);
    let cx = mix(-110 * k, meio, entre(t, 0, 2, (x) => x < .8 ? x * 1.09 : .872 + .128 * sai((x - .8) / .2)));
    cx += tr(t, [[4.0, 0], [4.35, 18 * k], [4.75, 18 * k], [5.1, 4 * k], [5.3, 4 * k], [5.55, -14 * k], [5.7, -14 * k], [6, -34 * k]]);
    const passo = (d) => [n(100 + (d ? 18 : -18) * (1 - amp) + Math.cos(f + d) * 22 * amp), n(223 - Math.max(0, Math.sin(f + d)) * 20 * amp)];
    const rx = (W * .74 - meio) / k + 100, ry = 232 - 135;       // centro do rasgo no espaço do gato
    const p = {
      peE: passo(0), peD: passo(Math.PI),
      corpo: tr(t, [[0, 8], [1.7, 8], [2.1, 0], [3.25, 0], [3.5, -7], [3.62, 9], [3.95, 2], [4.35, 5], [4.75, 5], [5.05, -6], [5.28, 0], [5.5, -8], [5.7, -2], [5.95, -8], [6.3, -3]]) + Math.sin(f * 2) * 1.4 * amp,
      cabeca: tr(t, [[0, 3], [1.8, 3], [2.15, -5], [2.75, -5], [3.05, 6], [4.6, 5], [5.1, 0], [6.3, 2]]),
      cabY: Math.abs(Math.sin(f)) * -4 * amp + tr(t, [[2.1, 0], [2.3, 5], [2.45, 0], [2.6, 5], [2.75, 0]]),
      rosto: tr(t, [[0, 9], [1.8, 9], [2.15, 0], [2.75, 0], [3.05, 12], [6, 12]]),
      olhoX: tr(t, [[0, 3], [.7, 3], [.85, -5], [1.25, -5], [1.4, 3], [2.1, 0], [2.75, 0], [2.95, 7], [6, 7]]),
      
      palpE: tr(t, [[0, .42], [2.1, .42], [2.3, .5], [2.75, .42], [3.1, .3], [3.55, .1], [4.4, .15], [5.1, .42]]),
      palpD: tr(t, [[0, .42], [2.1, .42], [2.3, .22], [2.75, .42], [3.1, .3], [3.55, .1], [4.4, .15], [5.1, .42]]),
      bravo: tr(t, [[0, 15], [3.6, 17], [5, 17]]),
      pupila: tr(t, [[3.0, 1], [3.2, .6], [3.6, .6], [3.9, 1.5], [5, 1]]),
      boca: tr(t, [[3.4, 0], [3.55, 1], [3.9, .5], [4.6, 0]]),
      rabo: Math.sin(t * 5) * 9,
      garra: tr(t, [[3.05, 0], [3.25, 1], [3.75, 1], [3.95, 0]]),
      maoE: andando ? [92, n(166 + Math.sin(f) * 3)] : tr(t, [[2, [92, 166]], [2.2, [88, 172]], [2.35, [98, 166]], [2.5, [88, 172]], [2.65, [98, 166]], [3.1, [58, 186]]]),
      maoD: andando ? [148, n(160 - Math.sin(f) * 3)] : tr(t, [[2, [148, 160]], [2.2, [114, 166]], [2.35, [106, 172]], [2.5, [114, 166]], [2.65, [106, 172]], [3.05, [142, 180]], [3.35, [172, 34]], [3.42, [172, 34]], [3.6, [rx - 26, 200]], [3.95, [156, 176]], [4.35, [rx - 14, ry]], [4.6, [rx - 14, ry]]]),
      cotE: andando || t < 2.8 ? -16 : -12, cotD: tr(t, [[3, 12], [3.3, 22], [3.6, 6], [5, 18]]),
    };
    // a logo sai do rasgo e vem em dois puxões até o meio; as patas ficam agarradas nela
    let L = null;
    if (t > 4.5) {
      const puxa = tr(t, [[4.7, 0], [5.1, .34], [5.3, .34], [5.55, .68], [5.7, .68], [6, 1]]);
      L = { x: mix(W * .74, W / 2, puxa), y: mix(chao - 142 * k, H / 2, puxa), tam: mix(70, 172, puxa) * k * mix(.4, 1, entre(t, 4.5, 4.85)), gira: tr(t, [[4.6, -14], [5.1, 7], [5.3, 4], [5.55, -7], [5.7, -4], [6.05, 0]]) };
      const pega = entre(t, 4.55, 4.75), solta = -p.corpo * Math.PI / 180;
      const alca = (dy) => {
        const x = (L.x - L.tam * .30 - cx) / k, y = (L.y + dy * L.tam - chao) / k + 4;
        return [n(100 + x * Math.cos(solta) - y * Math.sin(solta)), n(232 + x * Math.sin(solta) + y * Math.cos(solta))];
      };
      const a = alca(.08), b = alca(.24);
      p.maoD = p.maoD.map((v, i) => mix(v, a[i], pega));
      p.maoE = p.maoE.map((v, i) => mix(v, b[i], entre(t, 4.8, 5.1)));
    }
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
    const luz = tr(t, [[0, .055], [2.7, .055], [3.2, .025]]);
    const treme = t > 3.46 && t < 3.85 ? Math.sin(t * 90) * 5 * (1 - (t - 3.46) / .39) * k : 0;

    // ---- logo: desenhada por cima de tudo; o breu entra entre ela e o gato
    let logo = '';
    const breu = entre(t, 5.95, 6.45);
    if (breu > 0) logo += `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#000" opacity="${breu.toFixed(3)}"/>`;
    if (L) {
      const vis = entre(t, 4.5, 4.7) * (1 - entre(t, 7.1, 7.75));
      if (vis > 0) logo += `<image href="assets/logo.png" x="${n(-L.tam / 2)}" y="${n(-L.tam / 2)}" width="${n(L.tam)}" height="${n(L.tam)}" opacity="${vis.toFixed(3)}" transform="translate(${n(L.x)} ${n(L.y)}) rotate(${n(L.gira)})"/>`;
    }
    // faíscas do rasgo
    let fais = '';
    const ft = lim((t - 3.46) / .55);
    if (ft > 0 && ft < 1) for (let i = 0; i < 12; i++) {
      const a = i * 2.4, r = (30 + (i * 37) % 90) * k * sai(ft);
      fais += `<circle cx="${n(RX + Math.cos(a) * r)}" cy="${n(RY + Math.sin(a) * r + 60 * k * ft * ft)}" r="${n((1.500 + i % 3) * k * (1 - ft))}" fill="#dff5ff"/>`;
    }
    const brilhoL = larg > .004 ? `<path d="${linhas}" fill="${AZUL}" opacity=".05"/><path d="${linhas}" fill="none" stroke="${AZUL}" stroke-width="${n(11 * k)}" opacity=".1" stroke-linejoin="round"/><path d="${linhas}" fill="none" stroke="${AZUL}" stroke-width="${n(2.600 * k)}" stroke-linejoin="round"/>` : '';
    return `<defs><radialGradient id="cPalco" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(chao - 90 * k)}" r="${n(300 * k)}"><stop offset="0" stop-color="${AZUL}" stop-opacity="${luz.toFixed(3)}"/><stop offset="1" stop-color="${AZUL}" stop-opacity="0"/></radialGradient></defs>`
      + `<g transform="translate(${n(treme)} ${n(-treme * .6)})"><path d="${fundo}" fill="#05070a" fill-rule="evenodd" stroke="#05070a" stroke-width="0"/><path d="${fundo}" fill="url(#cPalco)" fill-rule="evenodd"/>${brilhoL}`
      + `<ellipse cx="${n(cx)}" cy="${n(chao + 3 * k)}" rx="${n(74 * k)}" ry="${n(9 * k)}" fill="${AZUL}" opacity=".09"/>`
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
      setTimeout(() => sp.remove(), 750); aoFim();
    };
    medir(); addEventListener('resize', medir); sp.classList.add('cena'); sp.onclick = acabar;
    if (calmo) { pintar(6.8); setTimeout(acabar, 1200); return; }
    pintar(0);
    const passo = (agora) => {
      if (fim || parado) return;
      if (ini === null) ini = agora;
      const t = (agora - ini) / 1000;
      if (t >= DUR) return acabar();
      if (t > 5.9) sp.classList.add('breu');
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
