/* Funil pós-compra (upsell, downsell, gracias) — 21/12/2026.
   Só o pixel Meta do produto com PageView. Nada de Purchase: a Hotmart já envia o evento de compra.
   Função de injeção copiada de js/pagina.js (mesmo padrão). Mercado Argentina: sem aviso de cookies. */

(function () {
  var PIXEL_ID = "1532876012054313";

  function inyectarFbq(id) {
    if (!window.fbq) {
      var n = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      window.fbq = n;
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
    }
    window.fbq("init", id);
    return function () { window.fbq.apply(null, arguments); };
  }

  if (PIXEL_ID) {
    var track = inyectarFbq(PIXEL_ID);
    track("track", "PageView");
  }
})();
