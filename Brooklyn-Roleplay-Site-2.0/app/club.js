// =========================================================
// MIAUH CLUB — comunidades com canais. As oficiais só abrem pra quem tem a permissão no jogo.
// =========================================================
(() => {
  'use strict';
  const B = window.BKApp, R = window.BKR, { esc, aviso, vibrar, ir } = B, { rede, folha, fecharFolha, svg, IC, lista, img, olhar, nada, plural } = R;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const I = {
    hospital: '<path d="M12 5v14M5 12h14" stroke-width="4.500"/>', mecanico: '<path d="M14.500 6.500a4.200 4.200 0 0 0-5.600 5.200L4 16.600 7.400 20l4.900-4.900a4.200 4.200 0 0 0 5.200-5.600l-2.700 2.700-2.700-.7-.7-2.700z"/>',
    policia: '<path d="M12 3l7.500 2.800v5.700c0 4.700-3.200 7.700-7.500 9.500-4.300-1.800-7.500-4.800-7.500-9.500V5.800z"/><path d="m12 8.300 1.100 2.300 2.500.3-1.800 1.700.4 2.500-2.200-1.200-2.200 1.200.4-2.500-1.800-1.700 2.500-.3z"/>',
    groove: '<path d="M4 17.500h16M5 17l-1-9 4.500 4L12 5.500 15.500 12 20 8l-1 9z"/>', balas: '<path d="M12 3.500 19 9l-7 11.500L5 9zM5 9h14M12 3.500 9 9l3 11.500L15 9z"/>',
    mega: '<path d="M4 10v4h3l7 4.500v-13L7 10zM17.500 9.500a3.500 3.500 0 0 1 0 5"/>', hash: '<path d="M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h16M3.500 15h16"/>', cadeado: '<path d="M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13z"/>', convite: '<path d="M4 6.500h16V10a2 2 0 0 0 0 4v3.500H4V14a2 2 0 0 0 0-4zM14 6.500v11"/>', lapis: '<path d="m5 19 1-4L16 5l3 3L9 18z"/>',
  };
  const emblema = (c, cls = '') => `<span class="emb ${cls}" style="--c:${esc(c.cor || '#89cff0')}">${c.foto ? img(c.foto) : c.oficial ? svg(I[c.oficial] || I.policia) : `<b>${esc((c.tag || c.nome || '?').slice(0, 3))}</b>`}</span>`;
  const verif = (c) => c.oficial ? '<em class="of">Oficial</em>' : R.selo(c.verificado);
  const CARGO = { dono: 'Dono', adm: 'Administrador', mod: 'Moderador', membro: 'Membro' };
  let atual = null, C = null;

  const bolha = (n) => (n ? `<em class="n">${n > 99 ? '99+' : n}</em>` : '');
  const linha = (c) => `<button class="clube" data-clube="${c.id}">${emblema(c)}<span><b>${esc(c.nome)}${verif(c)}</b><small>${plural(c.membros, 'membro', 'membros')}${c.descr ? ' · ' + esc(c.descr) : ''}</small></span>${bolha(c.novas)}</button>`;
  function contar(d) { const n = lista(d.oficiais).concat(lista(d.meus)).reduce((t, c) => t + (c.novas || 0), 0), b = $('#clubN'); b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }
  async function pintar(quieto) {
    const a = $('#t-club'), topo = `<div class="topo-tela topo-tela--linha"><h1>Miauh Club</h1><div class="barra__dir"><button class="redondo" data-convite aria-label="Entrar com convite">${svg(I.convite)}</button><button class="redondo redondo--azul" data-criarclube aria-label="Criar comunidade">${svg('<path d="M12 5v14M5 12h14"/>')}</button></div></div>`;
    if (R.estado() !== 'pronto') { a.innerHTML = `<div class="topo-tela topo-tela--raiz"><h1>Miauh Club</h1></div>${R.porta()}`; return; }
    if (!quieto && !a.dataset.ok) a.innerHTML = topo + '<p class="vazio">Carregando…</p>';
    const d = await rede('clubs', {}, true); if (!d.ok) { if (!quieto) a.innerHTML = topo + nada('O Club não abriu', esc(d.chegando ? 'Falta só o servidor da cidade reiniciar.' : d.erro || 'Tente de novo.')); return; }
    contar(d); a.dataset.ok = 1; const meus = lista(d.meus), outros = lista(d.descobrir);
    a.innerHTML = topo + `<h2 class="secao">Oficiais da cidade</h2><div class="oficiais">${lista(d.oficiais).map((c) => `<button class="oficial ${c.cargo ? '' : 'fora'}" data-clube="${c.id}" style="--c:${esc(c.cor)}">${svg(I[c.oficial])}<b>${esc(c.nome)}</b><small>${c.cargo ? (c.membros ? plural(c.membros, 'membro', 'membros') : 'Toque pra entrar') : 'Só pra quem trabalha lá'}</small>${c.cargo ? bolha(c.novas) : `<i>${svg(I.cadeado)}</i>`}</button>`).join('')}</div>
      <h2 class="secao">Suas comunidades</h2>${meus.length ? meus.map(linha).join('') : `<div class="cartao clube-vazio"><b>Monte a sua turma</b><p>Crie uma comunidade pra sua fac de rua, seu grupo de racha ou só os amigos. Você escolhe os canais e quem entra.</p><button class="pilula" data-criarclube>Criar comunidade</button></div>`}
      <h2 class="secao">Descobrir</h2>${outros.length ? outros.map(linha).join('') : '<p class="vazio">Nenhuma comunidade aberta por enquanto. A sua pode ser a primeira.</p>'}`; olhar(a);
  }
  // ---------------- uma comunidade
  async function abrir(id, canal) {
    atual = id; C = null; $('#t-comunidade').innerHTML = '<p class="vazio">Carregando…</p>'; ir('comunidade'); await ver();
    if (canal && C && !C.fora) { const k = lista(C.canais).find((x) => x.id === canal); if (k) entrarCanal(k); }
  }
  async function ver(quieto) {
    const id = atual, r = await rede('club', { id }, true); if (id !== atual) return; if (!r.ok) { if (!quieto) { aviso(r.erro || 'Não abriu.'); ir('club'); } return; } mostrar(r);
  }
  function mostrar(r) {
    const c = C = { ...r.club, fora: r.fora }, a = $('#t-comunidade'), chefe = c.cargo === 'dono' || c.cargo === 'adm';
    const topo = `<div class="cl-capa" style="--c:${esc(c.cor)}">${c.capa ? img(c.capa) : ''}<div class="capa__b"><button class="redondo" data-ir="club" aria-label="Voltar">${IC.volta}</button>${c.cargo ? `<button class="redondo" data-clopcoes aria-label="Opções">${IC.mais}</button>` : ''}</div></div><div class="cl-cab">${emblema(c, 'g')}<h1>${esc(c.nome)}${verif(c)}</h1><small>${esc(c.tag)}${c.membros ? ' · ' + plural(c.membros, 'membro', 'membros') : ''}${c.cargo && !c.oficial ? ' · você é ' + CARGO[c.cargo].toLowerCase() : ''}</small>${c.descr ? `<p>${esc(c.descr)}</p>` : ''}</div>`;
    if (c.fora) a.innerHTML = topo + (c.oficial ? `<div class="cl-trava">${svg(I.cadeado)}<h2>Grupo oficial da cidade</h2><p>Só entra quem trabalha lá dentro do jogo. Quando o seu personagem ganhar o cargo, este grupo abre sozinho aqui.</p></div>` : c.privado ? `<div class="cl-trava">${svg(I.cadeado)}<h2>Comunidade fechada</h2><p>Peça o código do convite pra alguém de dentro.</p><button class="pilula" data-convite>Tenho um convite</button></div>` : `<div class="cl-trava"><button class="pilula" data-clentrar>Entrar na comunidade</button></div>`);
    else a.innerHTML = topo + `<div class="canais"><h2 class="secao">Canais${chefe ? `<button data-canalnovo aria-label="Criar canal">${svg('<path d="M12 5v14M5 12h14"/>')}</button>` : ''}</h2>${lista(c.canais).map((k) => `<button class="canal ${k.novas ? 'nova' : ''}" data-canal="${k.id}">${svg(k.avisos ? I.mega : I.hash)}<span><b>${esc(k.nome)}</b>${k.ult ? `<small>${esc(k.ult)}</small>` : ''}</span>${bolha(k.novas)}</button>`).join('')}</div><div class="cl-b"><button class="pilula pilula--linha" data-clmembros>Ver membros</button>${c.codigo ? '<button class="pilula" data-clconvidar>Convidar</button>' : ''}</div>`;
    olhar(a);
  }
  const entrarCanal = (k) => R.abrirZap({ canal: k.id, nome: k.nome, club: C.nome, av: emblema(C) });
  function opcoes() {
    const c = C, chefe = c.cargo === 'dono' || c.cargo === 'adm';
    const f = folha('', `<div class="menu">${chefe ? '<button data-o="editar">Editar comunidade</button><button data-o="canais">Gerenciar canais</button>' : ''}<button data-o="tag">Mostrar a tag no meu perfil</button>${c.cargo === 'dono' && !c.oficial ? '<button data-o="apagar" class="perigo">Apagar comunidade</button>' : c.oficial ? '' : '<button data-o="sair" class="perigo">Sair da comunidade</button>'}<button data-o="x">Cancelar</button></div>`);
    f.onclick = async (e) => {
      const o = e.target.closest('[data-o]'); if (!o) return; const k = o.dataset.o;
      if ((k === 'apagar' || k === 'sair') && !o.dataset.certeza) { o.dataset.certeza = 1; o.textContent = 'Toque de novo pra confirmar'; return; }
      fecharFolha();
      if (k === 'editar') formulario(c); if (k === 'canais') canais();
      if (k === 'tag') { const x = (R.eu().x && !Array.isArray(R.eu().x)) ? R.eu().x : {}; if ((await rede('editar', { extra: { ...x, club: c.id } })).ok) { aviso('A tag ' + c.tag + ' está no seu perfil.'); R.mudarEU({ x: { ...x, club: c.id } }); } }
      if (k === 'apagar' && (await rede('club_apagar', { id: c.id })).ok) { aviso('Comunidade apagada.'); ir('club'); }
      if (k === 'sair' && (await rede('club_sair', { id: c.id })).ok) { aviso('Você saiu.'); ir('club'); }
    };
  }
  function canais() {
    const f = folha('Canais', `<div class="menu">${lista(C.canais).map((k) => `<button data-k="${k.id}">${k.avisos ? '📣' : '#'} ${esc(k.nome)}</button>`).join('')}<button data-k="0">+ Criar canal</button></div>`);
    f.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { fecharFolha(); editarCanal(lista(C.canais).find((k) => k.id === +b.dataset.k)); } };
  }
  function editarCanal(k) {
    const f = folha(k ? 'Editar canal' : 'Novo canal', `<form class="forma"><label class="campo"><span>Nome</span><input name="nome" maxlength="24" value="${esc(k ? k.nome : '')}" placeholder="ex.: racha de sexta" /></label><label class="chave"><span><b>Só a chefia escreve</b><small>Bom pra avisos. Todo mundo recebe notificação.</small></span><input type="checkbox" name="av" ${k && k.avisos ? 'checked' : ''} /><i></i></label><button class="pilula">${k ? 'Salvar' : 'Criar'}</button>${k ? '<button type="button" class="pilula pilula--linha perigo" data-tirar>Apagar canal e mensagens</button>' : ''}</form>`);
    $('form', f).onsubmit = async (e) => { e.preventDefault(); const r = await rede('club_canal', { id: C.id, canal: k && k.id, nome: e.target.nome.value.trim(), avisos: e.target.av.checked }); if (r.ok) { fecharFolha(); mostrar(r); } };
    const t = $('[data-tirar]', f); if (t) t.onclick = async () => { if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = 'Toque de novo pra confirmar'; return; } const r = await rede('club_canal', { id: C.id, canal: k.id, apagar: true }); if (r.ok) { fecharFolha(); mostrar(r); } };
  }
  const CORES = ['#89cff0', '#2f6fdc', '#8b3dd6', '#e0559b', '#e5484d', '#f0892b', '#d9b01c', '#2f9e4f', '#12a594', '#3a4453'];
  function formulario(c) {
    const novo = {}; let cor = c ? c.cor : CORES[0];
    const e = R.editor(`<header><button class="voltar" data-fecha aria-label="Cancelar">${IC.x}</button><h1>${c ? 'Editar comunidade' : 'Nova comunidade'}</h1><button class="pilula" data-vai>${c ? 'Salvar' : 'Criar'}</button></header>
      <div class="cl-previa"><button data-foto aria-label="Trocar foto">${emblema(c || { cor, tag: '?' }, 'g')}<i>${IC.foto}</i></button></div><form class="forma">${c && c.oficial ? '' : `<label class="campo"><span>Nome</span><input name="nome" maxlength="28" value="${esc(c ? c.nome : '')}" placeholder="ex.: Bonde da Madrugada" /></label>`}
      ${c ? '' : '<label class="campo"><span>Tag (2 a 4 letras)</span><input name="tag" maxlength="4" autocapitalize="characters" placeholder="ex.: BDM" /></label>'}<label class="campo"><span>Sobre</span><textarea name="descr" rows="3" maxlength="200" placeholder="Do que é a comunidade?">${esc(c ? c.descr : '')}</textarea></label>
      <div class="campo"><span>Cor</span><div class="cores">${CORES.map((x) => `<button type="button" data-cor="${x}" aria-pressed="${x === cor}" aria-label="Cor ${x}" style="--c:${x}"></button>`).join('')}</div></div>
      ${c && c.oficial ? '' : `<label class="chave"><span><b>Fechada</b><small>Só entra quem tem o convite e ela não aparece em Descobrir.</small></span><input type="checkbox" name="privado" ${!c || c.privado ? 'checked' : ''} /><i></i></label>`}</form>`);
    const prev = () => { const m = $('.cl-previa .emb', e); m.style.setProperty('--c', cor); const b = $('b', m); if (b && !c) b.textContent = ($('[name=tag]', e).value || '?').toUpperCase().slice(0, 3); };
    $('.cores', e).onclick = (ev) => { const b = ev.target.closest('[data-cor]'); if (!b) return; cor = b.dataset.cor; $$('[data-cor]', e).forEach((x) => x.setAttribute('aria-pressed', x === b)); prev(); }; const tg = $('[name=tag]', e); if (tg) tg.oninput = prev;
    $('[data-foto]', e).onclick = async () => { const [a] = await R.pegar(false); if (!a) return; try { novo.foto = await R.encolher(a, 480); $('.cl-previa .emb', e).innerHTML = `<img class="ok" src="${novo.foto}" alt="" />`; } catch (x) { aviso(x.message); } };
    $('[data-vai]', e).onclick = async (ev) => {
      const b = ev.currentTarget, f = $('form', e); b.disabled = true;
      try { const d = { id: c && c.id, descr: f.descr.value.trim(), cor }; if (f.nome) d.nome = f.nome.value.trim(); if (f.tag) d.tag = f.tag.value.trim(); if (f.privado) d.privado = f.privado.checked; if (novo.foto) d.foto = await R.subir(novo.foto); const r = await rede(c ? 'club_editar' : 'club_criar', d); if (!r.ok) throw 0; R.fecharEditor(); vibrar(); atual = r.club.id; ir('comunidade'); mostrar(r); if (!c) aviso('Comunidade criada! Agora convide a galera.'); }
      catch (x) { if (x && x.message) aviso(x.message); b.disabled = false; }
    };
  }
  function convite() {
    const f = folha('Entrar com convite', '<form class="forma"><label class="campo"><span>Código</span><input name="c" maxlength="9" autocapitalize="characters" autocomplete="off" placeholder="ex.: K7M2PQX" /></label><button class="pilula">Entrar</button></form>');
    $('form', f).onsubmit = async (e) => { e.preventDefault(); const r = await rede('club_entrar', { codigo: e.target.c.value }); if (r.ok) { fecharFolha(); atual = r.club.id; ir('comunidade'); mostrar(r); aviso('Bem-vindo à ' + r.club.nome + '!'); } };
  }
  async function membros() {
    const f = folha('Membros', '<p class="vazio">Carregando…</p>', 'alta'), c = C, meu = { dono: 4, adm: 3, mod: 2, membro: 1 }, eu = meu[c.cargo] || 0;
    const p = (l) => { f.innerHTML = `<div class="pessoas">${l.map((m) => `<div><button class="quem" data-u="${esc(m.usuario)}">${R.rostoDe(m)}<span><b>${esc(m.usuario)}${R.selo(m.verificado)}</b><small>${CARGO[m.cargo]}</small></span></button>${!m.eu && eu >= 2 && eu > meu[m.cargo] ? `<button class="mais" data-m="${esc(m.usuario)}" aria-label="Opções de ${esc(m.usuario)}">${IC.mais}</button>` : ''}</div>`).join('')}</div>`; olhar(f);
      $$('[data-m]', f).forEach((b) => (b.onclick = () => { const u = b.dataset.m; f.innerHTML = `<div class="menu"><p class="vazio">@${esc(u)}</p>${eu >= 3 ? ['adm', 'mod', 'membro'].filter((k) => meu[k] < eu).map((k) => `<button data-f="${k}">Tornar ${CARGO[k].toLowerCase()}</button>`).join('') : ''}${c.cargo === 'dono' && !c.oficial ? '<button data-f="dono">Passar a comunidade pra essa pessoa</button>' : ''}${c.oficial ? '' : '<button data-f="expulsar" class="perigo">Remover da comunidade</button>'}<button data-f="">Voltar</button></div>`;
        $$('[data-f]', f).forEach((x) => (x.onclick = async () => { const k = x.dataset.f; if (!k) return p(l); if ((k === 'dono' || k === 'expulsar') && !x.dataset.certeza) { x.dataset.certeza = 1; x.textContent = 'Toque de novo pra confirmar'; return; } const r = await rede('club_membro', { id: c.id, usuario: u, fazer: k }); p(r.ok ? lista(r.lista) : l); if (k === 'dono' && r.ok) ver(true); })); })); };
    const r = await rede('club_membros', { id: c.id }); r.ok ? p(lista(r.lista)) : fecharFolha();
  }
  document.addEventListener('click', async (e) => {
    const t = (s) => e.target.closest(s); let b;
    if ((b = t('[data-clube]'))) return abrir(+b.dataset.clube);
    if (t('[data-criarclube]')) return R.pronto() && formulario(); if (t('[data-convite]')) return R.pronto() && convite();
    if (!C) return; if ((b = t('[data-canal]'))) return entrarCanal(lista(C.canais).find((k) => k.id === +b.dataset.canal));
    if (t('[data-clopcoes]')) return opcoes(); if (t('[data-canalnovo]')) return editarCanal(); if (t('[data-clmembros]')) return membros();
    if (t('[data-clentrar]')) { const r = await rede('club_entrar', { id: C.id }); if (r.ok) mostrar(r); return; }
    if (t('[data-clconvidar]')) { const x = `Entra na nossa comunidade "${C.nome}" no Miauh! Toque em Club, depois no ingresso, e use o código ${C.codigo}`; aviso((await B.copiar(x)) ? 'Convite copiado! Código ' + C.codigo : 'Código: ' + C.codigo, 5000); }
  });
  document.addEventListener('bk:tela', ({ detail: t }) => { if (t === 'club') pintar(); $('.aba-club').classList.toggle('ativa', t === 'club' || t === 'comunidade'); });
  document.addEventListener('bk:fechouZap', () => { if ($('#t-comunidade').classList.contains('ativa')) ver(true); });
  document.addEventListener('bk:rede', async ({ detail: s }) => { if ($('#t-club').classList.contains('ativa')) pintar(); else if (s === 'pronto') { const d = await rede('clubs', {}, true); if (d.ok) contar(d); } });
  setInterval(() => { if (document.hidden || R.travado() || R.estado() !== 'pronto' || !$('#zap').hidden) return; if ($('#t-club').classList.contains('ativa')) pintar(true); else if ($('#t-comunidade').classList.contains('ativa') && $('#folha').hidden && $('#editor').hidden) ver(true); }, 9000);
  window.BKClub = { abrir, emblema };
})();
