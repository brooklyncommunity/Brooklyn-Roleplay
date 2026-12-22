/* =========================================================
   BK — o gato ajudante do Brooklyn Roleplay
   Vive no canto da tela: pisca, olha pro mouse, acena, dorme,
   e responde as dúvidas de quem tá chegando e de quem já joga.
   Tudo roda no navegador (sem servidor, sem coletar nada).
   ========================================================= */
(() => {
  'use strict';
  if (window.__bkBot) return;
  window.__bkBot = true;

  const IP = '191.96.78.19:22077';
  const DISCORD = 'https://discord.gg/KSP7CSW2YY';
  const home = /^\/(index\.html)?$/.test(location.pathname);
  const L = h => (home && h[0] === '#') ? h : (window.BK_APP ? 'https://www.brooklynroleplay.com.br/' : '/') + (h[0] === '#' ? '' : h) + (h[0] === '#' ? h : '');           // links pra seção "launcher" funcionam em qualquer página
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- o desenho (gerado por app/gato.js) ---------------- */
  const SVG = `
<svg viewBox="0 0 200 244" aria-hidden="true" focusable="false">
  <ellipse class="bk-sombra" cx="100" cy="237" rx="60" ry="7" fill="#89cff0" opacity=".25"/>
  <g class="bk-float" transform="rotate(0 100 232)"><g opacity=".13"><path d="M128 200C158 214 182 192 172 166C166 148 184 140 188 150" fill="none" stroke="#89cff0" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><path d="M83 200L82 223" fill="none" stroke="#89cff0" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M117 200L118 223" fill="none" stroke="#89cff0" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 118C64 148 58 178 63 202C67 217 133 217 137 202C142 178 136 148 124 118Z" fill="#89cff0" stroke="#89cff0" stroke-width="20" stroke-linejoin="round"/><g transform="translate(0 0) rotate(0 100 126)"><path d="M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z" fill="#89cff0" stroke="#89cff0" stroke-width="20" stroke-linejoin="round"/></g></g><g opacity=".25"><path d="M128 200C158 214 182 192 172 166C166 148 184 140 188 150" fill="none" stroke="#89cff0" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/><path d="M83 200L82 223" fill="none" stroke="#89cff0" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/><path d="M117 200L118 223" fill="none" stroke="#89cff0" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 118C64 148 58 178 63 202C67 217 133 217 137 202C142 178 136 148 124 118Z" fill="#89cff0" stroke="#89cff0" stroke-width="12" stroke-linejoin="round"/><g transform="translate(0 0) rotate(0 100 126)"><path d="M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z" fill="#89cff0" stroke="#89cff0" stroke-width="12" stroke-linejoin="round"/></g></g><path d="M128 200C158 214 182 192 172 166C166 148 184 140 188 150" fill="none" stroke="#89cff0" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M83 200L82 223" fill="none" stroke="#89cff0" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><path d="M117 200L118 223" fill="none" stroke="#89cff0" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 118C64 148 58 178 63 202C67 217 133 217 137 202C142 178 136 148 124 118Z" fill="#89cff0" stroke="#89cff0" stroke-width="6" stroke-linejoin="round"/><g transform="translate(0 0) rotate(0 100 126)"><path d="M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z" fill="#89cff0" stroke="#89cff0" stroke-width="6" stroke-linejoin="round"/></g><path d="M128 200C158 214 182 192 172 166C166 148 184 140 188 150" fill="none" stroke="#07090d" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M83 200L82 223" fill="none" stroke="#07090d" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M117 200L118 223" fill="none" stroke="#07090d" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 118C64 148 58 178 63 202C67 217 133 217 137 202C142 178 136 148 124 118Z" fill="#07090d" stroke="#07090d" stroke-width="0" stroke-linejoin="round"/><g transform="translate(0 0) rotate(0 100 126)"><path d="M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z" fill="#07090d" stroke="#07090d" stroke-width="0" stroke-linejoin="round"/></g><path d="M72 128Q100 146 128 128L123 141 102 166Q100 168 98 166L77 141Z" fill="#89cff0" stroke="#07090d" stroke-width="2.500" stroke-linejoin="round"/><path d="M94.500 143.500h7.200a4 4 0 0 1 1.800 7.600 4.400 4.400 0 0 1-1.400 8.500h-7.600zM98 146.700v3h3a1.500 1.500 0 0 0 0-3zM98 152.700v3.600h3.600a1.800 1.800 0 0 0 0-3.600z" fill="#06223d" fill-rule="evenodd"/><g transform="translate(0 0) rotate(0 100 126)"><path d="M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z" fill="#07090d"/><path d="M48 49L47 25Q47 20 51 22L69 38Q56 41 48 49ZM152 49L153 26Q153 20 149 23L131 38Q144 41 152 49Z" fill="#1c3547"/><g class="bk-olhos"><clipPath id="mboe"><ellipse cx="73" cy="86" rx="17" ry="18"/></clipPath><g class="bk-olho"><g clip-path="url(#mboe)"><ellipse cx="73" cy="86" rx="16.300" ry="17.300" fill="#dff5ff"/><g class="bk-pupila"><ellipse cx="73" cy="89" rx="10.500" ry="12" fill="#89cff0"/><ellipse cx="73" cy="89" rx="4.4" ry="10" fill="#07090d"/><circle cx="69" cy="85" r="2.600" fill="#fff"/></g><rect x="39" y="1.6" width="68" height="80" fill="#07090d" transform="rotate(13 73 81.6)"/></g></g><clipPath id="mbod"><ellipse cx="127" cy="86" rx="17" ry="18"/></clipPath><g class="bk-olho"><g clip-path="url(#mbod)"><ellipse cx="127" cy="86" rx="16.300" ry="17.300" fill="#dff5ff"/><g class="bk-pupila"><ellipse cx="127" cy="89" rx="10.500" ry="12" fill="#89cff0"/><ellipse cx="127" cy="89" rx="4.4" ry="10" fill="#07090d"/><circle cx="123" cy="85" r="2.600" fill="#fff"/></g><rect x="93" y="1.6" width="68" height="80" fill="#07090d" transform="rotate(-13 127 81.6)"/></g></g></g><path d="M95 99h10q1.500 0 .5 1.500l-4 4.500q-1.500 1.500-3 0l-4-4.500q-1-1.500.5-1.500z" fill="#89cff0"/><g class="bk-boca-sorriso"><path d="M82 107Q91 116 100 108Q112 118 122 102" fill="none" stroke="#89cff0" stroke-width="3" stroke-linecap="round"/><path d="M107 109.5l9 -1.500 -3.500 10z" fill="#fff"/></g><ellipse class="bk-boca-o" cx="100" cy="114" rx="8" ry="7" fill="#2b6f94" stroke="#89cff0" stroke-width="2.600"/><path d="M50 100l-27 -5" stroke="#89cff0" stroke-width="2.200" stroke-linecap="round" opacity=".85"/><path d="M50 107l-26 3" stroke="#89cff0" stroke-width="2.200" stroke-linecap="round" opacity=".85"/><path d="M150 100l27 -5" stroke="#89cff0" stroke-width="2.200" stroke-linecap="round" opacity=".85"/><path d="M150 107l26 3" stroke="#89cff0" stroke-width="2.200" stroke-linecap="round" opacity=".85"/></g><g class="bk-braco-e"><path d="M58 188h.1" fill="none" stroke="#89cff0" stroke-width="39" stroke-linecap="round" opacity="0.15"/><path d="M71 147Q54.5 171.5 58 188" fill="none" stroke="#89cff0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity="0.15"/><path d="M58 188h.1" fill="none" stroke="#89cff0" stroke-width="32.5" stroke-linecap="round" opacity="1"/><path d="M71 147Q54.5 171.5 58 188" fill="none" stroke="#89cff0" stroke-width="23.5" stroke-linecap="round" stroke-linejoin="round" opacity="1"/><path d="M58 188h.1" fill="none" stroke="#07090d" stroke-width="26.5" stroke-linecap="round" opacity="1"/><path d="M71 147Q54.5 171.5 58 188" fill="none" stroke="#07090d" stroke-width="17.5" stroke-linecap="round" stroke-linejoin="round" opacity="1"/></g><g class="bk-braco-d"><path d="M142 188h.1" fill="none" stroke="#89cff0" stroke-width="39" stroke-linecap="round" opacity="0.15"/><path d="M129 147Q145.5 171.5 142 188" fill="none" stroke="#89cff0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity="0.15"/><path d="M142 188h.1" fill="none" stroke="#89cff0" stroke-width="32.5" stroke-linecap="round" opacity="1"/><path d="M129 147Q145.5 171.5 142 188" fill="none" stroke="#89cff0" stroke-width="23.5" stroke-linecap="round" stroke-linejoin="round" opacity="1"/><path d="M142 188h.1" fill="none" stroke="#07090d" stroke-width="26.5" stroke-linecap="round" opacity="1"/><path d="M129 147Q145.5 171.5 142 188" fill="none" stroke="#07090d" stroke-width="17.5" stroke-linecap="round" stroke-linejoin="round" opacity="1"/></g></g>
  <text class="bk-zzz" x="160" y="26">Z</text><text class="bk-zzz" x="176" y="8" style="font-size:16px">z</text>
</svg>`;

  /* ---------------- perguntas e respostas ---------------- */
  const A = (txt, href, sec) => ({ t: txt, h: href, s: sec });
  const FAQ = [
    { id: 'entrar', q: 'Como eu entro na cidade?', k: ['entrar', 'entro', 'comecar', 'começar', 'jogar', 'conectar', 'primeiro', 'novo', 'cheguei', 'chegando', 'como faco', 'como faço'],
      a: 'É rapidinho, são 3 passos:<ol><li><b>Baixe o MTA:SA</b> (é grátis). Precisa do GTA San Andreas no PC. Ou use o nosso launcher.</li><li><b>Faça a WL no Discord</b>: responda à whitelist e a equipe te responde por lá.</li><li><b>Conecte e crie seu personagem</b> quando for aprovado.</li></ol>',
      x: [A('Fazer a WL', DISCORD), A('Ver o launcher', L('#launcher'), 1), A('Conectar', 'mtasa://' + IP, 1)] },
    { id: 'wl', q: 'O que é a WL?', k: ['wl', 'whitelist', 'white list', 'aprovacao', 'aprovação', 'liberacao', 'liberação', 'aprovado'],
      a: 'A <b>WL (whitelist)</b> é a aprovação pra entrar na cidade. Você faz tudo pelo <b>Discord</b>: lê as regras, responde às perguntas e a equipe te responde lá mesmo. Aprovado, é só conectar e criar seu personagem.',
      x: [A('Fazer a WL', DISCORD), A('Ler as regras', L('regras'), 1)] },
    { id: 'launcher', q: 'Tem launcher?', k: ['launcher', 'lanche', 'baixar', 'download', 'instalar', 'atualizar', 'atualizacao'],
      a: 'Tem sim! O <b>Launcher Brooklyn</b> abre o jogo já conectado na cidade, atualiza sozinho e mostra as novidades e eventos. Funciona no Windows 10 e 11.',
      x: [A('Ver o launcher', L('#launcher'))] },
    { id: 'ip', q: 'Qual é o IP?', k: ['ip', 'endereco', 'endereço', 'quick connect', 'servidor', 'porta'],
      a: 'O IP é <b>' + IP + '</b>. No MTA, cole ele no <b>Quick Connect</b>. Ou clique em Conectar que eu abro o jogo pra você.',
      x: [{ t: 'Copiar IP', copy: IP }, A('Conectar', 'mtasa://' + IP, 1)] },
    { id: 'regras', q: 'Quais são as regras?', k: ['regra', 'regras', 'proibido', 'pode', 'permitido', 'punicao', 'punição', 'banido', 'ban', 'rdm', 'vdm', 'metagaming'],
      a: 'O Brooklyn é <b>roleplay sério</b>, comunidade <b>18+</b>, com respeito acima de tudo. Leia as regras completas antes de entrar, assim você evita susto.',
      x: [A('Ler as regras', L('regras')), A('Falar com a equipe', DISCORD, 1)] },
    { id: 'pv', q: 'Como comprar PV ou VIP?', k: ['pv', 'vip', 'comprar', 'compra', 'loja', 'pix', 'pagar', 'pagamento', 'preco', 'preço', 'premium', 'moeda'],
      a: 'A compra de <b>PV</b> é só pelo site, na <b>Loja</b>, pagando por <b>Pix</b> com entrega automática. Entre com a sua conta e escolha o que quer. Dentro do jogo, a loja do <kbd>F2</kbd> tem só os itens VIP.',
      x: [A('Abrir a loja', L('loja'))] },
    { id: 'teclas', q: 'Teclas do jogo', k: ['tecla', 'teclas', 'atalho', 'atalhos', 'comando', 'comandos', 'inventario', 'inventário', 'mapa', 'chat', 'como abrir'],
      a: 'As principais:<ul><li><kbd>I</kbd> inventário</li><li><kbd>TAB</kbd> lista de jogadores</li><li><kbd>L</kbd> interagir (porta, pessoas, objetos)</li><li><kbd>T</kbd> chat</li><li><kbd>F2</kbd> loja VIP</li><li><kbd>F5</kbd> painel gráfico</li><li><kbd>F11</kbd> mapa</li></ul>' },
    { id: 'beta', q: 'O que é Closed Beta?', k: ['beta', 'closed', 'teste', 'vagas', 'lotado'],
      a: 'Estamos em <b>Closed Beta</b>: a cidade está abrindo aos poucos, só pra maiores de 18, e a gente ajusta tudo ouvindo os jogadores. Quem entra agora ajuda a construir o Brooklyn.',
      x: [A('Como entrar', L('#como-entrar'), 1)] },
    { id: 'comunidade', q: 'Feed e Fórum', k: ['feed', 'forum', 'fórum', 'denuncia', 'denúncia', 'post', 'postar', 'perfil', 'conta', 'login'],
      a: 'No <b>Feed</b> saem as novidades da cidade. No <b>Fórum</b> a comunidade posta, tira dúvidas e faz denúncias. Entrando com a sua conta você também tem perfil no site.',
      x: [A('Feed', L('feed')), A('Fórum', L('forum'), 1), A('Minha conta', L('perfil'), 1)] },
    { id: 'equipe', q: 'Falar com a equipe', k: ['equipe', 'staff', 'suporte', 'ajuda humana', 'atendente', 'discord', 'problema', 'bug', 'erro', 'nao consigo', 'não consigo'],
      a: 'Se precisar de ajuda de verdade (bug, dúvida da WL, problema na conta), a equipe responde no <b>Discord</b>. Abre um chamado por lá que eles te atendem.',
      x: [A('Ir pro Discord', DISCORD)] },
    { id: 'quem', q: '', k: ['quem e voce', 'quem é você', 'seu nome', 'voce e', 'você é', 'gato', 'gatinho', 'robo', 'mascote', 'bk'],
      a: 'Eu sou o <b>BK</b>, o gato do Brooklyn! Ajudo quem tá chegando e quem já joga. Pode perguntar o que quiser sobre a cidade.' },
    { id: 'oi', q: '', k: ['oi', 'ola', 'olá', 'eae', 'e ai', 'e aí', 'opa', 'bom dia', 'boa tarde', 'boa noite', 'salve'],
      a: 'Opa, tudo certo? Me diz o que você precisa ou escolhe uma das opções aqui embaixo.' },
  ];
  // dentro do app Android: sem launcher (é de PC); jogo no celular ainda em criação
  const APP = !!window.BK_APP;
  if (APP) {
    const e = FAQ.find(f => f.id === 'entrar');
    e.a = 'O Brooklyn roda no <b>PC</b> por enquanto. A versão pro celular está sendo criada por nós, aguarde! Pra ir adiantando: <ol><li><b>Faça a WL no Discord</b>: responda à whitelist e a equipe te responde por lá.</li><li><b>Prepare o MTA no PC</b> e adicione o IP do Brooklyn.</li></ol>';
    e.x = [A('Fazer a WL', DISCORD), { t: 'Copiar IP', copy: IP, s: 1 }];
    const l = FAQ.find(f => f.id === 'launcher'); l.k = [];
  }
  const CHIPS = APP ? ['entrar', 'wl', 'ip', 'regras', 'pv', 'equipe'] : ['entrar', 'wl', 'launcher', 'ip', 'regras', 'pv', 'teclas', 'equipe'];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function achar(txt) {
    const t = ' ' + norm(txt) + ' ';
    let melhor = null, nota = 0;
    for (const f of FAQ) {
      let n = 0;
      for (const k of f.k) { const kk = norm(k); if (kk && t.includes(kk.length < 4 ? ' ' + kk + ' ' : kk)) n += kk.length; }
      if (n > nota) { nota = n; melhor = f; }
    }
    return nota >= 2 ? melhor : null;
  }

  /* dica da página em que o BK está */
  const p = location.pathname;
  const DICA = /regras/.test(p) ? 'Ficou com dúvida em alguma regra? Pergunta pra mim ou chama a equipe no <b>Discord</b>.'
    : /loja/.test(p) ? 'Aqui você compra <b>PV</b> por <b>Pix</b>, com entrega automática. Qualquer dúvida, é só chamar!'
    : /forum|topico/.test(p) ? 'Antes de postar, dá uma olhada nas <b>regras</b>. Posso te mostrar onde fica.'
    : /feed/.test(p) ? 'Aqui saem as novidades da cidade. Quer saber como entrar nela?'
    : /perfil|jogador/.test(p) ? 'Seu perfil fica aqui. Se precisar de ajuda com a conta, me chama!'
    : '<b>Oi! Eu sou o BK.</b> Chegou agora? Eu te mostro como entrar na cidade.';

  /* ---------------- montagem ---------------- */
  const raiz = document.createElement('div');
  raiz.id = 'bk-bot';
  raiz.innerHTML = `
    <div class="bk-painel" id="bk-painel" role="dialog" aria-label="BK, ajudante do Brooklyn" aria-hidden="true">
      <div class="bk-topo"><i></i><div><strong>BK</strong><small>Ajudante do Brooklyn · online</small></div><button class="bk-fecha" type="button" aria-label="Fechar">×</button></div>
      <div class="bk-conv" id="bk-conv" aria-live="polite"></div>
      <div class="bk-chips" id="bk-chips"></div>
      <form class="bk-form" id="bk-form" autocomplete="off"><input id="bk-in" type="text" maxlength="120" placeholder="Pergunte alguma coisa…" aria-label="Pergunte alguma coisa" /><button type="submit" aria-label="Enviar">➜</button></form>
    </div>
    <div class="bk-balao" id="bk-balao" role="status"><span id="bk-balao-t"></span><button class="bk-x" type="button" aria-label="Fechar aviso">×</button></div>
    <button class="bk-fab" id="bk-fab" type="button" aria-label="Abrir o ajudante BK" aria-expanded="false" aria-controls="bk-painel">${SVG}</button>`;
  document.body.appendChild(raiz);
  const $ = s => raiz.querySelector(s);
  const fab = $('#bk-fab'), painel = $('#bk-painel'), conv = $('#bk-conv'), chips = $('#bk-chips'), balao = $('#bk-balao'), balaoT = $('#bk-balao-t'), olhos = $('.bk-olhos');
  const cls = (c, on, ms) => { raiz.classList[on ? 'add' : 'remove'](c); if (on && ms) setTimeout(() => raiz.classList.remove(c), ms); };

  /* ---------------- vida: piscar, olhar, acenar, dormir ---------------- */
  let ultimaAtividade = Date.now(), dormindo = false, aberto = false;
  function piscar(duplo) { cls('bk-pisca', true, 130); if (duplo) setTimeout(() => cls('bk-pisca', true, 130), 260); }
  (function loopPisca() { if (!dormindo) piscar(Math.random() < .2); setTimeout(loopPisca, 2200 + Math.random() * 3800); })();
  function falar(ms) { cls('bk-fala', true, ms); }
  function acenar() { cls('bk-aceno', true, 2400); }
  function pular() { cls('bk-pulo', true, 520); }
  function acordar() {
    if (!dormindo) return;
    dormindo = false; cls('bk-dorme', false); pular();
  }
  function atividade() { ultimaAtividade = Date.now(); acordar(); }
  ['pointermove', 'keydown', 'scroll', 'touchstart', 'click'].forEach(e => addEventListener(e, atividade, { passive: true }));
  setInterval(() => { if (!aberto && !dormindo && Date.now() - ultimaAtividade > 45000) { dormindo = true; cls('bk-dorme', true); esconderBalao(); } }, 3000);
  // pequenas travessuras de vez em quando
  setInterval(() => {
    if (dormindo || aberto || calmo) return;
    const r = Math.random();
    if (r < .35) pular(); else if (r < .6) acenar(); else piscar(true);
  }, 14000);

  // olhos seguem o mouse
  if (!calmo) addEventListener('pointermove', e => {
    if (dormindo || !olhos) return;
    const r = fab.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .35;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 260);
    olhos.style.transform = `translate(${(dx / d * 4.2 * f).toFixed(2)}px, ${(dy / d * 3 * f).toFixed(2)}px)`;
  }, { passive: true });

  /* ---------------- balão de fala ---------------- */
  let tBalao = 0;
  function dizer(html, ms) {
    if (aberto) return;
    balaoT.innerHTML = html;
    balao.classList.add('on'); falar(Math.min(2600, 900 + html.length * 18));
    clearTimeout(tBalao); tBalao = setTimeout(esconderBalao, ms || 9000);
  }
  function esconderBalao() { balao.classList.remove('on'); clearTimeout(tBalao); }
  balao.querySelector('.bk-x').addEventListener('click', e => { e.stopPropagation(); esconderBalao(); jaDisse('x'); });
  balao.addEventListener('click', () => { esconderBalao(); abrir(); });
  const jaDisse = k => { try { if (k) sessionStorage.setItem('bk_' + k, '1'); else return sessionStorage.getItem('bk_oi'); } catch (e) { return false; } };

  /* ---------------- painel ---------------- */
  function msg(html, quem, acoes) {
    const m = document.createElement('div');
    m.className = 'bk-msg ' + quem;
    m.innerHTML = html;
    if (acoes && acoes.length) {
      const d = document.createElement('div'); d.className = 'bk-acoes';
      acoes.forEach(a => {
        let el;
        if (a.copy) {
          el = document.createElement('button'); el.type = 'button'; el.textContent = a.t;
          el.addEventListener('click', () => { copiar(a.copy).then(() => { el.textContent = 'Copiado ✓'; pular(); setTimeout(() => el.textContent = a.t, 2200); }); });
        } else {
          el = document.createElement('a'); el.href = a.h; el.textContent = a.t;
          if (/^https?:/.test(a.h)) { el.target = '_blank'; el.rel = 'noopener'; }
        }
        if (a.s) el.classList.add('sec');
        d.appendChild(el);
      });
      m.appendChild(d);
    }
    conv.appendChild(m); conv.scrollTop = conv.scrollHeight;
    return m;
  }
  function copiar(t) {
    return (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => {
      const i = document.createElement('textarea'); i.value = t; i.style.position = 'fixed'; i.style.opacity = '0'; document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); } catch (e) {} i.remove();
    });
  }
  let ocupado = false;
  function responder(f, textoUsuario) {
    if (ocupado) return; ocupado = true;
    if (textoUsuario) msg(textoUsuario.replace(/</g, '&lt;'), 'eu');
    const dig = document.createElement('div'); dig.className = 'bk-digitando'; dig.innerHTML = '<i></i><i></i><i></i>';
    conv.appendChild(dig); conv.scrollTop = conv.scrollHeight; falar(700);
    setTimeout(() => {
      dig.remove();
      if (f) { msg(f.a, 'bot', f.x); cls('bk-feliz', true, 1400); }
      else msg('Hmm, essa eu não sei responder. Mas a equipe sabe! Chama no <b>Discord</b>, ou escolhe uma das opções aqui embaixo.', 'bot', [A('Ir pro Discord', DISCORD)]);
      falar(900); ocupado = false;
    }, calmo ? 0 : 650);
  }
  function montarChips() {
    chips.innerHTML = '';
    CHIPS.forEach(id => {
      const f = FAQ.find(x => x.id === id);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = f.q;
      b.addEventListener('click', () => responder(f, f.q));
      chips.appendChild(b);
    });
  }
  let abriuAntes = false;
  function abrir() {
    if (aberto) return;
    aberto = true; esconderBalao(); acordar();
    painel.classList.add('on'); painel.setAttribute('aria-hidden', 'false'); fab.setAttribute('aria-expanded', 'true');
    pular();
    if (!abriuAntes) {
      abriuAntes = true; montarChips();
      msg('Oi! Eu sou o <b>BK</b>, o gato do Brooklyn. 👋<br>Ajudo quem tá chegando e quem já joga. É só escolher uma pergunta ou escrever a sua.', 'bot');
      falar(1500); acenar();
    }
    setTimeout(() => $('#bk-in').focus({ preventScroll: true }), 300);
  }
  function fechar() {
    if (!aberto) return;
    aberto = false; painel.classList.remove('on'); painel.setAttribute('aria-hidden', 'true'); fab.setAttribute('aria-expanded', 'false'); fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => aberto ? fechar() : abrir());
  $('.bk-fecha').addEventListener('click', fechar);
  addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  $('#bk-form').addEventListener('submit', e => {
    e.preventDefault();
    const i = $('#bk-in'), t = i.value.trim(); if (!t) return; i.value = '';
    responder(achar(t), t);
  });

  /* ---------------- falas automáticas ---------------- */
  setTimeout(() => {
    if (aberto || jaDisse()) return;
    jaDisse('oi'); acenar(); dizer(DICA + ' <b>Clica em mim</b> se precisar.', 11000);
  }, 2400);
  const como = document.getElementById('como-entrar');
  if (como && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) {
        io.disconnect();
        try { if (sessionStorage.getItem('bk_passos')) return; sessionStorage.setItem('bk_passos', '1'); } catch (e) {}
        setTimeout(() => { if (!aberto) { pular(); dizer('Esse é o <b>passo a passo</b>! Quer que eu explique melhor? <b>Clica em mim.</b>', 8000); } }, 700);
      }
    }, { threshold: .45 });
    io.observe(como);
  }

  // ganchos pra outros scripts: window.bk.dizer('texto'), window.bk.abrir()
  window.bk = { dizer, abrir, fechar, acenar, pular };
})();
