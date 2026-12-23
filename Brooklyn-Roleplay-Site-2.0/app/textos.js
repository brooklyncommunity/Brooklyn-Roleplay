// =========================================================
// COMO FUNCIONA, REGRAS, TERMOS E PRIVACIDADE — cada parte com uma ilustração do BK
// =========================================================
(() => {
  'use strict';
  const A = '#89cff0', P = '#0b1119', V = '#ff4d61';
  let n = 0;
  const gato = (x, y, k, pose, op = {}) => { const s = window.BKGato.desenhar(pose || {}, { rosto: true, id: 'tx' + (++n) }); return `<g transform="translate(${x} ${y}) scale(${k})">${op.verm ? s.replace(/#89cff0/g, V).replace(/#dff5ff/g, '#ffe3e6') : s}</g>`; };
  const fone = (x, y, w, h, dentro, cor = '#fff') => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="13" fill="${P}"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="9" fill="${cor}"/>${dentro || ''}</g>`;
  const bal = (x, y, w, h, c, t = '', tc = P) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="${Math.min(14, h / 2)}" fill="${c}"/>${t ? `<text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${tc}">${t}</text>` : ''}</g>`;
  const nao = (x, y, r) => `<g fill="none" stroke="${V}" stroke-width="8"><circle cx="${x}" cy="${y}" r="${r}" fill="none"/><path d="M${x - r * .7} ${y - r * .7}L${x + r * .7} ${y + r * .7}"/></g>`;
  const cidade = (y, c) => `<path fill="${c}" d="M0 ${y}V${y - 34}h26v-22h30v40h18v-58h34v34h22v-20h28v46h20v-66h30v30h26v-18h32v42h22v-30h32v34h20V${y}z"/>`;
  const cena = (d, f = '#c9e8fa', g = '#dcdcfb') => { const i = 'cn' + (++n); return `<svg class="cena" viewBox="0 0 340 170" aria-hidden="true"><defs><linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f}"/><stop offset="1" stop-color="${g}"/></linearGradient><clipPath id="${i}c"><rect width="340" height="170" rx="22"/></clipPath></defs><g clip-path="url(#${i}c)"><rect width="340" height="170" fill="url(#${i})"/>${d}</g></svg>`; };
  const C = {
    dois: () => cena(cidade(170, '#a9cfe8') + fone(52, 26, 82, 128, gato(1, 30, .4, {}) + bal(12, 88, 58, 14, A)) + `<path d="M150 78h38M176 66l14 12-14 12M190 104h-38M164 92l-14 12 14 12" fill="none" stroke="#1b4f86" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + `<rect x="206" y="42" width="104" height="72" rx="8" fill="${P}"/><rect x="212" y="48" width="92" height="60" rx="4" fill="#24415c"/><g transform="translate(212 48)">${`<path fill="#3a6385" d="M0 60V40h14V26h16v18h10V18h18v22h14V30h20v30z"/>`}</g>${fone(264, 60, 28, 44, '', A)}<path d="M244 114h28l6 16h-40z" fill="${P}"/>`),
    semcel: () => cena(cidade(170, '#d9b3bf') + gato(40, 26, .92, { palpE: .2, palpD: .2, bravo: -11 }, { verm: true }) + `<g transform="translate(228 34)"><rect width="66" height="106" rx="13" fill="none" stroke="${P}" stroke-width="4" stroke-dasharray="9 8"/><text x="33" y="68" text-anchor="middle" font-size="42" font-weight="800" fill="${V}">?</text></g>`, '#fbdde3', '#f3d3e8'),
    desmaio: () => cena(gato(30, 34, .92, { palpE: 1.1, palpD: 1.1, bravo: 0, cabeca: -9 }, { verm: true }) + `<g transform="translate(30 34) scale(.92) rotate(-9 100 126)" fill="none" stroke="${V}" stroke-width="7" stroke-linecap="round"><path d="M62 76l22 20M84 76 62 96M116 76l22 20M138 76l-22 20"/></g><text x="262" y="92" text-anchor="middle" font-size="40" font-weight="800" fill="${V}">09:41</text><path d="M212 116h22l8-16 12 30 10-22 6 8h42" fill="none" stroke="${V}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, '#2a141a', '#3b1824'),
    preso: () => cena(gato(82, 26, .92, { palpE: .42, palpD: .42, bravo: 15 }, { verm: true }) + [60, 104, 148, 192, 236, 280].map((x) => `<rect x="${x}" width="11" height="170" fill="#8e2b3a"/>`).join('') + `<rect y="14" width="340" height="10" fill="#6d1f2c"/>`, '#2a141a', '#3b1824'),
    roleplay: () => cena(cidade(170, '#a9cfe8') + gato(16, 40, .76, { bravo: 4 }) + bal(170, 32, 132, 34, '#fff', 'Bora pra praça?') + bal(196, 78, 116, 34, A, 'Chego já')),
    meta: () => cena(`<path d="M170 0v170" stroke="${P}" stroke-width="4" stroke-dasharray="10 9"/>` + fone(34, 26, 62, 104, bal(9, 34, 44, 16, A) + bal(9, 56, 34, 16, '#cfd9e4')) + `<path d="M108 76h118" stroke="${V}" stroke-width="7" stroke-linecap="round"/><path d="m212 60 18 16-18 16" fill="none" stroke="${V}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + nao(168, 76, 30) + gato(222, 44, .54, { bravo: 14 })),
    proibido: () => cena(`<rect x="44" y="34" width="112" height="102" rx="16" fill="#fff"/><path d="M56 122l28-34 20 22 16-18 26 30z" fill="#e6aebb"/><circle cx="124" cy="62" r="11" fill="#e6aebb"/>` + nao(100, 85, 46) + gato(176, 34, .78, { palpE: .45, palpD: .45, bravo: 17 }, { verm: true }), '#fbdde3', '#f3d3e8'),
    respeito: () => cena(gato(10, 42, .74, { feliz: 1 }) + gato(182, 42, .74, { feliz: 1 }) + `<path d="M170 78s-22-13-26-27a14 14 0 0 1 26-9 14 14 0 0 1 26 9c-4 14-26 27-26 27z" fill="${V}"/>`),
    golpe: () => cena(fone(48, 24, 80, 128, `<rect x="16" y="30" width="48" height="34" rx="6" fill="#f2c94c"/><path d="M16 42h48" stroke="${P}" stroke-width="6"/>` + bal(16, 78, 48, 14, '#cfd9e4')) + nao(88, 88, 40) + gato(170, 36, .78, { bravo: 15 })),
    club: () => cena([['#e5484d', 24], ['#f0892b', 84], ['#2f6fdc', 144], ['#2f9e4f', 204], ['#8b3dd6', 264]].map(([c, x]) => `<rect x="${x}" y="20" width="52" height="52" rx="17" fill="${c}"/>`).join('') + `<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M50 33v26M37 46h26M100 56l18-18M170 34l13 5v9c0 8-5 12-13 16-8-4-13-8-13-16v-9zM217 56h26M218 54l-1-15 7 7 6-11 6 11 7-7-1 15M290 33l12 9-12 20-12-20z"/></g>` + gato(98, 78, .68, {}) + gato(18, 96, .46, {}) + gato(226, 96, .46, {})),
    live: () => cena(fone(112, 14, 116, 170, gato(4, 34, .54, { boca: .7 }) + `<rect x="14" y="16" width="56" height="18" rx="9" fill="${V}"/><text x="42" y="29" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">AO VIVO</text>`, '#cfe6f6') + `<g fill="${V}">${[[262, 120, 1], [286, 84, .75], [256, 52, .55]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 14s-14-8-16-17A9 9 0 0 1 0-9a9 9 0 0 1 16 6C14 6 0 14 0 14z"/>`).join('')}</g>` + bal(18, 62, 76, 26, '#fff', 'Salve!') + bal(30, 100, 62, 26, A, '🔥')),
    selo: () => cena(gato(30, 36, .86, { feliz: 1 }) + `<g transform="translate(252 84)"><path d="M0-46 14-34l18-2 3 18 14 12-10 15 4 18-18 4-9 16L0 41l-16 6-9-16-18-4 4-18-10-15 14-12 3-18 18 2z" fill="#2f95dc"/><path d="m-17 2 12 12 23-26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    ban: () => cena(gato(24, 36, .84, { palpE: .45, palpD: .45, bravo: 17 }, { verm: true }) + `<g transform="rotate(-9 254 90)"><rect x="196" y="62" width="118" height="56" rx="10" fill="none" stroke="${V}" stroke-width="6"/><text x="255" y="101" text-anchor="middle" font-size="31" font-weight="800" fill="${V}">BANIDO</text></g>`.replace('font-size="31"', 'font-size="25"'), '#2a141a', '#3b1824'),
    dezoito: () => cena(gato(30, 36, .84, {}) + `<circle cx="256" cy="86" r="48" fill="none" stroke="#1b4f86" stroke-width="8"/><text x="256" y="101" text-anchor="middle" font-size="40" font-weight="800" fill="#1b4f86">18+</text>`),
    dados: () => cena(gato(24, 36, .84, { palpE: .5, palpD: .5 }) + `<rect x="212" y="78" width="88" height="64" rx="14" fill="#1b4f86"/><path d="M230 78V60a26 26 0 0 1 52 0v18" fill="none" stroke="#1b4f86" stroke-width="10"/><circle cx="256" cy="106" r="9" fill="#cfe6f6"/><path d="M256 108v16" stroke="#cfe6f6" stroke-width="8" stroke-linecap="round"/>`),
    casa: () => cena(cidade(170, '#a9cfe8') + gato(70, 22, 1, { boca: .6 })),
  };
  const T = {
    como: { tit: 'Como funciona', sub: 'O Miauh liga o seu celular de verdade ao celular do seu personagem.', partes: [
      ['dois', 'Dentro e fora, a mesma conta', 'Você posta aqui e aparece no celular do seu personagem, dentro do jogo. E vale o contrário também. Trocou ou perdeu o celular no jogo? A conta continua sua.'],
      ['semcel', 'Sem celular no jogo, sem Miauh', 'Seu personagem precisa ter um celular na mochila. Se perder, for roubado ou vender, o app trava até ele comprar outro.'],
      ['desmaio', 'Desmaiou, travou', 'Se o personagem cair, o app fica travado com o mesmo tempo do jogo. Ele volta quando o SAMU te reanimar ou quando você acordar no hospital.'],
      ['preso', 'Preso não usa celular', 'Durante a pena o app fica fechado e mostra quanto tempo falta. O relógio só anda com você dentro da cidade.'],
      ['club', 'Miauh Club', 'São comunidades com canais. As oficiais (hospital, oficina, polícia, Groove e Balas) só abrem pra quem trabalha lá no jogo. A sua você cria do seu jeito, até três.'],
      ['live', 'Lives', 'Transmita pela câmera do celular ou a tela do jogo pelo PC. Quem segue você recebe um aviso.'],
      ['selo', 'Perfil verificado', 'A equipe do Brooklyn tem o selo azul. Jogador também pode ter, comprando com PV em Configurações.'],
    ] },
    regras: { tit: 'Regras do Miauh', sub: 'A ideia não é misturar o jogo com a vida real. É compartilhar momentos e trazer algo novo pro roleplay.', partes: [
      ['roleplay', 'O app faz parte do RP', 'Tudo que você posta e manda conta como o celular do seu personagem. As regras da cidade valem aqui também.'],
      ['meta', 'Nada de metagaming', 'Não use fora do RP o que viu aqui pra ganhar vantagem no jogo, nem conte aqui o que o seu personagem não teria como saber.'],
      ['dois', 'Foto de fora pode, com bom senso', 'Você pode postar foto da vida real. Só poste foto sua ou de quem deixou, e nunca mostre endereço, documento ou telefone de ninguém.'],
      ['respeito', 'Respeito sempre', 'Briga de personagem é RP. Racismo, homofobia, machismo, ameaça de verdade e perseguição não são, e dão ban.'],
      ['proibido', 'Pornografia dá ban na hora', 'Nudez, pornografia, violência real e qualquer coisa sexual envolvendo menor são proibidas em posts, mensagens, Club e live. O caso com menor vai pra polícia de verdade.'],
      ['golpe', 'Sem golpe e sem venda por fora', 'Não peça senha, não venda dinheiro do jogo por fora e não mande link suspeito. A equipe nunca pede a sua senha.'],
      ['live', 'Na live vale tudo isso também', 'Live com nudez, crime real ou ofensa é derrubada. Avise quem está perto de você que está ao vivo.'],
      ['ban', 'O que acontece se quebrar', 'A equipe pode apagar, tirar o selo, derrubar a live ou banir do servidor inteiro. Viu algo errado? Toque em Denunciar.'],
    ] },
    termos: { tit: 'Termos de uso', sub: 'Versão 1, de 22 de dezembro de 2026.', partes: [
      ['casa', 'O que é o Miauh', 'O Miauh é o app do Brooklyn Roleplay, feito para uso em roleplay. É um projeto da comunidade, sem ligação com a Rockstar Games, o MTA ou outras redes sociais.'],
      ['dezoito', 'Quem pode usar', 'O Miauh é para maiores de 18 anos que têm conta no servidor. Você cuida da sua conta e da sua senha e responde pelo que é feito com elas.'],
      ['roleplay', 'O que você publica', 'O conteúdo continua sendo seu. Ao publicar, você deixa o Miauh mostrar ele no app, no site e dentro do jogo. Só publique o que você tem direito de usar.'],
      ['proibido', 'O que não pode', 'Pornografia, conteúdo sexual com menores, violência real, preconceito, ameaça, golpe, se passar por outra pessoa, expor dados de alguém e tentar invadir ou atrapalhar o app.'],
      ['ban', 'Moderação', 'A equipe pode remover conteúdo e suspender ou banir quem quebrar as regras. Se achar que foi um erro, fale com a gente no Discord.'],
      ['selo', 'PV e selo', 'O PV é um item virtual do servidor e não vale dinheiro. O selo comprado é do perfil e pode ser retirado se as regras forem quebradas.'],
      ['live', 'Sem garantia de funcionar sempre', 'O app está em Closed Beta. Ele pode cair, mudar ou perder dados. Nas lives, o vídeo vai direto entre os aparelhos, então quem participa pode conseguir ver o endereço de internet do outro.'],
    ] },
    privacidade: { tit: 'Privacidade', sub: 'O que o Miauh guarda e quem vê.', partes: [
      ['dados', 'O que guardamos', 'Seu perfil, posts, mensagens, comunidades e o código do aparelho pra mandar notificação. Tudo fica no servidor do Brooklyn.'],
      ['roleplay', 'Quem vê as suas mensagens', 'As conversas privadas são de quem participa delas. Se alguém denunciar uma mensagem, a equipe vê só aquela mensagem. A Sala da cidade é aberta. Quem administra o servidor tem acesso técnico aos dados.'],
      ['proibido', 'Conferência de fotos', 'Antes de enviar, o seu próprio aparelho confere se a foto parece adulta. Se barrar, a equipe recebe só o aviso, sem a foto.'],
      ['dois', 'Outros serviços', 'As notificações passam pelo Google (Firebase). O site fica na Vercel. Não vendemos os seus dados e não temos propaganda.'],
      ['respeito', 'Os seus direitos', 'Você pode editar ou excluir o seu perfil quando quiser em Configurações > Dados. Pra pedir qualquer outra coisa, chame a equipe no Discord.'],
    ] },
  };
  const pagina = (k) => { const t = T[k]; return `<p class="tx-sub">${t.sub}</p>${t.partes.map(([c, h, p]) => `<article class="tx">${C[c]()}<h2>${h}</h2><p>${p}</p></article>`).join('')}`; };
  window.BKTextos = { T, pagina, cena: (c) => C[c](), VERSAO: 1 };
})();
