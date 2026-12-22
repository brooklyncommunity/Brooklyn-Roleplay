// =========================================================
// REDE DO BROOKLYN — o mesmo Instagram do celular do jogo (brooklyn_iphone)
// Tudo passa por portal('rede', { acao, dados, char }). Também cuida da
// aparência do app e do BK Studio embutido (só para a equipe).
// =========================================================
(() => {
  'use strict';
  const B = window.BKApp, { esc, aviso, vibrar, ir, ICO } = B;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const svg = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const IC = {
    ...ICO, x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), mais: svg('<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>'),
    salvar: svg('<path d="M6 4h12v16.500L12 16l-6 4.500z"/>'), foto: svg('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
    grade: svg('<path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>'), reel: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 9v6l5-3z"/>'),
    ajustes: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>'),
    volta: svg('<path d="M15 5l-7 7 7 7"/>'), mundo: svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v10M7 12h10"/>'), pilha: svg('<path d="M8 8h12v12H8zM4 16V4h12"/>'),
  };
  const selo = (v) => (v ? '<i class="verif" role="img" aria-label="verificado"><svg viewBox="0 0 24 24"><path d="m7.500 12.500 3 3 6-6.500"/></svg></i>' : '');
  const tempo = (ts) => { const s = Math.max(1, Date.now() / 1000 - ts); return s < 60 ? 'agora' : s < 3600 ? `${s / 60 | 0} min` : s < 86400 ? `${s / 3600 | 0} h` : s < 604800 ? `${s / 86400 | 0} d` : B.quando(ts); };
  const num = (v) => (v >= 10000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : Number(v || 0).toLocaleString('pt-BR'));
  const plural = (v, a, b) => `${num(v)} ${v === 1 ? a : b}`;
  const nada = (t, p, extra = '') => `<div class="vazio-bk">${window.BKGato.rosto()}<h2>${t}</h2><p>${p}</p>${extra}</div>`;
  const lista = (v) => (Array.isArray(v) ? v : []);

  // ---------------- conversa com o servidor
  let char = '', EU = null, estado = 'visitante';     // visitante | carregando | fora | semPersonagem | semPerfil | pronto
  let equipe = false, chars = [], genero = '', conta = null;
  async function rede(acao, dados = {}, quieto) {
    let r;
    try { r = await B.portal('rede', { acao, dados, char }); } catch (e) { r = { ok: false, fora: true, erro: 'Sem conexão com a cidade.' }; }
    if (r.erro === 'Ação desconhecida.') r.fora = r.chegando = true;
    if (!r.ok && !quieto) aviso(r.erro || 'Não deu certo. Tente de novo.');
    return r;
  }
  async function entrar() {
    if (!B.logado()) { estado = 'visitante'; EU = null; equipe = false; return pintarTudo(); }
    estado = 'carregando'; char = await B.ler('char');
    const r = await rede('eu', {}, true);
    equipe = !!r.equipe || !!(conta && conta.equipe);
    if (r.ok) {
      EU = r.perfil && !Array.isArray(r.perfil) ? r.perfil : null; chars = lista(r.chars); char = String(r.char || '');
      genero = String((chars.find((c) => String(c.id) === char) || {}).genero || '').toLowerCase();
      estado = EU ? 'pronto' : 'semPerfil';
      if (r.novas) $('#sinoPonto').hidden = false;
      if (EU && EU.tema && !(await B.ler('modoCor'))) modo(EU.tema);
    } else estado = r.semPersonagem ? 'semPersonagem' : r.chegando ? 'chegando' : 'fora';
    pintarTudo();
  }
  function pintarTudo() {
    $('#irStudio').hidden = $('#irDenuncias').hidden = !equipe;
    feed(true); seguindoPronto = false; if (!$('#feedSeg').hidden) seguindo();
    stories(); ajustes();
    if ($('#t-perfil').classList.contains('ativa')) perfil();
    if ($('#t-reels').classList.contains('ativa')) reels();
    if ($('#t-buscar').classList.contains('ativa')) explorar();
    $('#abaPerfil').innerHTML = EU && EU.foto ? `<span class="aba-foto">${img(EU.foto)}</span>` : ICO.gente; olhar();
  }
  // o que mostrar quando ainda não dá pra usar a rede
  function porta() {
    const b = (t, a) => `<button class="pilula" data-porta="${a}">${t}</button>`;
    if (estado === 'visitante') return nada('Entre com a conta do jogo', 'O perfil, os posts e os stories são os mesmos do celular do seu personagem.', b('Entrar na minha conta', 'login'));
    if (estado === 'semPersonagem') return nada('Falta o seu personagem', 'Entre na cidade pelo PC e crie um personagem. O celular dele abre o seu perfil aqui.', b('Como entrar na cidade', 'guia'));
    if (estado === 'semPerfil') return nada('Crie seu perfil', 'Ele aparece aqui e no Instagram do celular, dentro do jogo.', b('Criar perfil', 'criar'));
    if (estado === 'chegando') return nada('A rede está chegando', 'Aqui vão ficar os perfis, posts, stories e reels da cidade, ligados ao celular do jogo.');
    if (estado === 'fora') return nada('A rede está fora do ar', 'O celular da cidade não respondeu. Tente de novo daqui a pouco.', b('Tentar de novo', 'tentar'));
    return '<p class="vazio">Carregando…</p>';
  }
  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-porta]'); if (!p) return;
    ({ login: () => B.abrirEntrada(true), guia: () => ir('guia'), criar: criarPerfil, tentar: entrar })[p.dataset.porta]();
  });
  const pronto = () => { if (estado === 'pronto') return true; estado === 'semPerfil' ? criarPerfil() : ir('perfil'); return false; };

  // ---------------- fotos: pelo código (hash). Nunca mudam, então ficam guardadas no aparelho
  const FOTOS = {}, fila = new Set(); let filaT = 0;
  const img = (h, alt = '') => `<img data-h="${esc(h)}" alt="${esc(alt)}" draggable="false" />`;
  const guardado = async () => { try { return await caches.open('bk-fotos'); } catch (e) { return null; } };
  const espera = {};
  function foto(h) {
    if (FOTOS[h]) return Promise.resolve(FOTOS[h]);
    if (espera[h]) return espera[h].p;
    const o = {}; o.p = new Promise((ok) => (o.ok = ok)); espera[h] = o;
    (async () => {
      const c = await guardado(); let m = null; try { m = c && await c.match('/bkfoto/' + h); } catch (e) {}
      if (m) return chegou(h, URL.createObjectURL(await m.blob()));
      fila.add(h); clearTimeout(filaT); filaT = setTimeout(buscarFotos, 30);
    })();
    return o.p;
  }
  function chegou(h, url) { if (url) FOTOS[h] = url; const o = espera[h]; delete espera[h]; o && o.ok(url || ''); }
  async function buscarFotos() {
    while (fila.size) {
      const l = [...fila].slice(0, 6); l.forEach((h) => fila.delete(h));
      const r = await rede('midia', { fotos: l }, true), c = await guardado();
      for (const h of l) {
        const v = r.fotos && r.fotos[h]; if (!v) { chegou(h, ''); continue; }
        const bin = atob(lista(v).join('')), u8 = Uint8Array.from(bin, (x) => x.charCodeAt(0)), blob = new Blob([u8], { type: 'image/jpeg' });
        try { c && await c.put('/bkfoto/' + h, new Response(blob)); } catch (e) {}
        chegou(h, URL.createObjectURL(blob));
      }
    }
  }
  const obs = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; obs.unobserve(x.target); const i = x.target; foto(i.dataset.h).then((u) => { if (u) { i.src = u; i.classList.add('ok'); } }); }), { rootMargin: '500px' });
  function olhar(r = document) { $$('img[data-h]:not([data-v])', r).forEach((i) => { i.dataset.v = 1; obs.observe(i); }); }
  const rostoDe = (p) => `<span class="av">${p.foto ? img(p.foto) : `<b class="ini">${esc((p.nome || p.usuario || '?').charAt(0).toUpperCase())}</b>`}</span>`;

  // ---------------- publicação
  const POSTS = {};
  function carta(p) {
    POSTS[p.id] = p;
    const m = lista(p.midias);
    return `<article class="post social" data-pid="${p.id}" data-id="r${p.id}"><header><button class="quem" data-u="${esc(p.autor.usuario)}">${rostoDe(p.autor)}<span><b>${esc(p.autor.usuario)}${selo(p.autor.verificado)}</b><small>${tempo(p.ts)}</small></span></button><button class="mais" data-mais aria-label="Mais opções">${IC.mais}</button></header>
      <div class="fotos" data-fotos>${m.map((h) => `<div>${img(h, 'Foto de ' + p.autor.usuario)}</div>`).join('')}</div>${m.length > 1 ? `<div class="pontos">${m.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
      <div class="acoes"><button data-gosto class="${p.curti ? 'curtiu' : ''}" aria-pressed="${p.curti}" aria-label="Curtir">${IC.cora}<span>${num(p.curtidas)}</span></button><button data-coment aria-label="Comentários">${IC.balao}<span>${num(p.comentarios)}</span></button><button data-guarda class="${p.salvo ? 'salvo' : ''}" aria-pressed="${p.salvo}" aria-label="Salvar">${IC.salvar}</button></div>
      ${p.legenda ? `<div class="post__txt"><p><b>${esc(p.autor.usuario)}</b> ${esc(p.legenda)}</p></div>` : ''}</article>`;
  }
  async function gostar(id, on) {
    const p = POSTS[id]; if (!p) return; on = on ?? !p.curti; if (on === p.curti) return;
    p.curti = on; p.curtidas += on ? 1 : -1; vibrar();
    const pinta = () => $$(`[data-pid="${id}"] [data-gosto]`).forEach((b) => { b.classList.toggle('curtiu', p.curti); b.setAttribute('aria-pressed', p.curti); b.querySelector('span').textContent = num(p.curtidas); });
    pinta(); const r = await rede('curtir', { id, on });
    if (r.ok) p.curtidas = r.curtidas; else { p.curti = !on; p.curtidas += on ? -1 : 1; } pinta();
  }
  let toque = 0;
  document.addEventListener('click', async (e) => {
    const u = e.target.closest('[data-u]'); if (u) { fecharFolha(); return abrirPerfil(u.dataset.u); }
    const a = e.target.closest('[data-pid]'); if (!a) return; const id = +a.dataset.pid, p = POSTS[id];
    if (e.target.closest('[data-gosto]')) gostar(id);
    else if (e.target.closest('[data-coment]')) comentarios(id);
    else if (e.target.closest('[data-guarda]')) { p.salvo = !p.salvo; vibrar(); $$(`[data-pid="${id}"] [data-guarda]`).forEach((b) => { b.classList.toggle('salvo', p.salvo); b.setAttribute('aria-pressed', p.salvo); }); rede('salvar', { id, on: p.salvo }); }
    else if (e.target.closest('[data-mais]')) opcoes(p);
    else if (e.target.closest('[data-fotos]')) { if (e.timeStamp - toque < 320) gostar(id, true); toque = e.timeStamp; }
  });
  document.addEventListener('scroll', (e) => { const f = e.target; if (!f.matches || !f.matches('[data-fotos]')) return; const i = Math.round(f.scrollLeft / f.clientWidth), d = f.nextElementSibling; d && d.matches('.pontos') && $$('i', d).forEach((x, k) => x.classList.toggle('on', k === i)); }, true);
  function sumir(id) { $$(`[data-pid="${id}"]`).forEach((x) => x.remove()); $$(`[data-abre="${id}"]`).forEach((x) => x.remove()); delete POSTS[id]; }
  function opcoes(p) {
    const f = folha('', `<div class="menu">${p.eu || equipe ? `<button data-o="apagar" class="perigo">${p.eu ? 'Apagar publicação' : 'Remover como equipe'}</button>` : ''}${p.eu ? '' : '<button data-o="denunciar">Denunciar</button>'}<button data-o="sair">Cancelar</button></div>`);
    f.onclick = async (e) => {
      const o = e.target.closest('[data-o]'); if (!o) return;
      if (o.dataset.o === 'sair') return fecharFolha();
      if (o.dataset.o === 'apagar') { if (!o.dataset.certeza) { o.dataset.certeza = 1; o.textContent = 'Toque de novo pra confirmar'; return; } fecharFolha(); if ((await rede('apagar', { id: p.id })).ok) { sumir(p.id); aviso('Publicação removida.'); } return; }
      f.innerHTML = `<h2>O que tem de errado?</h2><div class="menu">${['Ofensa ou preconceito', 'Conteúdo adulto', 'Golpe ou spam', 'Quebra de regra da cidade'].map((m) => `<button data-m>${m}</button>`).join('')}</div>`;
      $$('[data-m]', f).forEach((b) => (b.onclick = async () => { fecharFolha(); if ((await rede('denunciar', { id: p.id, motivo: b.textContent })).ok) aviso('Denúncia enviada pra equipe.'); }));
    };
  }

  // ---------------- folha de baixo
  let folhaVoltaFoco = null;
  function folha(titulo, html, cls = '') {
    const f = $('#folha'), c = $('.folha__cx'); folhaVoltaFoco = document.activeElement;
    c.className = 'folha__cx ' + cls; c.onclick = null; c.innerHTML = `${titulo ? `<h2>${titulo}</h2>` : ''}<div class="folha__in">${html}</div>`; f.hidden = false; olhar(c); return $('.folha__in', c);
  }
  function fecharFolha() { if ($('#folha').hidden) return false; $('#folha').hidden = true; try { folhaVoltaFoco && folhaVoltaFoco.focus({ preventScroll: true }); } catch (e) {} return true; }
  $('.folha__fundo').onclick = fecharFolha;

  async function comentarios(id) {
    if (!pronto()) return;
    const f = folha('Comentários', '<p class="vazio">Carregando…</p>', 'alta');
    const pintar = (l) => {
      f.innerHTML = `<div class="coments">${l.length ? l.map((c) => `<div class="coment"><button data-u="${esc(c.autor.usuario)}">${rostoDe(c.autor)}</button><div><b>${esc(c.autor.usuario)}${selo(c.autor.verificado)} <small>${tempo(c.ts)}</small></b><p>${esc(c.texto)}</p></div>${c.pode ? `<button data-tira="${c.id}" aria-label="Apagar comentário">${IC.x}</button>` : ''}</div>`).join('') : '<p class="vazio">Ninguém comentou ainda. Comece você.</p>'}</div><form class="escreve"><input maxlength="200" placeholder="Escreva um comentário" aria-label="Comentário" enterkeyhint="send" /><button aria-label="Enviar">${IC.envia}</button></form>`;
      olhar(f); const p = POSTS[id]; if (p) { p.comentarios = Math.max(p.comentarios, l.length); $$(`[data-pid="${id}"] [data-coment] span`).forEach((s) => (s.textContent = num(p.comentarios))); }
      $('form', f).onsubmit = async (e) => { e.preventDefault(); const i = $('input', f), t = i.value.trim(); if (!t) return; i.disabled = true; const r = await rede('comentar', { id, texto: t }); if (r.ok) { if (p) p.comentarios++; pintar(lista(r.lista)); const d = $('.coments', f); d.scrollTop = d.scrollHeight; } else i.disabled = false; };
      $$('[data-tira]', f).forEach((b) => (b.onclick = async () => { if ((await rede('apagarComent', { id: +b.dataset.tira })).ok) { if (p) p.comentarios--; pintar(l.filter((c) => c.id !== +b.dataset.tira)); } }));
    };
    const r = await rede('comentarios', { id }); if (r.ok) pintar(lista(r.lista)); else fecharFolha();
  }

  // ---------------- feed (posts das pessoas + novidades da equipe, por data)
  let F = { l: [], off: 0, fim: true, indo: false };
  async function mais(f, extra) { if (f.indo || f.fim) return; f.indo = true; const r = await rede('feed', { off: f.off, ...extra }, true); f.indo = false; if (!r.ok) { f.fim = true; return; } const l = lista(r.lista); f.l.push(...l); f.off += 8; f.fim = !!r.fim; }
  async function pintarFeed() {
    const likes = await B.curtidas(), ult = F.fim ? 0 : (F.l.length ? F.l[F.l.length - 1].ts : 0);
    const of = B.oficiais().map((p) => ({ ts: p.fixo ? Infinity : B.carimbo(p.criado) / 1000, h: () => B.cartaoOficial(p, likes) })).filter((p) => p.ts >= ult);
    const h = of.concat(F.l.map((p) => ({ ts: p.ts, h: () => carta(p) }))).sort((a, b) => b.ts - a.ts).map((x) => x.h());
    B.pintarFeed(h.concat(B.padrao().map((p) => B.cartaoOficial(p, likes)))); olhar($('#feed'));
  }
  async function feed(novo) {
    if (novo || estado === 'pronto') { F = { l: [], off: 0, fim: estado !== 'pronto', indo: false }; const eu = F; if (!F.fim) await mais(F, {}); if (eu !== F) return; }
    pintarFeed();
  }
  let S = null, seguindoPronto = false;
  async function seguindo(novo = true) {
    const a = $('#feedSeg'); if (estado !== 'pronto') { a.innerHTML = porta(); return; }
    if (novo && seguindoPronto) return;
    if (novo) { S = { l: [], off: 0, fim: false, indo: false }; seguindoPronto = true; a.innerHTML = '<p class="vazio">Carregando…</p>'; }
    await mais(S, { seguindo: true });
    if (S.l.length) { a.innerHTML = S.l.map(carta).join(''); return olhar(a); }
    const r = await rede('sugestoes', {}, true);
    a.innerHTML = nada('Siga alguém', 'Os posts de quem você segue aparecem aqui.') + pessoas(lista(r.lista)); olhar(a);
  }
  $('#t-inicio').addEventListener('scroll', async (e) => {
    const t = e.target; if (t.scrollTop + t.clientHeight < t.scrollHeight - 900 || estado !== 'pronto') return;
    if (!$('#feed').hidden && !F.fim && !F.indo) { const n = F.l.length; await mais(F, {}); if (F.l.length > n || F.fim) pintarFeed(); }
    else if (!$('#feedSeg').hidden && S && !S.fim && !S.indo) seguindo(false);
  });

  const pessoas = (l) => (l.length ? `<div class="pessoas">${l.map((p) => `<div><button class="quem" data-u="${esc(p.usuario)}">${rostoDe(p)}<span><b>${esc(p.usuario)}${selo(p.verificado)}</b><small>${esc(p.motivo || p.nome)}</small></span></button>${p.eu ? '' : botaoSeguir(p)}</div>`).join('')}</div>` : '');
  const botaoSeguir = (p, g) => `<button class="seguir ${p.sigo ? 'segue' : ''} ${g || ''}" data-seguir="${esc(p.usuario)}" aria-pressed="${!!p.sigo}">${p.sigo ? 'Seguindo' : p.meSegue ? 'Seguir de volta' : 'Seguir'}</button>`;
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-seguir]'); if (!b || !pronto()) return;
    const on = !b.classList.contains('segue'), u = b.dataset.seguir; vibrar();
    const pinta = (v) => $$('[data-seguir]').filter((x) => x.dataset.seguir === u).forEach((x) => { x.classList.toggle('segue', v); x.setAttribute('aria-pressed', v); x.textContent = v ? 'Seguindo' : 'Seguir'; });
    pinta(on); const r = await rede('seguir', { usuario: u, on }); if (!r.ok) return pinta(!on);
    seguindoPronto = false; stories(); const s = $('#nSeguidores'); if (s && s.dataset.de === u) s.textContent = num(r.seguidores);
  });

  // ---------------- stories das pessoas
  let storiesL = [];
  async function stories() {
    const a = $('#stories'); if (!a) return;
    if (EU) B.eu(EU.usuario, EU.foto ? img(EU.foto).replace('<img', '<img class="foto"') : ''); olhar(a);
    if (estado !== 'pronto') return;
    const r = await rede('stories', {}, true); if (!r.ok) return; storiesL = lista(r.lista);
    $$('.story--gente', a).forEach((x) => x.remove());
    const meu = storiesL.some((x) => x.eu); a.firstElementChild && a.firstElementChild.classList.toggle('tem', meu);
    a.firstElementChild && a.firstElementChild.insertAdjacentHTML('afterend', storiesL.filter((x) => !x.eu).map((x) => `<button class="story story--gente ${x.novo ? '' : 'visto'}" data-storyde="${esc(x.usuario)}"><span class="anel"><i>${x.foto ? img(x.foto).replace('<img', '<img class="foto"') : `<b class="ini">${esc(x.usuario.charAt(0).toUpperCase())}</b>`}</i></span><small>${esc(x.usuario)}</small></button>`).join('')); olhar(a);
  }
  async function verStory(u) {
    const r = await rede('story', { usuario: u }); if (!r.ok) return; const l = lista(r.lista);
    if (!l.length) return aviso('Esse story já saiu do ar.');
    B.abrirStoryDe({ pessoa: true, id: 'p' + u, nome: r.autor.usuario, av: r.autor.foto ? img(r.autor.foto).replace('<img', '<img class="foto"') : ICO.gente, slides: l.map((s) => ({ tit: '', txt: s.legenda, carregar: () => foto(s.midias[0]), curti: s.curti, curtir: s.eu ? null : (on) => rede('curtir', { id: s.id, on }, true), acao: s.eu ? ['Apagar story', async () => { if ((await rede('apagar', { id: s.id })).ok) { aviso('Story apagado.'); stories(); } }] : ['Ver perfil', () => abrirPerfil(u)] })) });
    olhar($('#visor')); const b = $(`[data-storyde="${CSS.escape(u)}"]`); b && b.classList.add('visto');
  }
  document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-storyde]'); if (s) return verStory(s.dataset.storyde);
    if (e.target.closest('[data-meustory]')) { if (EU && storiesL.some((x) => x.eu)) verStory(EU.usuario); else if (pronto()) escolher('story'); }
  });

  // ---------------- criar
  $('#novoPost').onclick = () => {
    if (!pronto()) return;
    const f = folha('Criar', `<div class="criar"><button data-t="post">${IC.grade}<b>Publicação</b><small>Até 4 fotos no feed</small></button><button data-t="story">${IC.mundo}<b>Story</b><small>Some em 24 horas</small></button><button data-t="reel">${IC.reel}<b>Reel</b><small>Até 3 fotos em movimento</small></button></div>`);
    f.onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { fecharFolha(); escolher(b.dataset.t); } };
  };
  function pegar(muitas) { return new Promise((ok) => { const a = $('#arquivo'); a.multiple = muitas; a.value = ''; a.onchange = () => ok([...a.files]); a.click(); }); }
  async function encolher(arq, larg = 720) {
    const url = URL.createObjectURL(arq), i = new Image(); i.src = url;
    try { await i.decode(); } catch (e) { URL.revokeObjectURL(url); throw new Error('Não consegui abrir essa foto.'); }
    const k = Math.min(1, larg / Math.max(i.naturalWidth, i.naturalHeight * .75)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    for (let q = .84; q > .3; q -= .09) { const d = c.toDataURL('image/jpeg', q); if (d.length < 185000) return d; }
    throw new Error('Essa foto é grande demais.');
  }
  async function subir(dataUrl) {
    const b = dataUrl.split(',')[1], up = Math.random().toString(36).slice(2, 12), T = 60000, total = Math.ceil(b.length / T); let r = {};
    for (let i = 0; i < total; i++) { r = await rede('foto', { up, i: i + 1, total, dados: b.slice(i * T, (i + 1) * T) }, true); if (!r.ok) throw new Error(r.erro || 'A foto não subiu.'); }
    if (!r.hash) throw new Error('A foto não chegou inteira.'); FOTOS[r.hash] = dataUrl; return r.hash;
  }
  function editor(html) { const e = $('#editor'); e.innerHTML = html; e.hidden = false; $('[data-fecha]', e).onclick = fecharEditor; return e; }
  function fecharEditor() { if ($('#editor').hidden) return false; $('#editor').hidden = true; $('#editor').innerHTML = ''; return true; }
  const NOMES = { post: 'Nova publicação', story: 'Novo story', reel: 'Novo reel' };
  async function escolher(tipo) {
    const max = { post: 4, reel: 3, story: 1 }[tipo], arqs = (await pegar(max > 1)).slice(0, max); if (!arqs.length) return;
    let fotos; try { fotos = await Promise.all(arqs.map((a) => encolher(a))); } catch (e) { return aviso(e.message); }
    const e = editor(`<header><button class="voltar" data-fecha aria-label="Cancelar">${IC.x}</button><h1>${NOMES[tipo]}</h1><button class="pilula" data-vai>Publicar</button></header>
      <div class="previa previa--${tipo}">${fotos.map((f) => `<img src="${f}" alt="Prévia" />`).join('')}</div>
      <label class="campo"><span>Legenda</span><textarea maxlength="300" rows="3" placeholder="${tipo === 'story' ? 'Escreva algo (opcional)' : 'O que está rolando na cidade?'}"></textarea></label><p class="dica">Aparece aqui e no Instagram do celular, dentro do jogo.</p>`);
    $('[data-vai]', e).onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true;
      try {
        const hs = []; for (let i = 0; i < fotos.length; i++) { b.textContent = `Enviando ${i + 1}/${fotos.length}`; hs.push(await subir(fotos[i])); await new Promise((r) => setTimeout(r, 420)); }
        const r = await rede('postar', { tipo, fotos: hs, legenda: $('textarea', e).value }); if (!r.ok) throw 0;
        fecharEditor(); vibrar(); aviso({ post: 'Publicado!', story: 'Story no ar por 24 horas!', reel: 'Reel publicado!' }[tipo]);
        if (EU && tipo !== 'story') EU.posts++;
        if (tipo === 'story') stories(); else if (tipo === 'reel') { R = null; ir('reels'); } else { ir('inicio'); B.guia('feed'); feed(true); }
      } catch (x) { if (x && x.message) aviso(x.message); b.disabled = false; b.textContent = 'Publicar'; }
    };
  }

  // ---------------- perfil
  let pilhaPerfil = [];
  function abrirPerfil(u) { pilhaPerfil.push(u); if ($('#editor').hidden === false) fecharEditor(); ir('perfil'); }
  async function perfil() {
    const a = $('#t-perfil'), u = pilhaPerfil[pilhaPerfil.length - 1], meu = !u || (EU && u === EU.usuario);
    if (estado !== 'pronto') { a.innerHTML = `<div class="topo-tela topo-tela--linha"><h1>Perfil</h1><button class="redondo" data-ir="ajustes" aria-label="Ajustes">${IC.ajustes}</button></div>${porta()}`; return; }
    if (a.dataset.de !== (u || '')) a.innerHTML = '<p class="vazio">Carregando…</p>'; a.dataset.de = u || '';
    const r = await rede('perfil', u ? { usuario: u } : {}); if (a.dataset.de !== (u || '')) return;
    if (!r.ok) { a.innerHTML = nada('Não encontrei esse perfil', 'Ele pode ter mudado de nome.', '<button class="pilula" data-ir="inicio">Voltar ao início</button>'); return; }
    const p = r.perfil, g = lista(r.grade); if (meu) EU = { ...EU, ...p };
    a.innerHTML = `<div class="capa" data-tema="${esc(p.tema || 'ceu')}">${p.banner ? img(p.banner, 'Banner') : ''}<div class="capa__b">${u ? `<button class="redondo" data-voltaperfil aria-label="Voltar">${IC.volta}</button>` : '<i></i>'}${meu ? `<button class="redondo" data-ir="ajustes" aria-label="Ajustes">${IC.ajustes}</button>` : ''}</div></div>
      <div class="pf"><button class="pf__foto ${p.story ? 'tem' : ''}" ${p.story ? `data-storyde="${esc(p.usuario)}"` : ''} aria-label="Foto de ${esc(p.usuario)}">${rostoDe(p)}</button>
      <div class="pf__n"><button data-lista="posts"><b>${num(p.posts)}</b>posts</button><button data-lista="seguidores"><b id="nSeguidores" data-de="${esc(p.usuario)}">${num(p.seguidores)}</b>seguidores</button><button data-lista="seguindo"><b>${num(p.seguindo)}</b>seguindo</button></div></div>
      <div class="pf__t"><h1>${esc(p.nome)}${selo(p.verificado)}</h1><small>@${esc(p.usuario)}${p.meSegue ? ' · segue você' : ''}</small>${p.bio ? `<p>${esc(p.bio)}</p>` : meu ? '<p class="fraco">Conte quem é o seu personagem. Toque em Editar perfil.</p>' : ''}
      <div class="pf__b">${meu ? '<button class="pilula pilula--linha" data-editar>Editar perfil</button><button class="pilula" data-novo>Publicar</button>' : botaoSeguir(p, 'pilula')}</div></div>
      <div class="guias guias--ic" role="tablist"><button role="tab" aria-selected="true" data-g="post" aria-label="Publicações">${IC.grade}</button><button role="tab" aria-selected="false" data-g="reel" aria-label="Reels">${IC.reel}</button>${meu ? `<button role="tab" aria-selected="false" data-g="salvos" aria-label="Salvos">${IC.salvar}</button>` : ''}</div><div class="grade-fotos" id="gradePf"></div>`;
    const pinta = (l, v) => { $('#gradePf').innerHTML = l.length ? quadradinhos(l) : `<p class="vazio">${v}</p>`; olhar(a); };
    const aba = async (k) => { $$('[data-g]', a).forEach((b) => b.setAttribute('aria-selected', b.dataset.g === k)); if (k === 'salvos') { const s = await rede('salvos'); return pinta(lista(s.lista), 'O que você salvar aparece aqui.'); } pinta(g.filter((x) => x.tipo === k), k === 'post' ? 'Nenhuma publicação ainda.' : 'Nenhum reel ainda.'); };
    $$('[data-g]', a).forEach((b) => (b.onclick = () => aba(b.dataset.g))); aba('post');
    $$('[data-lista]', a).forEach((b) => (b.onclick = async () => { const t = b.dataset.lista; if (t === 'posts') return; const f = folha(t === 'seguindo' ? 'Seguindo' : 'Seguidores', '<p class="vazio">Carregando…</p>', 'alta'), l = await rede('lista', { usuario: p.usuario, tipo: t }); f.innerHTML = pessoas(lista(l.lista)) || '<p class="vazio">Ninguém por aqui ainda.</p>'; olhar(f); }));
    if (meu) { $('[data-editar]', a).onclick = editarPerfil; $('[data-novo]', a).onclick = $('#novoPost').onclick; }
    const v = $('[data-voltaperfil]', a); if (v) v.onclick = voltarPerfil; olhar(a);
  }
  function voltarPerfil() { pilhaPerfil.pop(); if (pilhaPerfil.length) { perfil(); $('#t-perfil').scrollTop = 0; } else ir(ultimaTela || 'inicio'); }
  const quadradinhos = (l) => l.map((x) => `<button data-abre="${x.id}" aria-label="Abrir ${x.tipo === 'reel' ? 'reel' : 'publicação'}">${img(x.midia)}${x.tipo === 'reel' ? IC.reel : x.n > 1 ? IC.pilha : ''}</button>`).join('');
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-abre]'); if (!b) return; const r = await rede('post', { id: +b.dataset.abre }); if (!r.ok) return;
    const f = folha('', carta(r.post), 'cheia'); olhar(f);
  });
  function criarPerfil() {
    const c = chars.find((x) => String(x.id) === char) || {};
    const e = editor(`<header><button class="voltar" data-fecha aria-label="Cancelar">${IC.x}</button><h1>Criar perfil</h1></header><form class="forma"><p>Esse vai ser o perfil do seu personagem, aqui e no celular do jogo.</p>
      <label class="campo"><span>Nome</span><input name="nome" maxlength="30" value="${esc(c.nome || '')}" /></label><label class="campo"><span>Usuário</span><input name="usuario" maxlength="20" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="seu.nome" value="${esc((c.nome || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').trim().replace(/ +/g, '.').slice(0, 20))}" /></label>
      <p class="lg-erro" hidden role="alert"></p><button class="pilula">Criar perfil</button></form>`);
    $('form', e).onsubmit = async (ev) => { ev.preventDefault(); const f = ev.target, r = await rede('criar', { usuario: f.usuario.value.trim(), nome: f.nome.value.trim() }, true); if (!r.ok) { const x = $('.lg-erro', e); x.textContent = r.erro; x.hidden = false; return; } fecharEditor(); EU = r.perfil; estado = 'pronto'; aviso('Perfil criado!'); pintarTudo(); pilhaPerfil = []; ir('perfil'); };
  }
  function editarPerfil() {
    const novo = {}, e = editor(`<header><button class="voltar" data-fecha aria-label="Cancelar">${IC.x}</button><h1>Editar perfil</h1><button class="pilula" data-vai>Salvar</button></header>
      <div class="capa" data-tema="${esc(EU.tema || 'ceu')}">${EU.banner ? img(EU.banner) : ''}<button class="troca" data-troca="banner">${IC.foto}Trocar banner</button></div><div class="pf"><button class="pf__foto" data-troca="foto" aria-label="Trocar foto">${rostoDe(EU)}<i>${IC.foto}</i></button></div>
      <form class="forma"><label class="campo"><span>Nome</span><input name="nome" maxlength="30" value="${esc(EU.nome)}" /></label><label class="campo"><span>Bio</span><textarea name="bio" rows="3" maxlength="120" placeholder="Quem é você na cidade?">${esc(EU.bio || '')}</textarea></label>
      <div class="campo"><span>Cor do seu perfil</span><div class="modos">${botoesModo(EU.tema || 'ceu')}</div></div></form>`); olhar(e);
    let tema = EU.tema || 'ceu';
    $('.modos', e).onclick = (ev) => { const b = ev.target.closest('[data-modo]'); if (!b) return; ev.preventDefault(); tema = b.dataset.modo; $$('.modos [data-modo]', e).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('.capa', e).dataset.tema = tema; };
    $$('[data-troca]', e).forEach((b) => (b.onclick = async () => {
      const [arq] = await pegar(false); if (!arq) return; const q = b.dataset.troca;
      try { novo[q] = await encolher(arq, q === 'foto' ? 480 : 900); } catch (x) { return aviso(x.message); }
      if (q === 'foto') $('.pf__foto .av', e).innerHTML = `<img class="ok" src="${novo.foto}" alt="" />`; else { $$('.capa > img', e).forEach((x) => x.remove()); $('.capa', e).insertAdjacentHTML('afterbegin', `<img class="ok" src="${novo.banner}" alt="" />`); }
    }));
    $('[data-vai]', e).onclick = async (ev) => {
      const b = ev.currentTarget, f = $('form', e); b.disabled = true; b.textContent = 'Salvando…';
      try { const d = { nome: f.nome.value.trim(), bio: f.bio.value.trim(), tema }; for (const q of ['foto', 'banner']) if (novo[q]) { d[q] = await subir(novo[q]); await new Promise((r) => setTimeout(r, 420)); } const r = await rede('editar', d); if (!r.ok) throw 0; EU = r.perfil; fecharEditor(); aviso('Perfil salvo!'); pintarTudo(); }
      catch (x) { if (x && x.message) aviso(x.message); b.disabled = false; b.textContent = 'Salvar'; }
    };
  }

  // ---------------- reels
  let R = null;
  async function reels() {
    const a = $('#t-reels'); if (estado !== 'pronto') { a.innerHTML = porta(); R = null; return; }
    if (R) return; R = { off: 0, fim: false, indo: false }; a.innerHTML = '<p class="vazio">Carregando…</p>'; await maisReels(true);
  }
  async function maisReels(primeira) {
    const a = $('#t-reels'); if (!R || R.fim || R.indo) return; R.indo = true; const r = await rede('reels', { off: R.off }, true); if (!R) return; R.indo = false; R.off += 8; R.fim = !r.ok || !!r.fim;
    const l = lista(r.lista); if (primeira) a.innerHTML = l.length ? '' : nada('Nenhum reel ainda', 'Seja o primeiro da cidade a publicar um.', '<button class="pilula" id="primeiroReel">Criar reel</button>'); const pr = $('#primeiroReel'); if (pr) pr.onclick = () => escolher('reel');
    a.insertAdjacentHTML('beforeend', l.map((p) => { POSTS[p.id] = p; return `<article class="reel" data-pid="${p.id}"><div class="reel__f" data-n="${p.midias.length}" data-fotos>${p.midias.map((h, i) => `<div style="--i:${i}">${img(h, 'Reel de ' + p.autor.usuario)}</div>`).join('')}</div><div class="reel__p"><button class="quem" data-u="${esc(p.autor.usuario)}">${rostoDe(p.autor)}<b>${esc(p.autor.usuario)}${selo(p.autor.verificado)}</b></button>${p.legenda ? `<p>${esc(p.legenda)}</p>` : ''}</div><div class="reel__a"><button data-gosto class="${p.curti ? 'curtiu' : ''}" aria-label="Curtir" aria-pressed="${p.curti}">${IC.cora}<span>${num(p.curtidas)}</span></button><button data-coment aria-label="Comentários">${IC.balao}<span>${num(p.comentarios)}</span></button><button data-guarda class="${p.salvo ? 'salvo' : ''}" aria-label="Salvar">${IC.salvar}</button><button data-mais aria-label="Mais opções">${IC.mais}</button></div></article>`; }).join('')); olhar(a);
  }
  $('#t-reels').addEventListener('scroll', (e) => { const t = e.target; if (t.scrollTop + t.clientHeight * 2 > t.scrollHeight) maisReels(); });

  // ---------------- buscar + explorar + atividade
  async function explorar() { const a = $('#explorar'); if (estado !== 'pronto') { a.innerHTML = ''; return; } const r = await rede('explorar', {}, true); if (r.ok) { a.innerHTML = quadradinhos(lista(r.lista)); olhar(a); } }
  let buscaT; $('#q').addEventListener('input', () => { clearTimeout(buscaT); const q = $('#q').value.trim(); $('#explorar').hidden = !!q; if (!q) { $('#gente').innerHTML = ''; return; } buscaT = setTimeout(async () => { if (estado !== 'pronto') return; const r = await rede('buscar', { texto: q }, true); if ($('#q').value.trim() === q) { $('#gente').innerHTML = pessoas(lista(r.lista)); olhar($('#gente')); } }, 300); });
  async function atividade() {
    const a = $('#atividade'); if (estado !== 'pronto') { a.innerHTML = ''; return; } const r = await rede('atividade', {}, true), l = lista(r.lista);
    const fr = { curtiu: 'curtiu sua publicação.', comentou: 'comentou: ', seguiu: 'começou a seguir você.' };
    a.innerHTML = l.length ? `<div class="pessoas">${l.map((x) => `<div class="${x.nova ? 'nova' : ''}"><button class="quem" data-u="${esc(x.de.usuario)}">${rostoDe(x.de)}<span class="frase"><b>${esc(x.de.usuario)}</b> ${fr[x.tipo] || ''}${x.tipo === 'comentou' ? esc(x.texto) : ''} <small>${tempo(x.ts)}</small></span></button>${x.foto ? `<button class="mini-foto" data-abre="${x.post}" aria-label="Abrir publicação">${img(x.foto)}</button>` : x.tipo === 'seguiu' ? botaoSeguir({ ...x.de, sigo: x.sigo, meSegue: true }) : ''}</div>`).join('')}</div>` : ''; olhar(a);
    if (l.length && !B.oficiais().length) $('#avisos').innerHTML = '';
  }

  // ---------------- aparência
  const MODOS = { ceu: 'Céu', escuro: 'Noite', cinza: 'Cinza Brooklyn', branco: 'Branco', algodao: 'Algodão-doce', menta: 'Menta', por: 'Pôr do sol', neon: 'Neon' };
  const botoesModo = (at) => { const f = /^f|mulher|menina/.test(genero), m = /^m|homem|menino/.test(genero); const o = f ? ['algodao', 'ceu', 'menta', 'por', 'branco', 'neon', 'cinza', 'escuro'] : m ? ['escuro', 'neon', 'cinza', 'por', 'ceu', 'branco', 'menta', 'algodao'] : Object.keys(MODOS); return o.map((k) => `<button type="button" data-modo="${k}" aria-pressed="${k === at}"><i data-tema="${k}"></i>${MODOS[k]}</button>`).join(''); };
  const atualModo = () => document.documentElement.dataset.modo || 'ceu';
  function modo(k, salvar) { if (!MODOS[k]) return; document.documentElement.dataset.modo = k; B.barraDoCelular(); try { localStorage.setItem('modoCor', k); } catch (e) {} if (salvar) B.guardar('modoCor', k); }
  function ajustes() {
    $('#modos').innerHTML = botoesModo(atualModo());
    $('#modoTxt').textContent = genero ? 'As que mais combinam com seu personagem vêm primeiro. Use a que quiser.' : 'Escolha as cores do seu app.';
    $('#qualChar').hidden = chars.length < 2;
    $('#charsLista').innerHTML = chars.map((c) => `<button data-char="${esc(c.id)}" aria-pressed="${String(c.id) === char}">${esc(c.nome)}</button>`).join('');
  }
  $('#modos').onclick = (e) => { const b = e.target.closest('[data-modo]'); if (!b) return; vibrar(); modo(b.dataset.modo, true); ajustes(); };
  $('#charsLista').onclick = async (e) => { const b = e.target.closest('[data-char]'); if (!b) return; char = b.dataset.char; await B.guardar('char', char); pilhaPerfil = []; R = null; aviso('Agora você está como ' + b.textContent + '.'); entrar(); };
  B.ler('modoCor').then((k) => k && modo(k));

  // ---------------- equipe: denúncias e BK Studio
  $('#irDenuncias').onclick = async () => {
    const f = folha('Denúncias', '<p class="vazio">Carregando…</p>', 'cheia');
    const pintar = (l) => { f.innerHTML = l.length ? l.map((p) => `<div class="denuncia"><p><b>${plural(p.denuncias, 'denúncia', 'denúncias')}</b> ${esc(p.motivos || '')}</p>${carta(p)}<div class="pf__b"><button class="pilula pilula--linha" data-mantem="${p.id}">Manter</button><button class="pilula perigo-b" data-remove="${p.id}">Remover</button></div></div>`).join('') : '<p class="vazio">Nenhuma denúncia em aberto.</p>'; olhar(f); $$('[data-mantem]', f).forEach((b) => (b.onclick = async () => pintar(lista((await rede('denuncias', { manter: +b.dataset.mantem })).lista)))); $$('[data-remove]', f).forEach((b) => (b.onclick = async () => { if ((await rede('apagar', { id: +b.dataset.remove })).ok) { sumir(+b.dataset.remove); pintar(lista((await rede('denuncias')).lista)); } })); };
    const r = await rede('denuncias'); r.ok ? pintar(lista(r.lista)) : fecharFolha();
  };
  $('#irStudio').onclick = async () => {
    aviso('Abrindo o BK Studio…', 1500); try { const r = await B.portal('eu', { querStudio: true }); if (r.perfil && r.perfil.studio) { localStorage.setItem('bk:token', r.perfil.studio); localStorage.setItem('bk:conta', r.perfil.conta); } } catch (e) {}
    const f = $('#studioTela'); f.onload = () => { try { const l = f.contentDocument.createElement('link'); l.rel = 'stylesheet'; l.href = location.origin + new URL('studio-celular.css', location.href).pathname; f.contentDocument.head.append(l); } catch (e) {} };
    f.src = '/brooklyn_bkstudio/'; $('#studio').hidden = false;
  };
  function fecharStudio() { if ($('#studio').hidden) return false; $('#studio').hidden = true; $('#studioTela').src = 'about:blank'; return true; }
  $('#studioVolta').onclick = fecharStudio;

  // ---------------- liga tudo
  let ultimaTela = 'inicio';
  document.addEventListener('click', (e) => { if (e.target.closest('.abas [data-ir=perfil]')) pilhaPerfil = []; }, true);
  document.addEventListener('bk:tela', ({ detail: t }) => { fecharFolha(); if (t === 'perfil') perfil(); else if (['inicio', 'buscar', 'reels', 'avisos'].includes(t)) { ultimaTela = t; pilhaPerfil = []; } if (t === 'reels') reels(); if (t === 'buscar') explorar(); if (t === 'avisos') atividade(); document.body.classList.toggle('em-reels', t === 'reels'); });
  document.addEventListener('bk:conta', (e) => { conta = e.detail; R = null; entrar(); });
  window.BKRede = { feed: () => feed(false), seguindo, stories, voltar: () => fecharStudio() || fecharEditor() || fecharFolha() || (!B.storyAberto() && $('#t-perfil').classList.contains('ativa') && pilhaPerfil.length > 0 && (voltarPerfil(), true)) };
  if (!B.logado()) { ajustes(); pintarFeed(); }
})();
