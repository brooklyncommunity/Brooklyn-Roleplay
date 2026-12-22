// =========================================================
// BK — o gato do Brooklyn (mascote oficial)
// Gato preto, contorno neon azul bebê, bandana com o B, orelha com um corte.
// BKGato.desenhar(pose) devolve o desenho em SVG (espaço 200 x 240, pés em y=236).
// =========================================================
(function (raiz) {
  'use strict';
  const AZUL = '#89cff0', PRETO = '#07090d';
  const NORMAL = {
    maoE: [58, 188], maoD: [142, 188], peE: [82, 223], peD: [118, 223], cotE: -10, cotD: 10,
    corpo: 0, cabeca: 0, cabX: 0, cabY: 0, rosto: 0, rostoY: 0, olhoX: 0, olhoY: 0,
    palpE: .34, palpD: .34, bravo: 13, boca: 0, rabo: 0, garra: 0, pupila: 1, feliz: 0,
  };
  const CABECA = 'M39 92C35 74 38 63 43 55L40 22C40 13 49 11 56 17L77 35C91 31 109 31 123 35L132 27.5 138 31 139.500 21.500 145 17C152 11 160 14 160 23L157 55C162 63 165 74 161 92C156 119 130 131 100 131C70 131 44 119 39 92Z';
  const CORPO = 'M76 118C64 148 58 178 63 202C67 217 133 217 137 202C142 178 136 148 124 118Z';
  const n = (v) => Math.round(v * 10) / 10;
  let serie = 0;

  function desenhar(pose, op) {
    const p = Object.assign({}, NORMAL, pose), o = op || {};
    const id = o.id || 'g' + (++serie), k = (c) => (o.classes ? ` class="${c}"` : '');
    const membro = (x1, y1, m, dob) => `M${x1} ${y1}Q${n((x1 + m[0]) / 2 + dob)} ${n((y1 + m[1]) / 2 + Math.abs(dob) * .4)} ${n(m[0])} ${n(m[1])}`;
    const pernaE = `M83 200L${n(p.peE[0])} ${n(p.peE[1])}`, pernaD = `M117 200L${n(p.peD[0])} ${n(p.peD[1])}`;
    const r = p.rabo, rabo = `M128 200C${n(158 + r * .3)} 214 ${n(182 + r)} 192 ${n(172 + r)} ${n(166)}C${n(166 + r)} 148 ${n(184 + r * 1.6)} 140 ${n(188 + r * 1.8)} 150`;
    const giroC = `translate(${n(p.cabX)} ${n(p.cabY)}) rotate(${n(p.cabeca)} 100 126)`;
    // silhueta: a mesma forma em 3 camadas (brilho, neon, preto) para o contorno ficar um só
    const forma = (extra, cor) => {
      const l = (d, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w + extra}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const f = (d) => `<path d="${d}" fill="${cor}" stroke="${cor}" stroke-width="${extra}" stroke-linejoin="round"/>`;
      if (o.rosto) return `<g transform="${giroC}">${f(CABECA)}</g>`;
      return (o.busto ? '' : l(rabo, 11)) + l(pernaE, 25) + l(pernaD, 25) + f(CORPO) + `<g transform="${giroC}">${f(CABECA)}</g>`;
    };
    const camadas = (s) => `<g opacity=".1">${s(13, AZUL)}</g>${s(o.rosto ? 9 : 6, AZUL)}${s(0, PRETO)}`;
    const olho = (cx, i, palp, ang) => {
      const x = cx + p.rosto, y = 86 + p.rostoY;
      if (p.feliz > .5) return `<path d="M${n(x - 14)} ${n(y + 4)}Q${n(x)} ${n(y - 16)} ${n(x + 14)} ${n(y + 4)}" fill="none" stroke="#dff5ff" stroke-width="6" stroke-linecap="round"/>`;
      return `<clipPath id="${id}o${i}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="17" ry="18"/></clipPath><g${k('bk-olho')}><g clip-path="url(#${id}o${i})"><ellipse cx="${n(x)}" cy="${n(y)}" rx="16.300" ry="17.300" fill="#dff5ff"/>`
        + `<g${k('bk-pupila')}><ellipse cx="${n(x + p.olhoX)}" cy="${n(y + 3 + p.olhoY)}" rx="10.500" ry="12" fill="${AZUL}"/><ellipse cx="${n(x + p.olhoX)}" cy="${n(y + 3 + p.olhoY)}" rx="${n(4.4 * p.pupila)}" ry="10" fill="${PRETO}"/><circle cx="${n(x + p.olhoX - 4)}" cy="${n(y - 1 + p.olhoY)}" r="2.600" fill="#fff"/></g>`
        + `<rect x="${n(x - 34)}" y="${n(y - 98 + 40 * palp)}" width="68" height="80" fill="${PRETO}" transform="rotate(${ang} ${n(x)} ${n(y - 18 + 40 * palp)})"/></g></g>`;
    };
    const fx = p.rosto, fy = p.rostoY, ab = p.boca;
    const boca = ab > .15
      ? `<path d="M${n(82 + fx)} ${n(106 + fy)}Q${n(100 + fx)} ${n(110 + fy)} ${n(119 + fx)} ${n(105 + fy)}Q${n(114 + fx)} ${n(110 + fy + 15 * ab)} ${n(100 + fx)} ${n(110 + fy + 15 * ab)}Q${n(86 + fx)} ${n(110 + fy + 15 * ab)} ${n(82 + fx)} ${n(106 + fy)}Z" fill="#2b6f94" stroke="${AZUL}" stroke-width="2.600" stroke-linejoin="round"/>`
      : `<path d="M${n(82 + fx)} ${n(107 + fy)}Q${n(91 + fx)} ${n(116 + fy)} ${n(100 + fx)} ${n(108 + fy)}Q${n(112 + fx)} ${n(118 + fy)} ${n(122 + fx)} ${n(102 + fy)}" fill="none" stroke="${AZUL}" stroke-width="3" stroke-linecap="round"/>`;
    const presa = `<path d="M${n(107 + fx)} ${n(109.5 + fy)}l9 -1.500 -3.500 10z" fill="#fff"/>`;
    const big = (x, y, dx, dy) => `<path d="M${n(x + fx * .6)} ${n(y + fy)}l${dx} ${dy}" stroke="${AZUL}" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>`;
    const braco = (d, m, cl) => {
      const g = p.garra && cl === 'bk-braco-d' ? [-7, 0, 7].map((q) => `<path d="M${n(m[0] + 6)} ${n(m[1] + q)}l${n(13 * p.garra)} ${n(q * .3)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('') : '';
      const pata = `M${n(m[0])} ${n(m[1])}h.1`;
      const s = (w, c, a) => `<path d="${pata}" fill="none" stroke="${c}" stroke-width="${w + 9}" stroke-linecap="round" opacity="${a}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
      return `<g${k(cl)}>${g}${s(27, AZUL, .1)}${s(23.5, AZUL, 1)}${s(17.5, PRETO, 1)}</g>`;
    };
    // no "busto" (login) o corpo some atrás da beirada; as patas ficam por cima
    const rec = o.busto ? [`<clipPath id="${id}b"><path d="M-60-90H260V${o.busto}H-60Z"/></clipPath><g clip-path="url(#${id}b)">`, '</g>'] : ['', ''];
    return `<g${k('bk-float')} transform="rotate(${n(p.corpo)} 100 232)">${rec[0]}${camadas(forma)}`
      + (o.rosto ? '' : `<path d="M72 128Q100 146 128 128L123 141 102 166Q100 168 98 166L77 141Z" fill="${AZUL}" stroke="${PRETO}" stroke-width="2.500" stroke-linejoin="round"/><path d="M94.500 143.500h7.200a4 4 0 0 1 1.800 7.600 4.400 4.400 0 0 1-1.400 8.500h-7.600zM98 146.700v3h3a1.500 1.500 0 0 0 0-3zM98 152.700v3.600h3.600a1.800 1.800 0 0 0 0-3.600z" fill="#06223d" fill-rule="evenodd"/>`)
      + `<g transform="${giroC}"><path d="${CABECA}" fill="${PRETO}"/><path d="M48 49L47 25Q47 20 51 22L69 38Q56 41 48 49ZM152 49L153 26Q153 20 149 23L131 38Q144 41 152 49Z" fill="#1c3547"/>`
      + `<g${k('bk-olhos')}>${olho(73, 'e', p.palpE, n(p.bravo))}${olho(127, 'd', p.palpD, n(-p.bravo))}</g>`
      + `<path d="M${n(95 + fx)} ${n(99 + fy)}h10q1.500 0 .5 1.500l-4 4.500q-1.500 1.500-3 0l-4-4.500q-1-1.500.5-1.500z" fill="${AZUL}"/>`
      + `<g${k('bk-boca-sorriso')}>${boca}${presa}</g>${o.classes ? `<ellipse class="bk-boca-o" cx="100" cy="114" rx="8" ry="7" fill="#2b6f94" stroke="${AZUL}" stroke-width="2.600"/>` : ''}`
      + big(50, 100, -27, -5) + big(50, 107, -26, 3) + big(150, 100, 27, -5) + big(150, 107, 26, 3) + '</g>' + rec[1]
      + (o.rosto ? '' : braco(membro(71, 147, p.maoE, p.cotE), p.maoE, 'bk-braco-e') + braco(membro(129, 147, p.maoD, p.cotD), p.maoD, 'bk-braco-d')) + '</g>';
  }
  // só o rosto: ícone do BK nos botões e avatares
  const rosto = (pose, op) => `<svg class="bk-rosto" viewBox="18 0 164 142" aria-hidden="true">${desenhar(pose, Object.assign({ rosto: true, classes: true }, op))}</svg>`;
  raiz.BKGato = { desenhar, rosto, NORMAL, AZUL };
})(typeof window !== 'undefined' ? window : globalThis);
