/* =========================================================
   BROOKLYN ROLEPLAY — PORTAL
   Fala com o servidor do jogo por /api/mta/bk_portal (a Vercel repassa
   para o MTA). Login = mesma conta e senha do jogo.
   ========================================================= */
(() => {
'use strict';
const PORTAL = {
  discord: 'https://discord.gg/KSP7CSW2YY',
  ip: '191.96.78.19:22077',
};
window.PORTAL = PORTAL;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => (Number(n) || 0).toLocaleString('pt-BR');
const data = ts => ts ? new Date(ts * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const dataHora = ts => ts ? new Date(ts * 1000).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const tempo = s => { s = s | 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${fmt(h)}h ${m}min` : `${m}min`; };
const ini = s => String(s || '?').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || '?';
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------- servidor
let TOKEN = ls.get('bk:portal');
async function api(acao, dados = {}) {
  let r;
  try {
    const res = await fetch('/api/mta/bk_portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([acao, dados, TOKEN || '']) });
    if (!res.ok) throw new Error('http ' + res.status);
    const j = await res.json();
    r = Array.isArray(j) ? j[0] : j;
  } catch (e) {
    return { ok: false, erro: 'A cidade não respondeu agora. O servidor pode estar reiniciando — tente em alguns segundos.' };
  }
  if (r && (r.sair || r.sessaoExpirada)) { TOKEN = null; ls.set('bk:portal', null); ls.set('bk:eu', null); }
  return r || { ok: false, erro: 'Sem resposta.' };
}
PORTAL.api = api;

function toast(t, erro) {
  let e = $('#p-toast');
  if (!e) { e = document.createElement('div'); e.id = 'p-toast'; e.className = 'p-toast'; document.body.appendChild(e); }
  e.textContent = t; e.className = 'p-toast on' + (erro ? ' erro' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => e.className = 'p-toast', 3600);
}

// imagens do jogo (fotos dos personagens, itens) chegam em pedaços
const IMG = {};
async function imagens(raiz = document) {
  const falta = [...new Set($$('img[data-src]', raiz).map(i => i.dataset.src).filter(c => !(c in IMG)))];
  for (let i = 0; i < falta.length; i += 4) {
    const parte = falta.slice(i, i + 4);
    parte.forEach(c => IMG[c] = null);
    const r = await api('imagens', { caminhos: parte });
    parte.forEach(c => { const v = r.imagens?.[c]; IMG[c] = Array.isArray(v) ? v.join('') : (v || false); });
  }
  $$('img[data-src]', raiz).forEach(img => {
    const s = IMG[img.dataset.src];
    if (s) { img.src = s; img.removeAttribute('data-src'); }
    else if (s === false) { const pai = img.parentElement; img.remove(); if (pai && pai.dataset.ini) pai.textContent = pai.dataset.ini; }
  });
}

// ---------------------------------------------------------------- cabeçalho (conta)
function eu() { try { return JSON.parse(ls.get('bk:eu') || 'null'); } catch (e) { return null; } }
function botaoConta() {
  const el = $('#p-conta'); if (!el) return;
  const e = TOKEN && eu();
  if (e) {
    el.innerHTML = `${e.equipe ? `<a class="btn btn--primary p-studio" href="/studio" title="Abrir o BK Studio"><span>BK Studio</span></a>` : ''}<a class="p-conta" href="/perfil"><span class="p-ini" data-ini="${esc(ini(e.nome))}">${e.foto ? `<img data-src="${esc(e.foto)}" alt="">` : esc(ini(e.nome))}</span><span class="hide-sm">${esc(e.nome)}</span></a>`;
    imagens(el);
  } else {
    el.innerHTML = `<a class="btn btn--glass" href="/perfil"><span>Entrar</span></a>`;
  }
}

// ================================================================ PÁGINAS
const PAG = {};

// ---------------------------------------------------------------- /perfil (login + meu perfil)
PAG.perfil = async () => {
  const raiz = $('#p-raiz');
  if (!TOKEN) return telaLogin(raiz);
  raiz.innerHTML = '<div class="p-skel" style="height:320px"></div>';
  const r = await api('eu', { querStudio: !ls.get('bk:token') });
  if (!r.ok) { if (!TOKEN) return telaLogin(raiz, r.erro); raiz.innerHTML = `<div class="p-card p-vazio">${esc(r.erro)}</div>`; return; }
  const p = r.perfil;
  ls.set('bk:eu', JSON.stringify({ nome: p.nome, conta: p.conta, foto: p.personagens[0]?.foto, equipe: p.equipe }));
  if (p.studio) { ls.set('bk:token', p.studio); ls.set('bk:conta', p.conta); }
  botaoConta();
  desenharPerfil(raiz, p, true);
};

function telaLogin(raiz, erro) {
  raiz.innerHTML = `<div class="p-card p-login">
    <img class="p-logo" src="/main/files/images/logo.png" alt="">
    <h1 class="p-h1">Entrar na <em>cidade</em></h1>
    <p class="p-sub" style="margin:10px auto 0">Use a <b>mesma conta e senha do jogo</b>. Aqui você vê seus personagens, seus itens e participa do fórum.</p>
    <form id="p-login">
      <div class="p-field"><label for="lc">Conta do jogo</label><input class="p-input" id="lc" autocomplete="username" required></div>
      <div class="p-field"><label for="ls">Senha</label><input class="p-input" id="ls" type="password" autocomplete="current-password" required></div>
      <div class="p-erro" id="le">${esc(erro || '')}</div>
      <button class="btn btn--primary btn--lg" style="width:100%;justify-content:center" id="lb"><span>Entrar</span></button>
    </form>
    <div class="p-aviso"><span>🎮</span><span>Ainda não joga? Entre no <a href="${PORTAL.discord}" target="_blank" rel="noopener" style="color:var(--orange-2)">nosso Discord</a>, faça a WL e crie sua conta no próprio jogo. Depois é só voltar aqui.</span></div>
  </div>`;
  $('#p-login').onsubmit = async ev => {
    ev.preventDefault();
    $('#lb').disabled = true; $('#le').textContent = '';
    const r = await api('entrar', { conta: $('#lc').value.trim(), senha: $('#ls').value });
    $('#lb').disabled = false;
    if (!r.ok) { $('#le').textContent = r.erro; return; }
    TOKEN = r.token; ls.set('bk:portal', TOKEN);
    if (r.studio) { ls.set('bk:token', r.studio); ls.set('bk:conta', r.conta); }   // já entra no BK Studio junto
    const volta = params.get('volta');
    if (volta && volta.startsWith('/')) location.href = volta; else PAG.perfil();
  };
}

function desenharPerfil(raiz, p, meu) {
  const pr = p.personagens[0];
  const totalJogado = p.personagens.reduce((a, c) => a + (c.jogado || 0), 0);
  raiz.innerHTML = `<div class="p-card"><div class="p-perfil-top">
      <div class="p-avatar" data-ini="${esc(ini(p.nome))}">${pr ? `<img data-src="${esc(pr.foto)}" alt="">` : esc(ini(p.nome))}</div>
      <div style="flex:1;min-width:220px"><h1 class="p-h1" style="font-size:clamp(30px,4vw,46px)">${esc(p.nome)}</h1>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="p-tag">@${esc(p.conta)}</span>${p.cargo ? `<span class="p-tag p-tag--o">${esc(p.cargo)}</span>` : ''}${p.online ? '<span class="p-tag p-tag--g">● na cidade agora</span>' : ''}</div>
        ${p.bio ? `<p class="p-sub">${esc(p.bio)}</p>` : ''}
        <div class="p-nums"><div><b>${p.personagens.length}</b><span>Personagens</span></div><div><b>${tempo(totalJogado)}</b><span>Tempo jogado</span></div><div><b>${p.topicos || 0}</b><span>Tópicos</span></div>${p.membroDesde ? `<div><b>${data(p.membroDesde)}</b><span>Na cidade desde</span></div>` : ''}${meu ? `<div><b>${fmt(p.pv)}</b><span>PV</span></div>` : ''}</div>
      </div>
      ${meu ? `<div style="display:flex;flex-direction:column;gap:8px"><a class="btn btn--glass" href="/jogador/${encodeURIComponent(p.conta)}"><span>Ver como os outros veem</span></a><button class="btn btn--glass" id="p-sair"><span>Sair</span></button></div>` : ''}
    </div></div>
    ${meu ? `<div class="p-card"><div class="p-h2">Privacidade e bio</div>
      <label class="p-switch"><input type="checkbox" id="pv-inv" ${p.invPublico ? 'checked' : ''}><i></i><span><b>Mostrar meu inventário no meu perfil público</b><br><span class="p-mute">Desligado: só você vê seus itens. Dinheiro e PV nunca aparecem para os outros.</span></span></label>
      <div class="p-field" style="margin-top:14px"><label>Bio (aparece no seu perfil)</label><input class="p-input" id="pv-bio" maxlength="300" value="${esc(p.bio || '')}" placeholder="Uma frase sobre você ou seu personagem"></div>
      <button class="btn btn--primary" id="pv-salvar"><span>Salvar</span></button></div>` : ''}
    <div class="p-card"><div class="p-h2">Personagens</div>
      ${p.personagens.length ? `<div class="p-abas">${p.personagens.map((c, i) => `<button class="p-aba ${i ? '' : 'on'}" data-i="${i}">${esc(c.nome)}</button>`).join('')}</div><div id="p-pers"></div>` : '<div class="p-vazio">Nenhum personagem criado ainda.</div>'}
    </div>`;
  const mostrar = i => {
    const c = p.personagens[i];
    $$('.p-aba', raiz).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    const inv = c.inventario;
    $('#p-pers', raiz).innerHTML = `<div class="p-pers">
      <div class="p-foto" data-ini="sem foto"><img data-src="${esc(c.foto)}" alt="${esc(c.nome)}"></div>
      <div><h2 style="font-size:26px">${esc(c.nome)}</h2>
        <div class="p-kv">${c.idJogo ? `<div><span>ID na cidade</span><b>${esc(c.idJogo)}</b></div>` : ''}${c.idade ? `<div><span>Idade</span><b>${esc(c.idade)} anos</b></div>` : ''}${c.genero ? `<div><span>Gênero</span><b>${c.genero === 'male' ? 'Masculino' : c.genero === 'female' ? 'Feminino' : esc(c.genero)}</b></div>` : ''}${c.nacionalidade ? `<div><span>Nacionalidade</span><b>${esc(c.nacionalidade)}</b></div>` : ''}<div><span>Tempo jogado</span><b>${tempo(c.jogado)}</b></div><div><span>Criado em</span><b>${data(c.criado)}</b></div>${c.dinheiro != null ? `<div><span>Dinheiro</span><b>R$ ${fmt(c.dinheiro)}</b></div>` : ''}</div>
        ${c.historia ? `<div class="p-h2" style="margin-top:18px">História</div><div class="p-hist">${esc(c.historia)}</div>` : ''}
        <div class="p-h2" style="margin-top:22px">Inventário</div>
        ${inv ? (inv.length ? `<div class="p-itens">${inv.map(it => `<div class="p-item ${it.raridade ? 'p-item--' + esc(it.raridade) : ''}" title="${esc(it.nome)}"><img data-src="${esc(it.img)}" alt=""><span class="q">x${fmt(it.qtd)}</span><span class="n">${esc(it.nome)}</span></div>`).join('')}</div>` : '<div class="p-mute">Inventário vazio.</div>') : '<div class="p-mute">🔒 O jogador deixou o inventário privado.</div>'}
      </div></div>`;
    imagens(raiz);
  };
  $$('.p-aba', raiz).forEach(b => b.onclick = () => mostrar(+b.dataset.i));
  if (p.personagens.length) mostrar(0); else imagens(raiz);
  if (meu) {
    $('#p-sair').onclick = async () => { await api('sair'); TOKEN = null; ls.set('bk:portal', null); ls.set('bk:eu', null); ls.set('bk:token', null); botaoConta(); PAG.perfil(); };
    $('#pv-salvar').onclick = async () => { const r = await api('preferencias', { invPublico: $('#pv-inv').checked, bio: $('#pv-bio').value }); toast(r.ok ? r.msg : r.erro, !r.ok); };
  }
}

// ---------------------------------------------------------------- /jogador/:conta (perfil público) e busca
PAG.jogador = async () => {
  const raiz = $('#p-raiz');
  const conta = decodeURIComponent((location.pathname.match(/^\/jogador\/([^/]+)/) || [])[1] || params.get('c') || '');
  if (!conta) return PAG.jogadores();
  raiz.innerHTML = '<div class="p-skel" style="height:320px"></div>';
  const r = await api('perfil', { conta });
  if (!r.ok) { raiz.innerHTML = `<div class="p-card p-vazio">${esc(r.erro)}</div>`; return; }
  document.title = r.perfil.nome + ' · Brooklyn Roleplay';
  desenharPerfil(raiz, r.perfil, false);
};

PAG.jogadores = () => {
  const raiz = $('#p-raiz');
  raiz.innerHTML = `<div class="p-top"><div><h1 class="p-h1">Moradores de <em>Brooklyn</em></h1><p class="p-sub">Procure um jogador pelo nome do personagem ou pela conta.</p></div></div>
    <div class="p-card"><input class="p-input" id="pb" placeholder="Digite um nome…" autofocus><div id="pl" style="margin-top:16px"><div class="p-vazio">Digite pelo menos 2 letras.</div></div></div>`;
  let tm;
  $('#pb').oninput = e => { clearTimeout(tm); tm = setTimeout(async () => {
    const r = await api('buscar', { texto: e.target.value.trim() });
    const l = r.lista || [];
    $('#pl').innerHTML = l.length ? `<div class="p-lista-jog">${l.map(j => `<a class="p-jog" href="/jogador/${encodeURIComponent(j.conta)}"><span class="p-ini" data-ini="${esc(ini(j.nome))}"><img data-src="${esc(j.foto)}" alt=""></span><div><b>${esc(j.nome)}</b><div class="p-mute">@${esc(j.conta)}${j.cargo ? ' · ' + esc(j.cargo) : ''}</div></div></a>`).join('')}</div>` : '<div class="p-vazio">Ninguém encontrado.</div>';
    imagens($('#pl'));
  }, 300); };
};

// ---------------------------------------------------------------- /forum
const ICONE = { anuncios: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>', geral: '<path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.3A8 8 0 1 1 21 12z"/>', sugestoes: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z"/>', ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>', denuncias: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M12 8v5M12 16h.01"/>' };
const svg = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONE[n] || ICONE.geral}</svg>`;
const STATUS = { aberta: 'p-tag--y', 'em análise': 'p-tag--o', resolvida: 'p-tag--g', recusada: 'p-tag--r' };

PAG.forum = async () => {
  const cat = (location.pathname.match(/^\/forum\/([a-z]+)/) || [])[1] || params.get('cat');
  if (cat) return categoria(cat);
  const raiz = $('#p-raiz');
  raiz.innerHTML = `<div class="p-top"><div><h1 class="p-h1">Fórum da <em>cidade</em></h1><p class="p-sub">Converse, sugira, peça ajuda e denuncie. Todo mundo lê; para postar, entre com a sua conta do jogo.</p></div></div><div class="p-skel" style="height:300px"></div>`;
  const r = await api('forum');
  if (!r.ok) { raiz.lastChild.outerHTML = `<div class="p-card p-vazio">${esc(r.erro)}</div>`; return; }
  raiz.lastChild.outerHTML = `<div class="p-grid p-side"><div class="p-card"><div class="p-h2">Últimas conversas</div>${r.recentes.length ? r.recentes.map(t => `<a class="p-top-item" href="/forum/topico/${t.id}"><div><b>${esc(t.titulo)}</b><div class="p-mute">${esc(t.autor)} · ${dataHora(t.atualizado)}</div></div><span class="p-tag">${t.respostas} resp.</span></a>`).join('') : '<div class="p-vazio">Ainda não tem nada. Seja o primeiro!</div>'}</div>
    <div>${r.categorias.map(c => `<a class="p-cat" href="/forum/${c.id}"><div class="p-cat__ic">${svg(c.id)}</div><div><b>${esc(c.nome)}</b><div class="p-mute">${esc(c.desc)}</div>${c.ultimo ? `<div class="p-mute" style="font-size:12.5px;margin-top:4px">Último: ${esc(c.ultimo.titulo)}</div>` : ''}</div><div class="n">${c.topicos != null ? `<b>${c.topicos}</b>tópicos` : '🔒'}</div></a>`).join('')}</div></div>`;
};

async function categoria(cat) {
  const raiz = $('#p-raiz');
  raiz.innerHTML = '<div class="p-skel" style="height:300px"></div>';
  const r = await api('topicos', { cat });
  if (!r.ok) { raiz.innerHTML = `<div class="p-card p-vazio">${esc(r.erro)}${!TOKEN ? `<br><br><a class="btn btn--primary" href="/perfil?volta=${encodeURIComponent(location.pathname)}"><span>Entrar</span></a>` : ''}</div>`; return; }
  const c = r.categoria;
  document.title = c.nome + ' · Fórum · Brooklyn Roleplay';
  const podePostar = TOKEN && (!c.soEquipe || eu()?.equipe);
  raiz.innerHTML = `<div class="p-top"><div><a class="p-mute" href="/forum">← Fórum</a><h1 class="p-h1" style="margin-top:6px">${esc(c.nome)}</h1><p class="p-sub">${esc(c.desc)}</p></div>
    <div class="p-acoes">${c.soEquipe && !eu()?.equipe ? '' : TOKEN ? `<button class="btn btn--primary" id="p-novo"><span>${c.id === 'denuncias' ? 'Fazer denúncia' : 'Novo tópico'}</span></button>` : `<a class="btn btn--primary" href="/perfil?volta=${encodeURIComponent(location.pathname)}"><span>Entrar para postar</span></a>`}</div></div>
    <div id="p-form"></div>
    <div class="p-card">${r.lista.length ? r.lista.map(t => `<a class="p-top-item" href="/forum/topico/${t.id}"><div><b>${t.fixo ? '📌 ' : ''}${t.trancado ? '🔒 ' : ''}${esc(t.titulo)}</b><div class="p-mute">${esc(t.autor)} · ${dataHora(t.criado)}</div></div><div style="display:flex;gap:6px;align-items:center">${t.status ? `<span class="p-tag ${STATUS[t.status] || ''}">${esc(t.status)}</span>` : ''}<span class="p-tag">${t.respostas} resp.</span></div></a>`).join('') : `<div class="p-vazio">${c.id === 'denuncias' ? 'Você ainda não fez nenhuma denúncia.' : 'Nenhum tópico ainda.'}</div>`}</div>`;
  $('#p-novo')?.addEventListener('click', () => formNovo(c));
  if (podePostar && params.get('novo')) formNovo(c);
}

function formNovo(c) {
  const f = $('#p-form');
  const den = c.id === 'denuncias';
  f.innerHTML = `<div class="p-card" style="margin-bottom:18px"><div class="p-h2">${den ? 'Nova denúncia' : 'Novo tópico'}</div>
    ${den ? `<p class="p-mute" style="margin:-6px 0 14px">Só você e a equipe veem a denúncia. Quanto mais detalhes e provas, mais rápido a equipe resolve.</p><div class="p-den"><div class="p-field"><label>Quem você denuncia</label><input class="p-input" id="nd-a" maxlength="80" placeholder="Nome do personagem ou ID"></div><div class="p-field"><label>Quando aconteceu</label><input class="p-input" id="nd-q" maxlength="60" placeholder="Ex: hoje, 21h"></div><div class="p-field"><label>Provas (links)</label><input class="p-input" id="nd-p" maxlength="800" placeholder="YouTube, Imgur, Medal…"></div></div>` : ''}
    <div class="p-field"><label>Título</label><input class="p-input" id="nt" maxlength="90" placeholder="${den ? 'Resumo da denúncia' : 'Sobre o que é?'}"></div>
    <div class="p-field"><label>${den ? 'O que aconteceu' : 'Mensagem'}</label><textarea class="p-text" id="nx" maxlength="5000"></textarea></div>
    <div class="p-erro" id="ne"></div>
    <div style="display:flex;gap:10px"><button class="btn btn--primary" id="nok"><span>Publicar</span></button><button class="btn btn--glass" id="nno"><span>Cancelar</span></button></div></div>`;
  $('#nt').focus();
  $('#nno').onclick = () => f.innerHTML = '';
  $('#nok').onclick = async () => {
    $('#nok').disabled = true;
    const r = await api('criar', { cat: c.id, titulo: $('#nt').value, texto: $('#nx').value, extra: den ? { acusado: $('#nd-a').value, quando: $('#nd-q').value, provas: $('#nd-p').value } : null });
    $('#nok').disabled = false;
    if (!r.ok) { $('#ne').textContent = r.erro; return; }
    toast(r.msg); location.href = '/forum/topico/' + r.id;
  };
}

// ---------------------------------------------------------------- /forum/topico/:id
PAG.topico = async () => {
  const raiz = $('#p-raiz');
  const id = (location.pathname.match(/\/topico\/(\d+)/) || [])[1] || params.get('id');
  raiz.innerHTML = '<div class="p-skel" style="height:300px"></div>';
  const r = await api('topico', { id });
  if (!r.ok) { raiz.innerHTML = `<div class="p-card p-vazio">${esc(r.erro)}</div>`; return; }
  const t = r.topico;
  document.title = t.titulo + ' · Fórum · Brooklyn Roleplay';
  const post = (p, principal) => `<div class="p-post"><div class="p-post__autor"><a href="/jogador/${encodeURIComponent(p.conta)}"><div class="p-avatar" data-ini="${esc(ini(p.autor))}">${p.foto ? `<img data-src="${esc(p.foto)}" alt="">` : esc(ini(p.autor))}</div></a><div><b><a href="/jogador/${encodeURIComponent(p.conta)}">${esc(p.autor)}</a></b>${p.cargo ? `<span class="p-tag p-tag--o" style="margin-top:6px">${esc(p.cargo)}</span>` : ''}</div></div>
    <div class="p-post__corpo"><div class="data">${dataHora(p.criado)}${!principal && r.podeModerar ? ` <button class="p-btn-sm p-btn-sm--r" data-apr="${p.id}">apagar</button>` : ''}</div>
    ${principal && t.extra && t.extra.acusado !== undefined ? `<div class="p-kv"><div><span>Denunciado</span><b>${esc(t.extra.acusado || '—')}</b></div><div><span>Quando</span><b>${esc(t.extra.quando || '—')}</b></div><div><span>Provas</span><b style="word-break:break-all">${esc(t.extra.provas || '—')}</b></div></div>` : ''}
    <div class="p-post__texto">${esc(p.texto)}</div></div></div>`;
  raiz.innerHTML = `<div class="p-top"><div><a class="p-mute" href="/forum/${esc(t.cat)}">← ${esc(r.categoria || 'Fórum')}</a><h1 class="p-h1" style="margin-top:6px;font-size:clamp(28px,4vw,44px)">${t.fixo ? '📌 ' : ''}${esc(t.titulo)}</h1>
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">${t.status ? `<span class="p-tag ${STATUS[t.status] || ''}">${esc(t.status)}</span>` : ''}${t.trancado ? '<span class="p-tag">🔒 trancado</span>' : ''}<span class="p-tag">${t.respostas} respostas</span></div></div></div>
    ${r.podeModerar ? `<div class="p-card" style="margin-bottom:14px"><div class="p-h2">Equipe</div><div class="p-mod"><button class="p-btn-sm" data-m="fixar">${t.fixo ? 'Desafixar' : 'Fixar'}</button><button class="p-btn-sm" data-m="trancar">${t.trancado ? 'Destrancar' : 'Trancar'}</button>${t.cat === 'denuncias' ? ['aberta', 'em análise', 'resolvida', 'recusada'].map(s => `<button class="p-btn-sm" data-st="${s}">${s}</button>`).join('') : ''}<button class="p-btn-sm p-btn-sm--r" data-m="apagar">Apagar tópico</button></div></div>` : ''}
    ${post(t, true)}${r.respostas.map(p => post(p)).join('')}
    <div class="p-card" style="margin-top:18px">${t.trancado && !r.podeModerar ? '<div class="p-mute">🔒 Esse tópico está trancado.</div>' : TOKEN ? `<div class="p-h2">Responder</div><textarea class="p-text" id="rx" style="min-height:110px" maxlength="3000"></textarea><div class="p-erro" id="re"></div><button class="btn btn--primary" id="rok"><span>Responder</span></button>` : `<a class="btn btn--primary" href="/perfil?volta=${encodeURIComponent(location.pathname)}"><span>Entre para responder</span></a>`}</div>`;
  imagens(raiz);
  $('#rok')?.addEventListener('click', async () => {
    $('#rok').disabled = true;
    const x = await api('responder', { topico: t.id, texto: $('#rx').value });
    $('#rok').disabled = false;
    if (!x.ok) { $('#re').textContent = x.erro; return; }
    PAG.topico();
  });
  const mod = async (dados, conf) => { if (conf && !confirm(conf)) return; const x = await api('moderar', dados); toast(x.ok ? x.msg : x.erro, !x.ok); if (x.ok) { if (dados.acao === 'apagar') location.href = '/forum/' + t.cat; else PAG.topico(); } };
  $$('[data-m]', raiz).forEach(b => b.onclick = () => mod({ id: t.id, acao: b.dataset.m }, b.dataset.m === 'apagar' ? 'Apagar esse tópico?' : null));
  $$('[data-st]', raiz).forEach(b => b.onclick = () => mod({ id: t.id, acao: 'status', status: b.dataset.st }));
  $$('[data-apr]', raiz).forEach(b => b.onclick = () => mod({ id: +b.dataset.apr, acao: 'apagarResposta' }, 'Apagar essa resposta?'));
};


// ---------------------------------------------------------------- FEED
function cardFeed(p, grande) {
  return `<article class="p-feed ${grande ? 'p-feed--grande' : ''}" id="post-${p.id}">
    <div class="p-feed__capa">${p.img ? `<img data-src="${esc(p.img)}" alt="">` : ''}<div class="p-feed__sobre">${p.destaque ? `<span class="p-feed__selo">${esc(p.destaque)}</span>` : ''}<h2>${p.fixo ? '📌 ' : ''}${esc(p.titulo)}</h2>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}</div></div>
    <div class="p-feed__corpo">${p.texto ? `<div class="p-feed__texto">${esc(p.texto)}</div>` : ''}
      <div class="p-feed__pe"><span class="p-mute">${esc(p.autor)} · ${data(p.criado)}</span>${p.link ? `<a class="btn btn--primary" href="${esc(p.link)}" target="_blank" rel="noopener"><span>Saiba mais</span></a>` : ''}</div></div></article>`;
}
PAG.feed = async () => {
  const raiz = $('#p-raiz');
  raiz.innerHTML = `<div class="p-top"><div><h1 class="p-h1">Feed da <em>cidade</em></h1><p class="p-sub">Novidades, eventos e atualizações do Brooklyn, direto da equipe.</p></div></div><div id="p-feed"><div class="p-skel" style="height:420px"></div></div>`;
  let pag = 0, acabou = false;
  const mais = async () => {
    const r = await api('feed', { pagina: pag, limite: 8 });
    const l = r.lista || [];
    if (!pag) $('#p-feed').innerHTML = l.length ? '<div class="p-feed-lista"></div>' : `<div class="p-card p-vazio">${esc(r.erro || 'Nenhuma novidade ainda.')}</div>`;
    const alvo = $('.p-feed-lista');
    if (alvo) alvo.insertAdjacentHTML('beforeend', l.map((p, i) => cardFeed(p, !pag && i === 0)).join(''));
    acabou = l.length < 8; pag++;
    $('#p-mais')?.remove();
    if (!acabou && alvo) alvo.insertAdjacentHTML('afterend', '<div style="text-align:center;margin-top:20px" id="p-mais"><button class="btn btn--glass"><span>Ver mais</span></button></div>'), $('#p-mais button').onclick = mais;
    imagens($('#p-feed'));
  };
  await mais();
  if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 400);
};
// ---------------------------------------------------------------- loja (evento, VIP, PV e galeria)
PAG.loja = async () => {
  const raiz = $('#p-raiz');
  const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  const pvf = n => Number(n || 0).toLocaleString('pt-BR');
  const dataBr = ts => new Date(ts * 1000).toLocaleDateString('pt-BR');
  const PVICO = ':brooklyn_loja/files/image/pv.png';
  raiz.innerHTML = `<div class="lj-hero"><div><span class="lj-kick">Loja oficial</span><h1 class="p-h1">Loja <em>Brooklyn</em></h1><p class="p-sub">VIP, PV e os itens mais disputados da cidade. Pagou no Pix, caiu na conta.</p></div><div class="lj-saldo" id="ljSaldo" hidden></div></div><div id="lj"><div class="p-skel" style="height:420px"></div></div>`;
  const r = await api('loja');
  if (!r.ok) { $('#lj').innerHTML = `<div class="p-card p-vazio">${esc(r.erro || 'Não consegui falar com a cidade agora.')}</div>`; return; }
  const logado = !!TOKEN;
  if (logado && r.saldo != null) {
    const s = $('#ljSaldo'); s.hidden = false;
    s.innerHTML = `<img data-src="${PVICO}" alt=""><div><small>Seu saldo</small><b>${pvf(r.saldo)} PV</b>${r.vipAte ? `<span class="lj-vipok">VIP até ${dataBr(r.vipAte)}</span>` : ''}</div>`;
  }
  const ST = { pago: ['ok', 'Pago · entregue'], pendente: ['o', 'Esperando o Pix'], criando: ['o', 'Gerando Pix'], expirado: ['', 'Venceu'], recusado: ['', 'Recusado'], cancelado: ['', 'Cancelado'], falhou: ['', 'Não deu certo'], revisar: ['', 'Em análise'], aprovado: ['o', 'Pago · entregando'] };
  const ev = r.evento, v = r.vip || {};
  const cardItem = (it, evento) => {
    const vipPreco = evento && evento.precoVip ? Math.round(it.preco * evento.precoVip) : null;
    return `<article class="lj-item ${it.fogo ? 'lj-item--fogo' : ''}"><div class="lj-item__img"><img data-src="${esc(it.img || '')}" alt="">${it.raridade ? `<em>${esc(it.raridade)}</em>` : ''}</div><div class="lj-item__txt"><h4>${esc(it.nome)}</h4>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}<div class="lj-preco"><img data-src="${PVICO}" alt=""><b>${pvf(it.preco)}</b><small>PV</small>${vipPreco && vipPreco < it.preco ? `<span>VIP ${pvf(vipPreco)}</span>` : ''}</div></div></article>`;
  };
  let escolha = (r.pacotes.find(p => p.selo) || r.pacotes[1] || r.pacotes[0]).pv;
  $('#lj').innerHTML = `
    ${ev ? `<section class="lj-evento">
      <div class="lj-evento__capa"><img data-src="${esc(ev.img || '')}" alt=""><div><span class="lj-kick">Evento em destaque</span><h2>${esc(ev.nome)}</h2>${ev.chamada ? `<p>${esc(ev.chamada)}</p>` : ''}<div class="lj-tags">${ev.precoVip ? `<span>VIP paga ${Math.round(ev.precoVip * 100)}%</span>` : ''}${ev.combo ? `<span>Levando tudo: ${Math.round((1 - ev.combo) * 100)}% off</span>` : ''}<span>Só na loja do jogo · F2</span></div></div></div>
      <div class="lj-grade">${ev.itens.map(it => cardItem(it, ev)).join('')}</div></section>` : ''}

    <section class="lj-vip">
      <div class="lj-vip__img"><img data-src=":brooklyn_loja/files/image/itens/vip.png" alt=""></div>
      <div class="lj-vip__txt"><span class="lj-kick">Assinatura</span><h2>${esc(v.nome || 'VIP Premium')}</h2><p class="p-sub">${v.dias || 30} dias de vantagens na cidade. Comprar de novo soma mais dias.</p>
        <ul>${(v.beneficios || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
      <div class="lj-vip__comprar"><div class="lj-vip__preco"><small>${pvf(v.preco)} PV ou</small><b>${brl(v.valor)}</b><span>no Pix</span></div>
        ${logado ? `<button class="btn btn--primary btn--lg" id="vipPv"><span>Comprar com meu PV</span></button><button class="btn btn--glass btn--lg" id="vipPix" ${r.ativa ? '' : 'disabled'}><span>Pagar no Pix</span></button>${r.vipAte ? `<p class="p-mute">Seu VIP vale até ${dataBr(r.vipAte)}. Comprando agora, soma mais ${v.dias || 30} dias.</p>` : ''}<p class="p-erro" id="vipErro"></p>`
          : `<a class="btn btn--primary btn--lg" href="/perfil?volta=/loja"><span>Entrar para comprar</span></a>`}</div>
    </section>

    <section class="lj-sec" id="comprar-pv"><div class="lj-sec__cab"><h2>Comprar <em>PV</em></h2><p class="p-sub">1.000 PV = R$ 1,00. Use no jogo (F2) em VIP, roupas de evento e itens.</p></div>
      ${r.ativa ? '' : '<div class="p-card lj-aviso">O Pix do site abre em breve. Enquanto isso, nada é cobrado aqui.</div>'}
      <div class="lj-grid">
        <div class="p-card">
          <div class="p-h2">1. Escolha quanto PV</div>
          <div class="lj-pacotes">${r.pacotes.map(p => `<button class="lj-pac" data-pv="${p.pv}">${p.selo ? `<em>${esc(p.selo)}</em>` : ''}<img data-src="${PVICO}" alt=""><b>${pvf(p.pv)}</b><span>${brl(p.valor)}</span></button>`).join('')}</div>
          <label class="lj-outro">Outro valor <input class="p-input" id="ljQtd" type="number" min="${r.minimo / 1000}" max="${r.maximo / 1000}" step="1" placeholder="em reais, ex.: 15"></label>
          <div class="lj-resumo"><div><small>Você recebe</small><b id="ljPv">0 PV</b></div><div><small>Você paga</small><b id="ljVal">R$ 0,00</b></div></div>
          ${logado ? `<button class="btn btn--primary btn--lg lj-pagar" id="ljPagar" ${r.ativa ? '' : 'disabled'}><span>Pagar com Pix</span></button><p class="p-mute lj-conta">Os PV vão para a conta <b>${esc((eu() || {}).conta || '')}</b>.</p>`
            : `<a class="btn btn--primary btn--lg lj-pagar" href="/perfil?volta=/loja"><span>Entre na sua conta para comprar</span></a><p class="p-mute lj-conta">Use a mesma conta e senha do jogo.</p>`}
        </div>
        <div class="p-card" id="ljPix"><div class="p-h2">2. Pague no Pix</div><div class="lj-vazio"><div class="lj-qr-ph"></div><p>Escolha e toque em <b>Pagar com Pix</b>. O QR Code aparece aqui.</p><ul><li>Pagamento pelo Mercado Pago, de qualquer banco.</li><li>Cai sozinho assim que o Pix for aprovado.</li><li>Se estiver no jogo, chega um aviso na hora.</li></ul></div></div>
      </div></section>

    ${r.itens && r.itens.length ? `<section class="lj-sec"><div class="lj-sec__cab"><h2>Itens da <em>loja</em></h2><p class="p-sub">Compre com PV na loja do jogo (F2). Entrega na hora no seu inventário.</p></div><div class="lj-grade">${r.itens.map(it => cardItem(it)).join('')}</div></section>` : ''}

    ${r.pedidos && r.pedidos.length ? `<section class="lj-sec"><div class="p-card"><div class="p-h2">Suas compras no site</div><div class="lj-hist">${r.pedidos.map(p => { const s = ST[p.status] || ['', p.status]; return `<div><b>${p.tipo === 'vip' ? 'VIP Premium' : pvf(p.pv) + ' PV'}</b><span>${brl(p.valor)}</span><span class="p-tag ${s[0] === 'ok' ? 'p-tag--ok' : s[0] === 'o' ? 'p-tag--o' : ''}">${s[1]}</span><small>${new Date(p.criado * 1000).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small>${p.status === 'pendente' ? `<button class="btn btn--glass" data-ver="${p.id}"><span>Ver Pix</span></button>` : ''}</div>`; }).join('')}</div></div></section>` : ''}
    <p class="p-mute lj-rodape">PV e VIP são itens do jogo e não podem ser trocados de volta por dinheiro. Problema com uma compra? Abra um chamado no Discord com o número do pedido.</p>`;
  imagens(raiz);

  const valorDe = pv => Math.floor(pv / r.porReal);
  const marcar = pv => { escolha = pv; $$('.lj-pac').forEach(b => b.classList.toggle('on', +b.dataset.pv === pv)); $('#ljPv').textContent = pvf(pv) + ' PV'; $('#ljVal').textContent = brl(valorDe(pv)); };
  $$('.lj-pac').forEach(b => b.onclick = () => { $('#ljQtd').value = ''; marcar(+b.dataset.pv); });
  $('#ljQtd').oninput = e => { const n = Math.floor(+e.target.value || 0); if (n >= r.minimo / 1000 && n <= r.maximo / 1000) marcar(n * 1000); };
  marcar(escolha);

  let vigia = null;
  const mostrarPix = async id => {
    clearInterval(vigia);
    const box = $('#ljPix');
    box.innerHTML = '<div class="p-h2">2. Pague no Pix</div><div class="p-skel" style="height:300px"></div>';
    $('#comprar-pv').scrollIntoView({ behavior: 'smooth', block: 'start' });
    let tent = 0;
    const olhar = async () => {
      const x = await api('pv_pedido', { id });
      if (!x.ok) { box.innerHTML = `<div class="p-h2">2. Pague no Pix</div><div class="p-vazio">${esc(x.erro)}</div>`; clearInterval(vigia); return; }
      const p = x.pedido, oque = p.tipo === 'vip' ? 'VIP Premium' : pvf(p.pv) + ' PV';
      if (p.status === 'criando') { if (++tent > 20) { box.innerHTML = '<div class="p-h2">2. Pague no Pix</div><div class="p-vazio">O Pix está demorando para sair. Tente de novo em instantes.</div>'; clearInterval(vigia); } return; }
      if (p.status === 'pago' || p.status === 'aprovado') {
        clearInterval(vigia);
        box.innerHTML = `<div class="lj-ok"><div class="lj-ok__i">✓</div><h3>Pagamento aprovado!</h3><p>${p.tipo === 'vip' ? '<b>VIP Premium</b> ativado na sua conta.' : `<b>${pvf(p.pv)} PV</b> entraram na sua conta.`} Abra a loja no jogo (F2) e aproveite.</p><a class="btn btn--glass" href="/loja"><span>Voltar à loja</span></a></div>`;
        return;
      }
      if (p.status !== 'pendente') { clearInterval(vigia); box.innerHTML = `<div class="p-h2">2. Pague no Pix</div><div class="p-vazio">${p.status === 'falhou' ? 'Não consegui gerar o Pix agora. Tente de novo em alguns minutos.' : 'Esse Pix não vale mais. Gere outro.'}</div>`; return; }
      if (!box.querySelector('.lj-qr')) {
        box.innerHTML = `<div class="p-h2">2. Pague no Pix · pedido #${p.id}</div><div class="lj-pix">
          <div class="lj-qr">${p.qrImg ? `<img alt="QR Code do Pix" src="data:image/png;base64,${p.qrImg}">` : ''}</div>
          <div class="lj-pix__info"><div class="lj-valor">${brl(p.valor)}</div><div class="p-mute">${oque} · vence em <b id="ljTempo">--:--</b></div>
          <ol><li>Abra o app do seu banco e escolha <b>Pix</b>.</li><li>Escaneie o QR Code ou use o <b>copia e cola</b>.</li><li>Pronto: esta tela avisa quando cair.</li></ol>
          <textarea class="p-text lj-cc" readonly>${esc(p.qr || '')}</textarea><button class="btn btn--primary" id="ljCopiar"><span>Copiar código Pix</span></button>
          <div class="lj-esperando"><i></i>Esperando o pagamento…</div></div></div>`;
        $('#ljCopiar').onclick = async () => { try { await navigator.clipboard.writeText(p.qr); } catch (e) { box.querySelector('.lj-cc').select(); document.execCommand('copy'); } $('#ljCopiar span').textContent = 'Copiado!'; setTimeout(() => $('#ljCopiar') && ($('#ljCopiar span').textContent = 'Copiar código Pix'), 2000); };
      }
      const resta = Math.max(0, p.expira - Math.floor(Date.now() / 1000));
      const t = $('#ljTempo'); if (t) t.textContent = resta ? `${String(Math.floor(resta / 60)).padStart(2, '0')}:${String(resta % 60).padStart(2, '0')}` : 'agora';
    };
    await olhar();
    vigia = setInterval(olhar, 4000);
  };
  const pagar = async (acao, dados, botao, texto) => {
    botao.disabled = true; botao.querySelector('span').textContent = 'Gerando Pix…';
    const x = await api(acao, dados);
    botao.disabled = false; botao.querySelector('span').textContent = texto;
    if (!x.ok) { if (x.sair) location.href = '/perfil?volta=/loja'; else alert(x.erro || 'Não deu certo.'); return; }
    mostrarPix(x.pedido);
  };
  $('#ljPagar')?.addEventListener('click', () => pagar('pv_criar', { pv: escolha }, $('#ljPagar'), 'Pagar com Pix'));
  $('#vipPix')?.addEventListener('click', () => pagar('vip_pix', {}, $('#vipPix'), 'Pagar no Pix'));
  $('#vipPv')?.addEventListener('click', async () => {
    if (!confirm(`Usar ${pvf(v.preco)} PV para ativar o ${v.nome || 'VIP Premium'} por ${v.dias || 30} dias?`)) return;
    const b = $('#vipPv'); b.disabled = true;
    const x = await api('vip_pv', {});
    b.disabled = false;
    if (x.ok) { location.reload(); return; }
    $('#vipErro').innerHTML = esc(x.erro || 'Não deu certo.') + (x.falta ? ' <a href="#comprar-pv">Comprar PV</a>' : '');
    if (x.falta) { const alvo = r.pacotes.find(p => p.pv >= x.falta); if (alvo) marcar(alvo.pv); }
  });
  $$('[data-ver]').forEach(b => b.onclick = () => mostrarPix(+b.dataset.ver));
};

// novidades da página inicial: as 3 últimas do Feed viram faixas (se não tiver post, ficam as faixas-surpresa)
async function feedInicio() {
  const el = $('#p-feed-home'); if (!el) return;
  const r = await api('feed', { limite: 3 });
  const l = (r.lista || []).filter(p => p.img);
  if (!l.length) return;
  el.innerHTML = l.map(p => `<a class="vi-faixa" href="/feed#post-${p.id}"><img data-src="${esc(p.img)}" alt=""><div class="container">${p.destaque ? `<span class="vi-selo">${esc(p.destaque)}</span>` : ''}<h3>${esc(p.titulo)}</h3>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}</div></a>`).join('');
  imagens(el);
}

// ---------------------------------------------------------------- início
document.addEventListener('DOMContentLoaded', () => {
  botaoConta();
  // atualiza "quem sou" em segundo plano (foto, cargo, se a sessão venceu)
  if (TOKEN) api('eu', { querStudio: !ls.get('bk:token') }).then(r => {
    if (r.ok) { const p = r.perfil; ls.set('bk:eu', JSON.stringify({ nome: p.nome, conta: p.conta, foto: p.personagens[0]?.foto, equipe: p.equipe })); if (p.studio) { ls.set('bk:token', p.studio); ls.set('bk:conta', p.conta); } }
    botaoConta();
  });
  const pg = document.body.dataset.pagina;
  if (PAG[pg]) PAG[pg]();
  feedInicio();
  // menu do celular
  const b = $('#burger'), n = $('#nav');
  if (pg && b && n && !b.dataset.ok) { b.dataset.ok = 1; b.onclick = () => { const on = n.classList.toggle('is-open'); b.setAttribute('aria-expanded', on); }; }
});
})();
