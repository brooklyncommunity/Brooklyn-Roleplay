/* =========================================================
   BROOKLYN ROLEPLAY — página inicial
   ========================================================= */
(function () {
  'use strict';

  /* ============ CONFIG — edite aqui ============ */
  const CONFIG = {
    ip: '191.96.78.19:22077',
    discord: 'https://discord.gg/KSP7CSW2YY',
    // link do instalador do Launcher Brooklyn (deixe vazio enquanto não tiver)
    launcher: 'https://github.com/brooklyncommunity/brooklyn-roleplay/releases/latest/download/Brooklyn-Launcher-Setup.exe',
    logo: 'main/files/images/logo.png'
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  $$('.js-logo').forEach((img) => { if (CONFIG.logo) img.src = CONFIG.logo; });

  /* ============ Toast ============ */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg, ms = 2600) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), ms);
  };
  window.bkToast = toast;

  /* ============ Copiar ============ */
  const copy = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fallback */ }
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  };
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-copy]');
    if (!el) return;
    const ok = await copy(el.getAttribute('data-copy'));
    toast(ok ? (el.getAttribute('data-toast') || 'Copiado!') : 'Não deu pra copiar. Selecione e copie manualmente.');
  });

  /* ============ Conectar / launcher ============ */
  $$('.js-connect').forEach((a) => a.addEventListener('click', () => {
    toast('Abrindo o MTA… Se não abrir, instale o MTA:SA ou cole o IP no Quick Connect.', 4200);
  }));
  $$('.js-launcher').forEach((a) => {
    if (CONFIG.launcher) { a.href = CONFIG.launcher; a.setAttribute('download', ''); }
    else {
      a.querySelector('span').textContent = 'Em breve';
      a.addEventListener('click', (e) => { e.preventDefault(); toast('O launcher sai em breve! Fica de olho no Discord.', 3600); });
    }
  });

  /* ============ Header / menu ============ */
  const header = $('#header');
  const toTop = $('#toTop');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    if (toTop) toTop.classList.toggle('is-visible', y > 800);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const burger = $('#burger');
  const nav = $('#nav');
  const closeNav = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.dataset.ok = 1;
  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', closeNav));

  const sections = $$('main section[id]');
  const links = $$('a', nav);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => so.observe(s));
  }

  /* ============ Aparecer ao rolar ============ */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ============ Personagens acompanham o mouse ============ */
  const inner = $('.vi-chars__in');
  if (inner && window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('.hero').addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      inner.style.transform = `translate(${x * -12}px, ${y * -6}px)`;
    });
  }

  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
