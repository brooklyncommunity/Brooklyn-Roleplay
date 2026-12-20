// =========================================================
// BROOKLYN LAUNCHER — tela
// =========================================================
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TEMAS = {
    padrao: { nome: '', cor: '#ff2d87', fx: null },
    natal: { nome: 'Natal na cidade', cor: '#ff3b4e', fx: 'neve' },
    anonovo: { nome: 'Ano Novo', cor: '#f4c542', fx: 'neve' },
    carnaval: { nome: 'Carnaval', cor: '#b14cff', fx: 'confete' },
    pascoa: { nome: 'Páscoa', cor: '#ff9cc6', fx: 'confete' },
    junina: { nome: 'Festa Junina', cor: '#ff9f1c', fx: 'brasa' },
    halloween: { nome: 'Halloween', cor: '#ff6a00', fx: 'brasa' },
    criancas: { nome: 'Dia das Crianças', cor: '#2ec4f1', fx: 'confete' },
  };

  let avisoT;
  const aviso = (t, ms = 3200) => { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => (a.hidden = true), ms); };

  // ---------------- janela e links
  $$('[data-j]').forEach((b) => (b.onclick = () => bk.janela(b.dataset.j)));
  $$('[data-link]').forEach((b) => (b.onclick = () => bk.abrir(b.dataset.link)));
  $$('[data-aba]').forEach((b) => (b.onclick = () => {
    $$('[data-aba]').forEach((x) => x.classList.toggle('ativo', x === b));
    $$('.aba').forEach((a) => (a.hidden = a.id !== 'aba-' + b.dataset.aba));
  }));

  // ---------------- preferências
  const fechar = $('#fechar');
  fechar.checked = localStorage.getItem('fecharAoJogar') === '1';
  fechar.onchange = () => localStorage.setItem('fecharAoJogar', fechar.checked ? '1' : '0');

  // ---------------- tema + online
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
    const c = await bk.cidade();
    const el = $('#cCID');
    if (c && c.ok) {
      document.body.classList.add('on');
      $('#online').textContent = c.online === 1 ? '1 pessoa na cidade agora' : `${c.online} pessoas na cidade agora`;
      el.className = 'check ok'; el.querySelector('small').textContent = `Online · ${c.online}/${c.max || '—'}`;
      tema(c.tema || 'padrao');
    } else {
      document.body.classList.remove('on');
      $('#online').textContent = 'Não consegui falar com a cidade';
      el.className = 'check falta'; el.querySelector('small').textContent = 'Sem resposta agora';
      if (!temaAtual) tema('padrao');
    }
  }

  // ---------------- novidades (Feed do BK Studio)
  const PADRAO = [
    { titulo: 'A cidade ganhou um novo jeito de se achar.', subtitulo: 'Você vai entender quando abrir o mapa.', destaque: 'Em breve', foto: '../assets/neon.webp' },
    { titulo: 'Tem vaga. Muita vaga.', subtitulo: 'Sete empresas contratando. Qual vai ser o seu corre?', destaque: 'Contratando', foto: '../assets/agencia-empregos.webp' },
    { titulo: 'Debaixo do capô tem mais do que você imagina.', subtitulo: 'Os mecânicos da cidade já sabem. Você ainda não.', destaque: 'Segredo', foto: '../assets/tunagem.webp' },
  ];
  let posts = PADRAO, idx = 0, roda;
  function mostrar(i) {
    idx = (i + posts.length) % posts.length;
    const p = posts[idx];
    $('#nImg').style.backgroundImage = p.foto ? `url("${p.foto}")` : 'none';
    $('#nSelo').hidden = !p.destaque; $('#nSelo').textContent = p.destaque || '';
    $('#nTitulo').textContent = p.titulo || '';
    $('#nSub').textContent = p.subtitulo || '';
    $('#nPontos').innerHTML = posts.map((_, k) => `<i class="${k === idx ? 'on' : ''}"></i>`).join('');
  }
  function girar() { clearInterval(roda); roda = setInterval(() => mostrar(idx + 1), 6000); }
  $('#noticia').onclick = () => bk.abrir('feed');
  async function feed() {
    const r = await bk.feed();
    const l = (r && r.lista) || [];
    if (l.length) {
      const fotos = await bk.imagens(l.filter((p) => p.img).map((p) => p.img));
      posts = l.map((p) => ({ ...p, foto: fotos[p.img] || null }));
    }
    mostrar(0); girar();
    $('#lista').innerHTML = posts.map((p) => `<div class="item" style="background-image:url('${p.foto ? esc(p.foto) : ''}')"><div>${p.destaque ? `<em>${esc(p.destaque)}</em>` : ''}<h4>${esc(p.titulo)}</h4>${p.subtitulo ? `<p>${esc(p.subtitulo)}</p>` : ''}</div></div>`).join('');
    $$('.item').forEach((it) => (it.onclick = () => bk.abrir('feed')));
  }

  // ---------------- GTA / MTA / jogar
  let temMTA = false, temGTA = false, ocupado = false;
  async function conferirPC() {
    const r = await bk.mta();
    temMTA = r.achou; temGTA = r.gta || r.achou; // com o MTA instalado o GTA já está configurado
    const g = $('#cGTA'), m = $('#cMTA');
    g.className = 'check ' + (temGTA ? 'ok' : 'falta'); g.querySelector('small').textContent = temGTA ? 'Encontrado' : 'Não encontrado';
    m.className = 'check ' + (temMTA ? 'ok' : 'falta'); m.querySelector('small').textContent = temMTA ? 'Pronto' : 'Vou instalar pra você';
    $('#jogarTxt').textContent = temMTA ? 'Jogar' : 'Instalar e jogar';
    $('#jogarSub').textContent = temMTA ? '191.96.78.19:22077' : 'MTA:SA oficial · ~130 MB';
  }
  async function instalar() {
    ocupado = true; $('#jogar').disabled = true;
    $('#jogarTxt').textContent = 'Baixando…';
    const r = await bk.instalarMTA();
    ocupado = false; $('#jogar').disabled = false; $('#barra').style.width = '0';
    await conferirPC();
    if (r.ok) aviso('MTA instalado! Agora é só clicar em Jogar.'); else aviso(r.erro || 'A instalação não terminou. Tenta de novo.', 5000);
  }
  bk.aoProgressoMTA((d) => {
    if (d.fase === 'baixando') { $('#jogarTxt').textContent = `Baixando ${d.pct}%`; $('#barra').style.width = d.pct + '%'; }
    if (d.fase === 'instalando') { $('#jogarTxt').textContent = 'Instalando…'; $('#jogarSub').textContent = 'Siga a janela do instalador do MTA'; $('#barra').style.width = '100%'; }
  });
  $('#jogar').onclick = async () => {
    if (ocupado) return;
    if (!temMTA) { if (!temGTA) { $('#modalGTA').hidden = false; return; } return instalar(); }
    $('#jogar').disabled = true; $('#jogarTxt').textContent = 'Abrindo…';
    const r = await bk.jogar(fechar.checked);
    setTimeout(() => { $('#jogar').disabled = false; $('#jogarTxt').textContent = 'Jogar'; }, 5000);
    aviso(r.ok ? 'Abrindo o MTA e entrando na cidade…' : r.erro, 4000);
  };
  $$('[data-fecha]').forEach((b) => (b.onclick = () => (b.closest('.modal').hidden = true)));
  $('#continuar').onclick = () => { $('#modalGTA').hidden = true; instalar(); };

  // ---------------- versão / atualização
  bk.versao().then((v) => ($('#versao').textContent = 'Launcher v' + v));
  bk.aoAtualizar((d) => {
    const el = $('#versao');
    if (d.estado === 'baixando') el.textContent = `Baixando atualização${d.pct != null ? ' ' + d.pct + '%' : ''}…`;
    if (d.estado === 'pronto') { el.innerHTML = `Atualização v${esc(d.versao)} pronta · <button id="upd">reiniciar agora</button>`; $('#upd').onclick = () => bk.instalarUpdate(); }
  });

  // ---------------- efeitos do tema
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H, parts = [], tipo = null, rodando = false;
  const R = (a, b) => a + Math.random() * (b - a);
  const CORES = ['#ff2d87', '#fff', '#f4c542', '#2ec4f1', '#b14cff', '#2bd46a'];
  function tam() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  function nova(inicio) {
    if (tipo === 'neve') return { x: R(0, W), y: inicio ? R(0, H) : -8, r: R(.6, 2.4), v: R(.25, .8), d: R(0, 6), o: R(.25, .8) };
    if (tipo === 'confete') return { x: R(0, W), y: inicio ? R(0, H) : -8, w: R(4, 8), h: R(2, 4), v: R(.6, 1.4), d: R(0, 6), a: R(0, 6), c: CORES[(Math.random() * 6) | 0] };
    return { x: R(0, W), y: inicio ? R(0, H) : H + 8, r: R(.8, 2), v: R(.3, .8), d: R(0, 6), o: R(.3, .9) };
  }
  function efeito(fx) {
    tipo = fx; tam();
    parts = fx ? Array.from({ length: fx === 'neve' ? 80 : 50 }, () => nova(true)) : [];
    if (!fx) ctx.clearRect(0, 0, W, H);
    if (fx && !rodando) { rodando = true; requestAnimationFrame(tick); }
  }
  function tick() {
    if (!tipo) { rodando = false; return; }
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      if (tipo === 'neve') { p.y += p.v; p.d += .01; p.x += Math.sin(p.d) * .3; ctx.globalAlpha = p.o; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); if (p.y > H + 5) parts[i] = nova(); }
      else if (tipo === 'confete') { p.y += p.v; p.d += .03; p.a += .05; p.x += Math.sin(p.d) * .5; ctx.globalAlpha = .85; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); if (p.y > H + 8) parts[i] = nova(); }
      else { p.y -= p.v; p.d += .02; p.x += Math.sin(p.d) * .4; p.o -= .0015; ctx.globalAlpha = Math.max(0, p.o); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); if (p.y < -8 || p.o <= 0) parts[i] = nova(); }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  addEventListener('resize', () => efeito(tipo));

  // ---------------- começo
  mostrar(0); girar();
  cidade(); feed(); conferirPC();
  setInterval(cidade, 20000);
  setInterval(feed, 5 * 60000);
  addEventListener('focus', conferirPC);
})();
