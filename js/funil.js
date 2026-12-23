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

  /* 23/12/2026: o PageView também vai ao servidor de eventos (API de Conversões) com o mesmo eventID,
     igual a js/pagina.js; conferência local não liga o pixel. */
  function leerCookie(n) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
    return m ? m[1] : null;
  }
  var local = location.protocol === "file:" || /^(localhost|127\.|\[::1\]$)/.test(location.hostname);
  if (PIXEL_ID && !local) {
    var track = inyectarFbq(PIXEL_ID);
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    track("track", "PageView", {}, { eventID: id });
    var corpo = { event_name: "PageView", event_id: id, event_source_url: location.href.split("#")[0], custom_data: {} };
    var fbp = leerCookie("_fbp"), fbc = leerCookie("_fbc");
    if (fbp) corpo.fbp = fbp;
    if (fbc) corpo.fbc = fbc;
    try {
      fetch("https://eventos.vbuenos.com/silencio/e", { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(corpo) })
        .catch(function () {});
    } catch (e) {}
  }
})();
