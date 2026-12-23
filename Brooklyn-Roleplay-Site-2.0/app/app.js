// =========================================================
// MIAUH — o app do Brooklyn RP (v0.6: rede ligada ao celular do jogo, abertura, entrada/visitante, estilo rede social)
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
  const vibrar = () => { if (document.documentElement.dataset.semvib) return; try { P.Haptics && P.Haptics.impact({ style: 'LIGHT' }); } catch (e) {} };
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
    if (qual === 'inicio' && $('#t-inicio').classList.contains('ativa')) $('#t-inicio').scrollTo({ top: 0, behavior: 'smooth' });
    window.bk && window.bk.fechar();
    $$('.tela').forEach((t) => t.classList.toggle('ativa', t.id === 't-' + qual));
    $$('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.ir === qual));
    const t = $('#t-' + qual); if (t && qual !== 'inicio') t.scrollTop = 0;
    if (qual === 'avisos') verAvisos();
    if (qual === 'buscar') buscar();
    vibrar();
    document.dispatchEvent(new CustomEvent('bk:tela', { detail: qual }));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]'); if (b) return ir(b.dataset.ir);
    const l = e.target.closest('[data-link]');
    if (l) abrirLink({ discord: DISCORD, regras: SITE + '/regras', forum: SITE + '/forum', site: SITE, feed: SITE + '/feed', loja: SITE + '/loja' }[l.dataset.link]);
  });
  if (P.App) P.App.addListener('backButton', () => { if (window.BKRede && window.BKRede.voltar()) return; if (!$('#visor').hidden) fecharStory(); else if ($('.bk-painel.on')) window.bk.fechar(); else if (!$('#entrada').hidden && !$('#fecharEntrada').hidden) fecharEntrada(); else if (!$('#t-inicio').classList.contains('ativa')) ir('inicio'); else P.App.exitApp(); });

  const copiarIP = async () => { vibrar(); aviso((await copiar(IP)) ? 'IP copiado! Cole no MTA, no PC.' : IP); };
  $('#ip').onclick = copiarIP;
  $('#copiarIP').onclick = copiarIP;

  // ---------------- cidade (online + tema)
  let temaAtual = null;
  function tema(id) {
    if (temaAtual === id) return; temaAtual = id;
    const t = TEMAS[id] || TEMAS.padrao;
    $('#tema').hidden = !t.nome; $('#tema').textContent = t.ic ? t.ic + ' ' + t.nome : t.nome;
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
    postsAtuais = posts; ehPadrao = posts === PADRAO;
    const likes = await curtidas();
    window.BKRede ? window.BKRede.feed() : pintarFeed(posts.map((p) => cartaoOficial(p, likes)));
    montarStories();
    const visto = Number(await ler('avisosVistos')) || 0;
    $('#sinoPonto').hidden = ehPadrao || !posts.some((p) => carimbo(p.criado) > visto);
  }
  const cartaoOficial = (p, likes) => {
      const id = idPost(p), on = !!likes[id];
      return `<article class="post" data-id="${esc(id)}"><header><span class="av"><img src="assets/logo.png" alt="" /></span><div><b>${esc(p.autor || 'Brooklyn RP')}</b><small>${p.criado ? esc(quando(p.criado)) : 'Equipe Brooklyn'}</small></div>${p.destaque ? `<em>${esc(p.destaque)}</em>` : ''}</header>${p.foto ? `<div class="post__img" style="background-image:url('${esc(p.foto)}')"></div>` : ''}<div class="acoes"><button data-curtir class="${on ? 'curtiu' : ''}" aria-pressed="${on}">${ICO.cora}<span>${on ? 'Curtiu' : 'Curtir'}</span></button><button data-comentar>${ICO.balao}<span>Comentar</span></button><button data-compartilhar aria-label="Copiar link">${ICO.envia}</button></div><div class="post__txt"><b>${esc(p.titulo)}</b>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}${p.texto ? `<p>${esc(p.texto)}</p>` : ''}</div></article>`;
  };
  const pintarFeed = (l) => { $('#feed').innerHTML = l.join('') || '<p class="vazio">Nada por aqui ainda.</p>'; };
  const ICO = {
    cora: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-9-9.300A4.900 4.900 0 0 1 12 7.500a4.900 4.900 0 0 1 9 3.200C19.500 15.400 12 20 12 20z"/></svg>',
    balao: '<svg viewBox="0 0 24 24"><path d="M4 5h16v12H10l-4 3.500V17H4z"/></svg>',
    envia: '<svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-6.500 18L10 14 3 9.500z"/></svg>',
    porta: '<svg viewBox="0 0 24 24"><path d="M6 21V3.500h12V21M3.500 21h17M14.500 12v1.500"/></svg>',
    gente: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.6-4 3.700-6 7.500-6s6.900 2 7.500 6z"/></svg>',
  };
  let postsAtuais = [], ehPadrao = true;
  const idPost = (p) => String(p.id || p.titulo).slice(0, 60);
  const carimbo = (t) => { const d = typeof t === 'number' ? t * 1000 : +new Date(String(t || '').replace(' ', 'T')); return d || 0; };
  const curtidas = async () => { try { return JSON.parse((await ler('likes')) || '{}'); } catch (e) { return {}; } };
  async function curtir(id, forcar) {
    const likes = await curtidas(), on = forcar || !likes[id];
    if (on) likes[id] = true; else delete likes[id];
    await guardar('likes', JSON.stringify(likes)); vibrar();
    $$('.post').filter((x) => x.dataset.id === id).forEach((x) => { const b = x.querySelector('[data-curtir]'); b.classList.toggle('curtiu', on); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Curtiu' : 'Curtir'; });
    return on;
  }
  let ultimoToque = 0;
  document.addEventListener('click', async (e) => {
    const post = e.target.closest('.post'); if (!post) return;
    if (e.target.closest('[data-curtir]')) curtir(post.dataset.id);
    else if (e.target.closest('[data-comentar]')) aviso(token ? 'Comentários chegam em breve!' : 'Comentários vão ser só pra quem tem conta. Chegam em breve!');
    else if (e.target.closest('[data-compartilhar]')) { vibrar(); aviso((await copiar(SITE + '/feed')) ? 'Link copiado!' : SITE + '/feed'); }
    else if (e.target.closest('.post__img')) { if (e.timeStamp - ultimoToque < 320) curtir(post.dataset.id, true); ultimoToque = e.timeStamp; }
  });

  // ---------------- abas do início
  const guia = (g) => {
    g = g === true ? 'cidade' : g || 'feed';
    for (const [k, b, p] of [['feed', '#gFeed', '#feed'], ['seguindo', '#gSeguindo', '#feedSeg'], ['cidade', '#gCidade', '#cidadeAba']]) { $(b).setAttribute('aria-selected', k === g); $(p).hidden = k !== g; }
    if (g === 'seguindo' && window.BKRede) window.BKRede.seguindo();
  };
  $('#gFeed').onclick = () => guia('feed');
  $('#gSeguindo').onclick = () => guia('seguindo');
  $('#gCidade').onclick = () => guia('cidade');

  // ---------------- avisos (sino)
  function verAvisos() {
    $('#avisos').innerHTML = ehPadrao ? `<div class="vazio-bk">${window.BKGato.rosto({ palpE: 1.05, palpD: 1.05 })}<h2>Nenhum aviso novo</h2><p>Quando a equipe publicar uma novidade, ela aparece aqui.</p></div>`
      : postsAtuais.map((p) => `<button class="cartao aviso-item" data-ir="inicio"><span class="av"><img src="assets/logo.png" alt="" /></span><span><b>${esc(p.titulo)}</b><small>${esc(quando(p.criado))}</small></span></button>`).join('');
    $('#sinoPonto').hidden = true; guardar('avisosVistos', String(Date.now()));
  }

  // ---------------- buscar
  const LUGARES = [
    ['Como entrar na cidade', 'jogar entrar pc mta launcher instalar', 'ir', 'guia'], ['Fazer a WL', 'whitelist wl discord aprovacao', 'link', 'discord'], ['Regras da cidade', 'regras rdm vdm punicao', 'link', 'regras'],
    ['Copiar o IP do servidor', 'ip servidor conectar', 'ip', ''], ['Comprar PV', 'loja pv pix vip comprar', 'link', 'loja'], ['Conversas', 'chat zap mensagem conversar sala bkchat', 'ir', 'chat'], ['Fórum', 'forum topico denuncia postar', 'link', 'forum'], ['Minha conta', 'conta perfil login personagem', 'ir', 'conta'], ['Miauh Club', 'club grupo comunidade faccao fac policia hospital mecanico groove balas', 'ir', 'club'], ['Configurações', 'ajustes configuracao tema cor notificacao privacidade termos regras', 'ir', 'ajustes'],
  ];
  const semAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function buscar() {
    const q = semAcento($('#q').value.trim());
    const l = LUGARES.filter((x) => !q || semAcento(x[0] + ' ' + x[1]).includes(q)).map((x) => `<button ${x[2] === 'ip' ? 'data-copiaip' : `data-${x[2]}="${x[3]}"`}><b>${x[0]}</b></button>`);
    const n = q ? postsAtuais.filter((p) => semAcento(p.titulo + ' ' + (p.subtitulo || '') + ' ' + (p.texto || '')).includes(q)).map((p) => `<button data-ir="inicio"><b>${esc(p.titulo)}</b><small>Novidade</small></button>`) : [];
    $('#achados').innerHTML = n.concat(l).join('') || '<p class="vazio">Não achei nada com esse nome. Pergunta pro BK, ele pode saber.</p>';
  }
  $('#q').oninput = buscar;
  document.addEventListener('click', (e) => { if (e.target.closest('[data-copiaip]')) copiarIP(); });

  // ---------------- stories
  let stories = [], st = null;
  async function montarStories() {
    const logo = '<img src="assets/logo.png" alt="" />';
    stories = [
      { id: 'novidades:' + idPost(postsAtuais[0] || { titulo: '' }), nome: 'Novidades', av: logo, slides: postsAtuais.slice(0, 6).map((p) => ({ foto: p.foto, tit: p.titulo, txt: p.subtitulo, post: idPost(p), acao: ['Ver no feed', () => { guia(false); ir('inicio'); }] })) },
      { id: 'papeis', nome: 'Histórias', av: ICO.gente, slides: [['p1', 'O trabalhador', 'Bate ponto e junta cada centavo.'], ['p2', 'O fora da lei', 'Rota, esquema e lealdade.'], ['p3', 'O empresário', 'Mexe com a economia da cidade.'], ['p4', 'A dona da quebrada', 'Ninguém faz nada sem ela saber.'], ['p5', 'O piloto', 'Racha de madrugada, carro no talo.'], ['p6', 'A sombra', 'Melhor ninguém saber de onde veio.']].map((x) => ({ gente: `assets/${x[0]}.webp`, tit: x[1], txt: x[2], acao: ['Fazer a WL', () => abrirLink(DISCORD)] })) },
      { id: 'entrar', nome: 'Como entrar', av: ICO.porta, slides: [['Faça a WL no Discord', 'Leia as regras e responda à whitelist. A equipe te responde por lá.', ['Abrir o Discord', () => abrirLink(DISCORD)]], ['Prepare o PC', 'Instale o MTA:SA ou use o nosso launcher. No celular ainda não dá pra jogar.', ['Ver no site', () => abrirLink(SITE)]], ['Entre na cidade', 'Adicione o IP do Brooklyn no MTA e jogue assim que for aprovado.', ['Copiar IP', copiarIP]]].map((x) => ({ bk: 1, tit: x[0], txt: x[1], acao: x[2] })) },
    ];
    let vistos = {}; try { vistos = JSON.parse((await ler('storiesVistos')) || '{}'); } catch (e) {}
    $('#stories').innerHTML = `<button class="story story--eu" data-meustory><span class="anel"><i id="stEu">${minhaFoto || ICO.gente}</i></span><small id="chipNome">${esc(meuNome)}</small></button>`
      + stories.map((x, i) => `<button class="story ${vistos[x.id] ? 'visto' : ''}" data-story="${i}"><span class="anel"><i>${x.av}</i></span><small>${x.nome}</small></button>`).join('');
    window.__vistos = vistos;
    window.BKRede && window.BKRede.stories();
  }
  let meuNome = 'Visitante', minhaFoto = '';
  function eu(nome, foto) { meuNome = nome; minhaFoto = foto || ''; if ($('#chipNome')) { $('#chipNome').textContent = nome; $('#stEu').innerHTML = minhaFoto || ICO.gente; } }
  const TEMPO = 5500;
  function abrirStory(i) {
    if (!stories[i] || !stories[i].slides.length) return;
    st = { i, s: 0, passou: 0, ant: 0, seg: false }; $('#visor').hidden = false; vibrar(); slide(); requestAnimationFrame(andar);
    window.__vistos[stories[i].id] = 1; guardar('storiesVistos', JSON.stringify(window.__vistos));
    const b = $(`[data-story="${i}"]`); b && b.classList.add('visto');
  }
  function fecharStory() { st = null; $('#visor').hidden = true; stories = stories.filter((x) => !x.pessoa); }
  async function slide() {
    const h = stories[st.i], x = h.slides[st.s]; st.passou = 0;
    $('#viBarras').innerHTML = h.slides.map((_, n) => `<i><b style="transform:scaleX(${n < st.s ? 1 : 0})"></b></i>`).join('');
    $('#viAv').innerHTML = h.av; $('#viNome').textContent = h.nome;
    $('#viFoto').className = 'vi-foto' + (x.gente ? ' vi-foto--gente' : x.bk ? ' vi-foto--bk' : '');
    $('#viFoto').style.backgroundImage = x.foto || x.gente ? `url('${x.foto || x.gente}')` : ''; $('#viFoto').innerHTML = x.bk ? window.BKGato.rosto({ boca: st.s === 2 ? 1 : 0 }) : '';
    $('#viTit').textContent = x.tit; $('#viTxt').textContent = x.txt || '';
    $('#viAcao').hidden = !x.acao; if (x.acao) $('#viAcao').textContent = x.acao[0];
    $('#viCora').hidden = !x.post && !x.curtir; $('#viCora').classList.toggle('curtiu', !!x.curti);
    if (x.carregar) { const s0 = st; const f = await x.carregar(); if (st === s0 && f && h.slides[st.s] === x) $('#viFoto').style.backgroundImage = `url('${f}')`; }
    if (x.post) $('#viCora').classList.toggle('curtiu', !!(await curtidas())[x.post]);
  }
  function passar(d) {
    st.s += d;
    if (st.s < 0) { if (st.i > 0) { st.i--; st.s = 0; } else st.s = 0; }
    if (st.s >= stories[st.i].slides.length) { if (!stories[st.i].pessoa && stories[st.i + 1] && !stories[st.i + 1].pessoa) return abrirStory(st.i + 1); return fecharStory(); }
    slide();
  }
  function andar(agora) {
    if (!st) return;
    const dt = st.ant ? Math.min(100, agora - st.ant) : 0; st.ant = agora;
    if (!st.seg && !document.hidden) st.passou += dt;
    const b = $$('#viBarras b')[st.s]; if (b) b.style.transform = `scaleX(${Math.min(1, st.passou / TEMPO)})`;
    if (st.passou >= TEMPO) { const v = st; passar(1); if (st && st !== v) return; }
    requestAnimationFrame(andar);
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-story]'); if (b) abrirStory(+b.dataset.story); });
  $('#viFecha').onclick = fecharStory;
  $('#viAcao').onclick = () => { const f = stories[st.i].slides[st.s].acao[1]; fecharStory(); f(); };
  $('#viCora').onclick = async () => { const x = stories[st.i].slides[st.s]; if (x.curtir) { x.curti = !x.curti; $('#viCora').classList.toggle('curtiu', x.curti); vibrar(); return x.curtir(x.curti); } const on = await curtir(stories[st.i].slides[st.s].post); $('#viCora').classList.toggle('curtiu', on); };
  let toque = null;
  $('#visor').addEventListener('pointerdown', (e) => { if (e.target.closest('button') || !st) return; toque = { x: e.clientX, y: e.clientY, t: e.timeStamp }; st.seg = true; });
  const soltar = (e) => {
    if (!toque || !st) { toque = null; return; }
    const dy = e.clientY - toque.y, dx = e.clientX - toque.x, rapido = e.timeStamp - toque.t < 260; toque = null; st.seg = false;
    if (e.type === 'pointercancel') return;
    if (dy > 90) return fecharStory();
    if (Math.abs(dx) > 50) return passar(dx < 0 ? 1 : -1);
    if (rapido) passar(e.clientX < innerWidth * .32 ? -1 : 1);
  };
  $('#visor').addEventListener('pointerup', soltar); $('#visor').addEventListener('pointercancel', soltar);
  addEventListener('keydown', (e) => { if (st && e.key === 'Escape') fecharStory(); });

  // ---------------- conta
  let EU = null;
  async function mostrarPerfil() {
    $('#visitante').hidden = true; $('#perfil').hidden = false;
    let r;
    try { r = await portal('eu', { querStudio: true }); } catch (e) { r = {}; }
    if (!r.ok) {
      if (r.sair) { token = ''; await guardar('token', ''); }
      $('#visitante').hidden = false; $('#perfil').hidden = true; eu('Visitante');
      return;
    }
    const p = r.perfil; EU = r;
    if (p.studio) try { localStorage.setItem('bk:token', p.studio); localStorage.setItem('bk:conta', p.conta); } catch (e) {}
    document.dispatchEvent(new CustomEvent('bk:conta', { detail: p }));
    eu((p.nome || p.conta).split(' ')[0]);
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
    if (f0) eu((p.nome || p.conta).split(' ')[0], `<img class="foto" src="${esc(f0)}" alt="" />`);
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
    try { localStorage.removeItem('bk:token'); } catch (e) {}
    document.dispatchEvent(new CustomEvent('bk:conta', { detail: null }));
    $('#perfil').hidden = true; $('#visitante').hidden = false; eu('Visitante');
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
  function abrirEntrada(podeVoltar) { setTimeout(barraDoCelular); document.body.classList.add('sem-bk'); gatoLogin.ligar(); $('#entrada').hidden = false; $('#fecharEntrada').hidden = !podeVoltar; }
  function fecharEntrada() { $('#entrada').hidden = true; barraDoCelular(); gatoLogin.desligar(); mostrarBK(); }
  // cor da barra de cima do celular (hora, bateria) acompanha o tema
  function barraDoCelular() {
    if (!P.StatusBar) return;
    const escura = document.getElementById('splash') && !document.querySelector('#splash.fim') || !$('#entrada').hidden;
    const c = escura ? ['#030406', 1] : ({ ceu: ['#c2e6fa', 0], cinza: ['#d6dade', 0], branco: ['#f4f6f8', 0], algodao: ['#ffd3e4', 0], menta: ['#c5f1dc', 0], por: ['#8c3324', 1], neon: ['#0a1440', 1] })[document.documentElement.dataset.modo] || ['#06080b', 1];
    try { P.StatusBar.setBackgroundColor({ color: c[0] }); P.StatusBar.setStyle({ style: c[1] ? 'DARK' : 'LIGHT' }); } catch (e) {}
  }
  const mostrarBK = () => document.body.classList.remove('sem-bk');
  $('#visitar').onclick = async () => { await guardar('modo', 'visitante'); vibrar(); fecharEntrada(); aviso('Você está como visitante. Dá pra entrar na conta quando quiser.', 3500); };
  $('#abrirEntrada').onclick = () => abrirEntrada(true);
  $('#fecharEntrada').onclick = fecharEntrada;
  $('#sino').onclick = () => ir('avisos');
  $$('[data-rosto]').forEach((x) => { x.innerHTML = window.BKGato.rosto(); });
  $('#bkMeio').onclick = () => { vibrar(); if (!window.bk) return; $('.bk-painel.on') ? window.bk.fechar() : window.bk.abrir(); };

  // ---------------- atualização sozinha: as telas vêm do site. Se mudou algo lá, o app
  // recarrega ao voltar pra ele ou depois de uns minutos, sem atrapalhar quem está no meio de algo.
  const PARTES = ['./', 'app.js', 'rede.js', 'entrada.js', 'gato.js', 'app.css', 'social.css', 'entrada.css', 'rede.css', 'mais.css', 'club.js', 'live.js', 'textos.js', 'mais.js'];
  async function versaoNoSite() {
    if (navigator.onLine === false) return null;
    try {
      const t = await Promise.all(PARTES.map(async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw 0; return r.text(); }));
      let h = 5381; for (const x of t) for (let i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return h;
    } catch (e) { return null; }
  }
  const ocupado = () => !!($('#splash') || !$('#visor').hidden || !$('#entrada').hidden || !$('#editor').hidden || !$('#folha').hidden || !$('#studio').hidden || !$('#zap').hidden || !$('#live').hidden || document.body.classList.contains('travado') || $('.bk-painel.on') || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || ''));
  async function vigiarAtualizacao() {
    let minha = await versaoNoSite(), ult = Date.now(), nova = false;
    const ver = async () => {
      if (!nova) { if (Date.now() - ult < 60000) return; ult = Date.now(); const v = await versaoNoSite(); if (!v) return; if (!minha) { minha = v; return; } nova = v !== minha; }
      if (nova && token && !(await ler('token'))) return;      // entrou sem "lembrar de mim": não derruba a sessão
      if (nova && !ocupado()) { try { sessionStorage.setItem('bkNovo', '1'); } catch (e) {} location.reload(); }
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ver(); });
    setInterval(() => { if (!document.hidden) ver(); }, 180000);
    window.__verAtualizacao = () => { ult = 0; return ver(); };
  }

  window.BKApp = {
    barraDoCelular,
    portal, imagens, copiar, aviso, vibrar, esc, ir, guia, guardar, ler, quando, eu, abrirEntrada, ICO, cartaoOficial, pintarFeed, curtidas, carimbo,
    logado: () => !!token, oficiais: () => (ehPadrao ? [] : postsAtuais), padrao: () => (ehPadrao ? postsAtuais : []),
    fecharStory, abrirStoryDe: (h) => { stories.push(h); abrirStory(stories.length - 1); }, storyAberto: () => !$('#visor').hidden,
  };

  (async () => {
    barraDoCelular();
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
    const pronta = () => { if (direto) mostrarBK(); barraDoCelular(); };
    let recarregou = false; try { recarregou = !!sessionStorage.getItem('bkNovo'); sessionStorage.removeItem('bkNovo'); } catch (e) {}
    if (recarregou && direto) { $('#splash').remove(); pronta(); aviso('App atualizado!'); } else window.BKEntrada.abertura(pronta);
    vigiarAtualizacao();
  })();
})();
