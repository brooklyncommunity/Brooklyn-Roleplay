// =========================================================
// LIVE — o vídeo vai direto de quem transmite pra quem assiste (WebRTC). O servidor só apresenta os dois.
// =========================================================
(() => {
  'use strict';
  const B = window.BKApp, R = window.BKR, { esc, aviso, vibrar } = B, { rede, folha, fecharFolha, svg, IC, lista, img, olhar } = R;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = $('#live');
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const olho = svg('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>');
  let L = null;       // live aberta: { id, dono, pcs, midia, chat, ... }
  const pronto = (pc) => new Promise((ok) => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });

  // ---------------- começar
  function comecar() {
    if (!R.pronto()) return; if (!R.X.cfg.lives && !R.equipe()) return aviso('As lives estão pausadas pela equipe.');
    const tela = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/Android/i.test(navigator.userAgent);
    const f = folha('Fazer uma live', `<form class="forma"><label class="campo"><span>Título</span><input name="t" maxlength="60" placeholder="ex.: Racha na praça" /></label><p class="dica-live">Até ${+R.X.cfg.livesMax || 12} pessoas assistem ao mesmo tempo. Nudez, ofensa ou crime de verdade derruba a live e dá ban.</p>${tela ? '<button class="pilula" data-modo="tela">Transmitir a tela do jogo</button><button class="pilula pilula--linha" data-modo="camera">Usar a câmera</button>' : '<button class="pilula" data-modo="camera">Abrir a câmera</button><p class="dica-live">Pra transmitir a tela do jogo, abra brooklynroleplay.com.br/app no PC.</p>'}</form>`);
    $('form', f).onsubmit = async (e) => { e.preventDefault(); const modo = (e.submitter && e.submitter.dataset.modo) || 'camera', titulo = e.target.t.value.trim(); fecharFolha(); iniciar(modo, titulo); };
  }
  const pedir = (modo, frente = true) => modo === 'tela' ? navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30, width: { max: 1280 } }, audio: true }) : navigator.mediaDevices.getUserMedia({ video: { facingMode: frente ? 'user' : 'environment', width: { ideal: 720 }, height: { ideal: 1280 }, frameRate: { ideal: 24 } }, audio: { echoCancellation: true, noiseSuppression: true } });
  async function iniciar(modo, titulo) {
    let m; try { if (!navigator.mediaDevices) throw 0; m = await pedir(modo); } catch (e) { return aviso(modo === 'tela' ? 'A tela não foi compartilhada.' : 'Não consegui abrir a câmera. Permita a câmera e o microfone (e use a versão nova do app).', 5000); }
    const r = await rede('live_abrir', { titulo, modo }); if (!r.ok) return m.getTracks().forEach((t) => t.stop());
    L = { id: r.id, dono: true, modo, frente: true, m, pcs: {}, fila: [], chat: 0, falha: 0 }; montar(titulo || 'Ao vivo', R.eu()); $('video', el).srcObject = m; $('video', el).muted = true; $('video', el).classList.toggle('espelho', modo === 'camera');
    m.getVideoTracks()[0].onended = () => L && L.dono && sair(); try { L.trava = await navigator.wakeLock.request('screen'); } catch (e) {}
    rodar(); vigiar();
  }
  async function novoEspectador(e) {
    const eu = L, pc = new RTCPeerConnection(ICE); eu.pcs[e] = pc; eu.m.getTracks().forEach((t) => pc.addTrack(t, eu.m));
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) { pc.close(); if (eu.pcs[e] === pc) delete eu.pcs[e]; } else if (pc.connectionState === 'connected') qualidade(); };
    await pc.setLocalDescription(await pc.createOffer()); await pronto(pc); if (L === eu) eu.fila.push({ e, sdp: pc.localDescription.sdp });
  }
  // divide a internet de quem transmite entre quem assiste
  function qualidade() { if (!L) return; const l = Object.values(L.pcs), k = l.length <= 3 ? 1100 : l.length <= 7 ? 550 : 300; l.forEach((pc) => pc.getSenders().forEach((s) => { if (!s.track || s.track.kind !== 'video') return; const p = s.getParameters(); if (!p.encodings || !p.encodings.length) return; p.encodings[0].maxBitrate = k * 1000; s.setParameters(p).catch(() => {}); })); }

  // ---------------- assistir
  async function ver(id) {
    if (!R.pronto()) return; if (L) return; L = { id, dono: false, chat: 0, falha: 0, tent: 0 }; montar('', null); $('.lv-msg', el).textContent = 'Conectando…'; rodar();
  }
  async function receber(sdp) {
    const eu = L; if (eu.pc) eu.pc.close(); const pc = eu.pc = new RTCPeerConnection(ICE), v = $('video', el);
    pc.ontrack = (e) => { if (v.srcObject !== e.streams[0]) { v.srcObject = e.streams[0]; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); $('.lv-som', el).hidden = false; }); } };
    pc.onconnectionstatechange = () => { if (L !== eu) return; if (pc.connectionState === 'connected') { $('.lv-msg', el).textContent = ''; clearTimeout(eu.t); } if (pc.connectionState === 'failed') repetir(eu); };
    await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await pronto(pc); if (L === eu) eu.resposta = pc.localDescription.sdp;
    clearTimeout(eu.t); eu.t = setTimeout(() => { if (L === eu && pc.connectionState !== 'connected') repetir(eu); }, 14000);
  }
  function repetir(eu) { clearTimeout(eu.t); if (L !== eu) return; if (eu.tent++ < 1) { eu.denovo = true; $('.lv-msg', el).textContent = 'Tentando de novo…'; } else $('.lv-msg', el).textContent = 'Sua internet não deixou conectar direto. Tente em outra rede (Wi-Fi ou dados).'; }

  // ---------------- conversa com o servidor
  async function rodar() {
    const eu = L; if (!eu) return;
    if (eu.dono) { const of = eu.fila.splice(0), r = await rede('live_host', { id: eu.id, chat: eu.chat, ofertas: of }, true); if (L !== eu) return;
      if (!r.ok) { eu.fila.unshift(...of); eu.falha++; } else if (r.acabou) { aviso(r.motivo || 'A live acabou.'); return fim(); } else { eu.falha = 0; pinta(r); lista(r.saiu).forEach((e) => { if (eu.pcs[e]) { eu.pcs[e].close(); delete eu.pcs[e]; } }); qualidade(); lista(r.novos).forEach((n) => novoEspectador(n.e).catch(() => {})); for (const x of lista(r.respostas)) { const pc = eu.pcs[x.e]; if (pc && pc.signalingState === 'have-local-offer') pc.setRemoteDescription({ type: 'answer', sdp: x.sdp }).catch(() => {}); } }
    } else { const d = { id: eu.id, chat: eu.chat }; if (eu.resposta) { d.resposta = eu.resposta; eu.resposta = null; } if (eu.denovo) { d.denovo = true; eu.denovo = false; } const r = await rede('live_ver', d, true); if (L !== eu) return;
      if (r.trava) return fim(); if (!r.ok) { if (!r.fora) { aviso(r.erro || 'Não deu pra entrar.'); return fim(); } if (d.resposta) eu.resposta = d.resposta; eu.falha++; } else if (r.acabou) { aviso('A live acabou.'); return fim(); } else { eu.falha = 0; if (!eu.montou) { eu.montou = true; topo(r.live.titulo, r.live.autor); } pinta(r); if (r.oferta) receber(r.oferta).catch(() => repetir(eu)); } }
    if (eu.falha > 8) { aviso('A conexão com a cidade caiu.'); return fim(); } eu.volta = setTimeout(rodar, eu.fila && eu.fila.length ? 300 : 1500);
  }
  function pinta(r) {
    $('.lv-n', el).textContent = r.live.assistindo; if (r.live.curtidas > (L.cur || 0) && L.cur != null) coracao(); L.cur = r.live.curtidas; const c = $('.lv-chat', el);
    lista(r.chat).forEach((m) => { L.chat = Math.max(L.chat, m.id); c.insertAdjacentHTML('beforeend', `<p><b>${esc(m.de.usuario)}${R.selo(m.de.verificado)}</b> ${esc(m.texto)}</p>`); }); while (c.children.length > 40) c.firstChild.remove(); if (lista(r.chat).length) c.scrollTop = c.scrollHeight;
  }
  const topo = (t, a) => { $('.lv-quem', el).innerHTML = a ? `${R.rostoDe(a)}<span><b>${esc(a.usuario)}${R.selo(a.verificado)}</b><small>${esc(t)}</small></span>` : ''; olhar(el); };
  function coracao() { const c = document.createElement('i'); c.className = 'lv-cora'; c.style.setProperty('--x', (Math.random() * 60 - 30) + 'px'); c.innerHTML = IC.cora; el.append(c); setTimeout(() => c.remove(), 1700); }
  function montar(t, a) {
    const cam = L.dono && L.modo === 'camera' && 'ontouchstart' in window;
    el.innerHTML = `<video playsinline autoplay></video><p class="lv-msg"></p><header><button class="quem lv-quem" disabled></button><em class="lv-tag">AO VIVO</em><span class="lv-v">${olho}<b class="lv-n">0</b></span><button class="lv-x" aria-label="${L.dono ? 'Encerrar live' : 'Sair da live'}">${IC.x}</button></header>
      <div class="lv-pe"><div class="lv-chat" aria-live="polite"></div><button class="pilula lv-som" hidden>Tocar o som</button><form class="lv-form"><input maxlength="140" placeholder="Comente na live" aria-label="Comentário" autocomplete="off" enterkeyhint="send" />${L.dono ? `<button type="button" data-mic aria-label="Microfone" aria-pressed="true">${svg('<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>')}</button>${cam ? `<button type="button" data-virar aria-label="Virar câmera">${svg('<path d="M4 9a8.500 8.500 0 0 1 15-1.500M20 15A8.500 8.500 0 0 1 5 16.500M19.500 3.500v4h-4M4.500 20.500v-4h4"/>')}</button>` : ''}` : `<button type="button" data-cora aria-label="Curtir">${IC.cora}</button>${R.equipe() ? `<button type="button" data-derruba aria-label="Derrubar live">${svg('<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>')}</button>` : ''}`}</form></div>`;
    el.hidden = false; topo(t, a); $('.lv-x', el).onclick = () => sair(); $('.lv-som', el).onclick = (e) => { $('video', el).muted = false; e.currentTarget.hidden = true; };
    $('form', el).onsubmit = async (e) => { e.preventDefault(); const i = $('input', el), x = i.value.trim(); if (!x) return; i.value = ''; const r = await rede('live_falar', { id: L.id, texto: x }); if (!r.ok) i.value = x; };
    const o = (s, f) => { const b = $(s, el); if (b) b.onclick = () => f(b); };
    o('[data-cora]', () => { vibrar(); coracao(); L.cur = (L.cur || 0) + 1; rede('live_curtir', { id: L.id }, true); }); o('[data-mic]', (b) => { const k = L.m.getAudioTracks()[0]; if (!k) return aviso('Essa live está sem áudio.'); k.enabled = !k.enabled; b.setAttribute('aria-pressed', k.enabled); aviso(k.enabled ? 'Microfone ligado.' : 'Microfone desligado.'); });
    o('[data-derruba]', async (b) => { if (!b.dataset.certeza) { b.dataset.certeza = 1; return aviso('Toque de novo pra derrubar esta live.'); } if ((await rede('live_fechar', { id: L.id })).ok) { aviso('Live derrubada.'); fim(); } });
    o('[data-virar]', async () => { const eu = L; eu.frente = !eu.frente; eu.m.getVideoTracks().forEach((t) => { t.onended = null; t.stop(); }); try { const n = await pedir('camera', eu.frente), v = n.getVideoTracks()[0]; n.getAudioTracks().forEach((t) => t.stop()); eu.m.removeTrack(eu.m.getVideoTracks()[0]); eu.m.addTrack(v); Object.values(eu.pcs).forEach((pc) => pc.getSenders().forEach((s) => s.track && s.track.kind === 'video' && s.replaceTrack(v))); $('video', el).classList.toggle('espelho', eu.frente); } catch (e) { aviso('Não consegui virar a câmera.'); } });
  }
  function sair() {
    if (!L) return; if (L.dono && !L.certeza) { const eu = L; eu.certeza = true; setTimeout(() => (eu.certeza = false), 3000); return aviso('Toque de novo pra encerrar a live.'); }
    rede(L.dono ? 'live_fechar' : 'live_ver', { id: L.id, sair: true }, true); fim();
  }
  function fim() { const eu = L; if (!eu) return; L = null; clearTimeout(eu.volta); clearTimeout(eu.t); clearInterval(eu.vigia); if (eu.m) eu.m.getTracks().forEach((t) => { t.onended = null; t.stop(); }); if (eu.pc) eu.pc.close(); Object.values(eu.pcs || {}).forEach((p) => p.close()); try { eu.trava && eu.trava.release(); } catch (e) {} el.hidden = true; el.innerHTML = ''; listar(); }
  // confere a imagem da live de tempos em tempos: nudez derruba
  async function vigiar() {
    const eu = L; let ruim = 0; const f = await R.carregarFiltro(); if (!f || L !== eu) return;
    eu.vigia = setInterval(async () => { const v = $('video', el); if (L !== eu || !v || !v.videoWidth) return; try { const c = document.createElement('canvas'); c.width = c.height = 224; c.getContext('2d').drawImage(v, 0, 0, 224, 224); const r = await f.olhar(c); ruim = (r.Porn || 0) + (r.Hentai || 0) > .92 ? ruim + 1 : 0; if (ruim >= 2 && L === eu) { rede('suspeita', {}, true); eu.certeza = true; sair(); aviso('Sua live foi encerrada: parece ter nudez. Isso dá ban.', 6000); } } catch (e) {} }, 15000);
  }
  // ---------------- quem está ao vivo aparece primeiro nos stories
  async function listar() {
    const s = $('#stories'); if (!s || R.estado() !== 'pronto' || R.travado()) return; const r = await rede('lives', {}, true); if (!r.ok) return; $$('.story--live').forEach((x) => x.remove());
    const h = lista(r.lista).filter((l) => !l.eu).map((l) => `<button class="story story--live" data-live="${l.id}"><span class="anel"><i>${l.autor.foto ? img(l.autor.foto).replace('<img', '<img class="foto"') : `<b class="ini">${esc(l.autor.usuario.charAt(0).toUpperCase())}</b>`}</i><em>AO VIVO</em></span><small>${esc(l.autor.usuario)}</small></button>`).join(''); if (h && s.firstElementChild) { s.firstElementChild.insertAdjacentHTML('afterend', h); olhar(s); }
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-live]'); if (b) ver(+b.dataset.live); if (e.target.closest('[data-fazerlive]')) { fecharFolha(); comecar(); } });
  document.addEventListener('bk:rede', () => setTimeout(listar, 600)); setInterval(() => { if (!document.hidden && !L && $('#t-inicio').classList.contains('ativa')) listar(); }, 12000);
  window.BKLive = { ver, comecar, voltar: () => { if (!L) return false; sair(); return true; }, _: () => L };
})();
