// =========================================================
// BROOKLYN RP — app Android (v0.4: gato BK, abertura, entrada/visitante, estilo rede social)
// Mesma cara do site. Fala com a cidade pelo portal do site.
// =========================================================
(() => {
  'use strict';
  const SITE = 'https://www.brooklynroleplay.com.br';
  const API = SITE + '/api/mta/bk_portal';
  const IP = '191.96.78.19:22077';
  const DISCORD = 'https://discord.gg/KSP7CSW2YY';

  const P = (window.Capacitor && window.Capacitor.Plugins) || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // A cor do app é sempre a original (azul bebê). O tema do BK Studio muda só os detalhes:
  // selo com ícone e efeitos (neve, confete).
  const TEMAS = {
    padrao: { nome: '', ic: '', fx: null },
    natal: { nome: 'Natal na cidade', ic: '❄', fx: 'neve' },
    anonovo: { nome: 'Ano Novo', ic: '✦', fx: 'neve' },
    carnaval: { nome: 'Carnaval', ic: '✺', fx: 'confete' },
    pascoa: { nome: 'Páscoa', ic: '✿', fx: 'confete' },
    junina: { nome: 'Festa Junina', ic: '♨', fx: 'confete' },
    halloween: { nome: 'Halloween', ic: '☾', fx: null },
    criancas: { nome: 'Dia das Crianças', ic: '★', fx: 'confete' },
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
    if (qual === 'novidades') qual = 'inicio';
    $$('.tela').forEach((t) => t.classList.toggle('ativa', t.id === 't-' + qual));
    $$('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.ir === qual));
    const t = $('#t-' + qual); if (t) t.scrollTop = 0;
    vibrar();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]'); if (b) return ir(b.dataset.ir);
    const l = e.target.closest('[data-link]');
    if (l) abrirLink({ discord: DISCORD, regras: SITE + '/regras', forum: SITE + '/forum', site: SITE, feed: SITE + '/feed', loja: SITE + '/loja' }[l.dataset.link]);
  });
  if (P.App) P.App.addListener('backButton', () => { if (!$('#entrada').hidden && !$('#fecharEntrada').hidden) fecharEntrada(); else if (!$('#t-inicio').classList.contains('ativa')) ir('inicio'); else P.App.exitApp(); });

  const copiarIP = async () => { vibrar(); aviso((await copiar(IP)) ? 'IP copiado! Cole no MTA, no PC.' : IP); };
  $('#ip').onclick = copiarIP;
  $('#copiarIP').onclick = copiarIP;

  // ---------------- cidade (online + tema)
  let temaAtual = null;
  function tema(id) {
    if (temaAtual === id) return; temaAtual = id;
    const t = TEMAS[id] || TEMAS.padrao;
    $('#tema').hidden = !t.nome; $('#tema').textContent = t.ic ? t.ic + '  ' + t.nome : t.nome;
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
      $('#online').textContent = 'Servidor do Brooklyn';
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
    const likes = JSON.parse((await ler('likes')) || '{}');
    const coracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>';
    $('#feed').innerHTML = posts.map((p, i) => {
      const id = String(p.id || p.titulo).slice(0, 60), on = !!likes[id];
      return `<article class="post" data-id="${esc(id)}"><div class="post__topo"><i class="av"><img src="assets/logo.png" alt="" /></i><div><b>${esc(p.autor || 'Brooklyn RP')}</b><small>${p.criado ? esc(quando(p.criado)) : 'Equipe Brooklyn'}</small></div>${p.destaque ? `<em class="selo">${esc(p.destaque)}</em>` : ''}</div>${p.foto ? `<div class="post__img" style="background-image:url('${esc(p.foto)}')"></div>` : ''}<div class="post__corpo"><h3>${esc(p.titulo)}</h3>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}${p.texto ? `<p>${esc(p.texto)}</p>` : ''}</div><div class="acoes"><button data-curtir class="${on ? 'curtiu' : ''}">${coracao}<span>${on ? 'Curtiu' : 'Curtir'}</span></button><button data-comentar><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg><span>Comentar</span></button><button data-compartilhar><svg viewBox="0 0 24 24"><path d="M12 4v11M8 8l4-4 4 4M5 14v6h14v-6"/></svg><span>Enviar</span></button></div></article>`;
    }).join('') || '<p class="vazio">Nada por aqui ainda.</p>';
  }
  document.addEventListener('click', async (e) => {
    const post = e.target.closest('.post'); if (!post) return;
    if (e.target.closest('[data-curtir]')) {
      const likes = JSON.parse((await ler('likes')) || '{}'); const id = post.dataset.id;
      likes[id] = !likes[id]; if (!likes[id]) delete likes[id];
      await guardar('likes', JSON.stringify(likes)); vibrar();
      const b = post.querySelector('[data-curtir]'); b.classList.toggle('curtiu', !!likes[id]); b.querySelector('span').textContent = likes[id] ? 'Curtiu' : 'Curtir';
    } else if (e.target.closest('[data-comentar]')) {
      aviso(token ? 'Comentários chegam em breve!' : 'Comentários só pra quem tem conta (em breve).');
    } else if (e.target.closest('[data-compartilhar]')) {
      vibrar(); aviso((await copiar(SITE + '/feed')) ? 'Link copiado!' : SITE + '/feed');
    }
  });

  // ---------------- conta
  async function mostrarPerfil() {
    $('#visitante').hidden = true; $('#perfil').hidden = false;
    let r;
    try { r = await portal('eu'); } catch (e) { r = {}; }
    if (!r.ok) {
      if (r.sair) { token = ''; await guardar('token', ''); }
      $('#visitante').hidden = false; $('#perfil').hidden = true; $('#chipNome').textContent = 'Visitante';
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
  const gatoLogin = window.BKEntrada.login();
  const erroLogin = (t) => { $('#lErro').textContent = t; $('#lErro').hidden = false; gatoLogin.humor('erro', 900); };
  $('#login').onsubmit = async (e) => {
    e.preventDefault();
    const conta = $('#lConta').value.trim(), senha = $('#lSenha').value, bt = $('#lEntrar');
    if (bt.disabled) return;
    $('#lErro').hidden = true;
    if (!conta || !senha) return erroLogin('Preencha a conta e a senha.');
    bt.disabled = true; bt.textContent = 'Entrando…';
    let r;
    try { r = await portal('entrar', { conta, senha }); } catch (e2) { r = { erro: 'Sem conexão com a cidade agora. Tente de novo.' }; }
    bt.disabled = false; bt.textContent = 'Entrar';
    if (!r.ok) return erroLogin(r.erro || 'Não deu certo. Confira a conta e a senha.');
    token = r.token;
    // "Lembrar de mim" desmarcado: a sessão vale só até fechar o app
    await guardar('token', $('#lLembrar').checked ? token : '');
    await guardar('nome', $('#lLembrar').checked ? (r.nome || r.conta || '') : '');
    await guardar('modo', 'conta');
    $('#lSenha').value = ''; document.activeElement && document.activeElement.blur();
    vibrar(); gatoLogin.humor('feliz', 1200); mostrarPerfil();
    setTimeout(() => { fecharEntrada(); aviso('Bem-vindo de volta, ' + (r.nome || r.conta) + '!'); }, 900);
  };
  $('#sair').onclick = async () => {
    try { await portal('sair'); } catch (e) {}
    token = ''; await guardar('token', '');
    $('#perfil').hidden = true; $('#visitante').hidden = false; $('#chipNome').textContent = 'Visitante';
    $('#contaSub').textContent = 'Você está como visitante.'; await guardar('modo', 'visitante');
  };

  // ---------------- efeitos do tema
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H, parts = [], tipo = null, rodando = false;
  const R = (a, b) => a + Math.random() * (b - a);
  const CORES = ['#89cff0', '#fff', '#f4c542', '#2ec4f1', '#b14cff', '#2bd46a'];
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

  // ---------------- entrada (login / visitante) e abertura
  function abrirEntrada(podeVoltar) { document.body.classList.add('sem-bk'); gatoLogin.ligar(); $('#entrada').hidden = false; $('#fecharEntrada').hidden = !podeVoltar; }
  function fecharEntrada() { $('#entrada').hidden = true; gatoLogin.desligar(); mostrarBK(); }
  const mostrarBK = () => document.body.classList.remove('sem-bk');
  $('#visitar').onclick = async () => { await guardar('modo', 'visitante'); vibrar(); fecharEntrada(); aviso('Você está como visitante. Dá pra entrar na conta quando quiser.', 3500); };
  $('#abrirEntrada').onclick = () => abrirEntrada(true);
  $('#fecharEntrada').onclick = fecharEntrada;
  $('#sino').onclick = () => { vibrar(); aviso('Notificações chegam em breve!'); };
  $('#stBK').onclick = () => { vibrar(); window.bk && window.bk.abrir(); };

  (async () => {
    try { P.StatusBar && P.StatusBar.setBackgroundColor({ color: '#000000' }); } catch (e) {}
    token = await ler('token');
    const modo = await ler('modo'), nome = (await ler('nome')).split(' ')[0];
    if (nome) { $('#lgTit').textContent = `Bem-vindo de volta, ${nome}!`; }
    // a tela de trás já fica pronta: é ela que aparece pelo rasgo da abertura
    const direto = !!token || modo === 'visitante';
    if (!direto) abrirEntrada(false);
    cidade(); feed();
    if (token) mostrarPerfil();
    setInterval(cidade, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { cidade(); feed(); } });
    window.BKEntrada.abertura(() => { if (direto) mostrarBK(); });
  })();
})();
