// =========================================================
// BROOKLYN RP — app Android (base v0.1)
// Mesma cara do site. Fala com a cidade pelo portal do site.
// =========================================================
(() => {
  'use strict';
  const SITE = 'https://www.brooklynroleplay.com.br';
  const API = SITE + '/api/mta/bk_portal';
  const IP = '191.96.78.19:22077';
  const MOBILESA = 'com.mobilesa.game';
  const DISCORD = 'https://discord.gg/KSP7CSW2YY';

  const P = (window.Capacitor && window.Capacitor.Plugins) || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TEMAS = {
    padrao: { nome: '', cor: '#ff2d87', fx: null },
    natal: { nome: 'Natal na cidade', cor: '#ff3b4e', fx: 'neve' },
    anonovo: { nome: 'Ano Novo', cor: '#f4c542', fx: 'neve' },
    carnaval: { nome: 'Carnaval', cor: '#b14cff', fx: 'confete' },
    pascoa: { nome: 'Páscoa', cor: '#ff9cc6', fx: 'confete' },
    junina: { nome: 'Festa Junina', cor: '#ff9f1c', fx: 'confete' },
    halloween: { nome: 'Halloween', cor: '#ff6a00', fx: null },
    criancas: { nome: 'Dia das Crianças', cor: '#2ec4f1', fx: 'confete' },
  };

  // ---------------- utilidades
  let avisoT;
  const aviso = (t, ms = 3000) => { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => (a.hidden = true), ms); };
  const vibrar = () => { try { P.Haptics && P.Haptics.impact({ style: 'LIGHT' }); } catch (e) {} };
  const guardar = async (k, v) => { try { if (P.Preferences) await P.Preferences.set({ key: k, value: v ?? '' }); else localStorage.setItem(k, v ?? ''); } catch (e) {} };
  const ler = async (k) => { try { if (P.Preferences) return (await P.Preferences.get({ key: k })).value || ''; return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  async function copiar(t) {
    try { if (P.Clipboard) await P.Clipboard.write({ string: t }); else await navigator.clipboard.writeText(t); return true; } catch (e) { return false; }
  }
  async function abrirLink(url) {
    try { if (P.Browser) return await P.Browser.open({ url, toolbarColor: '#000000' }); } catch (e) {}
    window.open(url, '_blank');
  }

  let token = '';
  async function portal(acao, dados = {}) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([acao, dados, token || '']) });
    const j = await r.json();
    return (j && j[0]) || {};
  }
  async function imagens(caminhos) {
    if (!caminhos.length) return {};
    try {
      const r = await portal('imagens', { caminhos: caminhos.slice(0, 8) });
      const out = {};
      for (const [k, v] of Object.entries(r.imagens || {})) out[k] = Array.isArray(v) ? v.join('') : v;
      return out;
    } catch (e) { return {}; }
  }

  // ---------------- navegação
  function ir(qual) {
    $$('.tela').forEach((t) => t.classList.toggle('ativa', t.id === 't-' + qual));
    $$('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.ir === qual));
    const t = $('#t-' + qual); if (t) t.scrollTop = 0;
    vibrar();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]'); if (b) return ir(b.dataset.ir);
    const l = e.target.closest('[data-link]');
    if (l) abrirLink({ discord: DISCORD, regras: SITE + '/regras', forum: SITE + '/forum', site: SITE, feed: SITE + '/feed' }[l.dataset.link]);
  });
  if (P.App) P.App.addListener('backButton', () => { if (!$('#t-inicio').classList.contains('ativa')) ir('inicio'); else P.App.exitApp(); });

  // ---------------- jogar (abre o MobileSA com o IP copiado)
  async function jogar() {
    vibrar();
    await copiar(IP);
    try {
      if (P.AppLauncher) {
        const { value } = await P.AppLauncher.canOpenUrl({ url: MOBILESA });
        if (value) { aviso('IP copiado! Abrindo o MobileSA…'); await P.AppLauncher.openUrl({ url: MOBILESA }); return; }
      }
    } catch (e) {}
    aviso('Você ainda não tem o MobileSA. Vou abrir a Play Store.', 3500);
    setTimeout(baixarMSA, 900);
  }
  async function baixarMSA() {
    try { if (P.AppLauncher) { await P.AppLauncher.openUrl({ url: 'market://details?id=' + MOBILESA }); return; } } catch (e) {}
    abrirLink('https://play.google.com/store/apps/details?id=' + MOBILESA);
  }
  $('#jogar').onclick = jogar;
  $('#baixarMSA').onclick = baixarMSA;
  const copiarIP = async () => { vibrar(); aviso((await copiar(IP)) ? 'IP copiado! Cole no MobileSA.' : IP); };
  $('#ip').onclick = copiarIP;
  $('#copiarIP').onclick = copiarIP;

  // ---------------- cidade (online + tema)
  let temaAtual = null;
  function tema(id) {
    if (temaAtual === id) return; temaAtual = id;
    const t = TEMAS[id] || TEMAS.padrao;
    const n = parseInt(t.cor.slice(1), 16);
    document.documentElement.style.setProperty('--pink', t.cor);
    document.documentElement.style.setProperty('--pink-a', `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},.35)`);
    $('#tema').hidden = !t.nome; $('#tema').textContent = t.nome;
    efeito(t.fx);
  }
  async function cidade() {
    try {
      const c = await portal('cidade');
      if (!c.ok) throw 0;
      document.body.classList.add('on');
      $('#online').textContent = c.online === 1 ? '1 pessoa na cidade agora' : `${c.online} pessoas na cidade agora`;
      tema(c.tema || 'padrao');
    } catch (e) {
      document.body.classList.remove('on');
      $('#online').textContent = 'Closed Beta · 18+';
      if (!temaAtual) tema('padrao');
    }
  }

  // ---------------- novidades (Feed do BK Studio)
  const PADRAO = [
    { titulo: 'A cidade ganhou um novo jeito de se achar.', subtitulo: 'Você vai entender quando abrir o mapa.', destaque: 'Em breve', foto: 'assets/neon.webp' },
    { titulo: 'Tem vaga. Muita vaga.', subtitulo: 'Sete empresas contratando. Qual vai ser o seu corre?', destaque: 'Contratando', foto: 'assets/agencia-empregos.webp' },
    { titulo: 'Debaixo do capô tem mais do que você imagina.', subtitulo: 'Os mecânicos da cidade já sabem. Você ainda não.', destaque: 'Segredo', foto: 'assets/tunagem.webp' },
  ];
  const quando = (t) => { const d = typeof t === 'number' ? new Date(t * 1000) : new Date(String(t || '').replace(' ', 'T')); return isNaN(d) || !t ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }); };
  async function feed() {
    let posts = PADRAO;
    try {
      const r = await portal('feed', { limite: 12 });
      const l = r.lista || [];
      if (l.length) {
        const fotos = await imagens(l.filter((p) => p.img).map((p) => p.img));
        posts = l.map((p) => ({ ...p, foto: fotos[p.img] || '' }));
      }
    } catch (e) {}
    $('#carrossel').innerHTML = posts.slice(0, 5).map((p) => `<button class="card" data-ir="novidades" style="background-image:url('${esc(p.foto)}')"><div>${p.destaque ? `<em class="selo">${esc(p.destaque)}</em>` : ''}<h3>${esc(p.titulo)}</h3>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}</div></button>`).join('');
    $('#feed').innerHTML = posts.map((p) => `<article class="post"><div class="post__img" style="background-image:url('${esc(p.foto)}')"><div>${p.destaque ? `<em class="selo">${esc(p.destaque)}</em>` : ''}<h3>${esc(p.titulo)}</h3>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}</div></div>${p.texto ? `<div class="post__txt">${esc(p.texto)}</div>` : ''}${p.autor || p.criado ? `<div class="post__pe">${esc(p.autor || 'Equipe Brooklyn')}${p.criado ? ' · ' + esc(quando(p.criado)) : ''}</div>` : ''}</article>`).join('') || '<p class="vazio">Nada por aqui ainda.</p>';
  }

  // ---------------- conta
  async function mostrarPerfil() {
    $('#login').hidden = true; $('#perfil').hidden = false;
    let r;
    try { r = await portal('eu'); } catch (e) { r = {}; }
    if (!r.ok) {
      if (r.sair) { token = ''; await guardar('token', ''); }
      $('#login').hidden = false; $('#perfil').hidden = true; $('#chipNome').textContent = 'Entrar';
      return;
    }
    const p = r.perfil;
    $('#chipNome').textContent = (p.nome || p.conta).split(' ')[0];
    $('#contaSub').textContent = 'Conta ' + p.conta + (p.online ? ' · na cidade agora' : '');
    $('#pNome').textContent = p.nome || p.conta;
    $('#pCargo').textContent = p.cargo || 'Morador';
    $('#pPV').textContent = p.pv ?? 0;
    $('#pChars').textContent = (p.personagens || []).length;
    $('#pTop').textContent = p.topicos ?? 0;
    const chars = p.personagens || [];
    const fotos = await imagens(chars.filter((c) => c.foto).map((c) => c.foto));
    const ini = (n) => esc(String(n || '?').trim().charAt(0).toUpperCase());
    const av = $('#pAvatar'); const f0 = chars[0] && fotos[chars[0].foto];
    av.style.backgroundImage = f0 ? `url('${f0}')` : ''; av.textContent = f0 ? '' : ini(p.nome);
    $('#pLista').innerHTML = chars.map((c) => { const f = fotos[c.foto]; return `<div class="char"><div class="avatar" style="${f ? `background-image:url('${esc(f)}')` : ''}">${f ? '' : ini(c.nome)}</div><div><b>${esc(c.nome)}</b><small>${c.idJogo ? 'ID ' + esc(c.idJogo) : ''}${c.dinheiro != null ? ' · $' + Number(c.dinheiro).toLocaleString('pt-BR') : ''}</small></div></div>`; }).join('') || '<p class="vazio">Nenhum personagem ainda.</p>';
  }
  $('#login').onsubmit = async (e) => {
    e.preventDefault();
    const conta = $('#lConta').value.trim(), senha = $('#lSenha').value;
    $('#lErro').hidden = true;
    if (!conta || !senha) { $('#lErro').textContent = 'Preencha a conta e a senha.'; $('#lErro').hidden = false; return; }
    let r;
    try { r = await portal('entrar', { conta, senha }); } catch (e2) { r = { erro: 'Sem conexão com a cidade agora.' }; }
    if (!r.ok) { $('#lErro').textContent = r.erro || 'Não deu certo.'; $('#lErro').hidden = false; return; }
    token = r.token; await guardar('token', token);
    $('#lSenha').value = '';
    vibrar(); aviso('Bem-vindo de volta, ' + (r.nome || r.conta) + '!');
    mostrarPerfil();
  };
  $('#sair').onclick = async () => {
    try { await portal('sair'); } catch (e) {}
    token = ''; await guardar('token', '');
    $('#perfil').hidden = true; $('#login').hidden = false; $('#chipNome').textContent = 'Entrar';
    $('#contaSub').textContent = 'Entre com a mesma conta e senha do jogo.';
  };

  // ---------------- efeitos do tema
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H, parts = [], tipo = null, rodando = false;
  const R = (a, b) => a + Math.random() * (b - a);
  const CORES = ['#ff2d87', '#fff', '#f4c542', '#2ec4f1', '#b14cff', '#2bd46a'];
  function tam() { const d = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  const nova = (ini) => tipo === 'neve'
    ? { x: R(0, W), y: ini ? R(0, H) : -6, r: R(.6, 2), v: R(.3, .8), d: R(0, 6), o: R(.3, .8) }
    : { x: R(0, W), y: ini ? R(0, H) : -6, w: R(3, 6), h: R(2, 3), v: R(.6, 1.3), d: R(0, 6), a: R(0, 6), c: CORES[(Math.random() * 6) | 0] };
  function efeito(fx) {
    tipo = fx; tam();
    parts = fx ? Array.from({ length: fx === 'neve' ? 50 : 30 }, () => nova(true)) : [];
    if (!fx) ctx.clearRect(0, 0, W, H);
    if (fx && !rodando) { rodando = true; requestAnimationFrame(tick); }
  }
  function tick() {
    if (!tipo) { rodando = false; return; }
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      if (tipo === 'neve') { p.y += p.v; p.d += .01; p.x += Math.sin(p.d) * .3; ctx.globalAlpha = p.o; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else { p.y += p.v; p.d += .03; p.a += .05; p.x += Math.sin(p.d) * .5; ctx.globalAlpha = .85; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      if (p.y > H + 6) parts[i] = nova();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  addEventListener('resize', () => efeito(tipo));

  // ---------------- começo
  (async () => {
    try { P.StatusBar && P.StatusBar.setBackgroundColor({ color: '#000000' }); } catch (e) {}
    token = await ler('token');
    cidade(); feed();
    if (token) mostrarPerfil();
    setInterval(cidade, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { cidade(); feed(); } });
  })();
})();
