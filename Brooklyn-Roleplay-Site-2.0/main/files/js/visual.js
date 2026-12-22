// Visual do site: cinza claro (padrão) ou escuro. Roda no <head> para não piscar.
(function () {
  var h = document.documentElement, k = 'bk:visual', v;
  try { v = localStorage.getItem(k); } catch (e) {}
  h.classList.toggle('claro', v !== 'escuro');
  var SOL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/></svg>';
  var LUA = '<svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg>';
  document.addEventListener('DOMContentLoaded', function () {
    var a = document.querySelector('.header__actions'); if (!a) return;
    var b = document.createElement('button'); b.className = 'visual-btn'; b.type = 'button';
    function pinta() { var c = h.classList.contains('claro'); b.innerHTML = c ? LUA : SOL; b.title = c ? 'Usar a versão escura' : 'Usar a versão clara'; b.setAttribute('aria-label', b.title); }
    b.onclick = function () { var c = h.classList.toggle('claro'); try { localStorage.setItem(k, c ? 'claro' : 'escuro'); } catch (e) {} pinta(); };
    pinta(); a.insertBefore(b, a.querySelector('.burger'));
  });
})();
