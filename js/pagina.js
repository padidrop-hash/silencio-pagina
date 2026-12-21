/* 7 Minutos de Silencio — scripts da página (20/12/2026).
   Formato estudado em D:\Projetos\Infoprodutos\_raio-x\interruptor-ronquido (replica/pagina.html). */

(function () {
  var CONFIG = {
    /* Checkout do produto "7 Minutos de Silencio" (Hotmart 9351306, oferta pytevrid — hotmart/cadastro.md). */
    checkout: "https://pay.hotmart.com/K109090698H?off=pytevrid&checkoutMode=10",
    /* PENDENTE (dono, 20/12/2026): URL do vídeo VSL. Vazio = capa parada; o clique na capa
       libera a oferta (botão, contador, aviso e garantia). Quando o vídeo subir: trocar a capa
       pelo player em #vsl e liberar a oferta no segundo do pitch (comportamento estudado em
       _raio-x/interruptor-ronquido/replica/vsl.md: cta no segundo 940 de 1166). */
    videoSrc: "",
    /* Pixel do produto (cadastro.md: 1532876012054313; eventos do checkout já configurados na Hotmart). */
    pixelId: "1532876012054313",
    /* Contador "Cupo con precio especial por 10:00" — mesma mecânica da oferta estudada:
       começa quando o botão aparece, o fim fica no localStorage e, ao zerar, reinicia em 10:00. */
    reloj: 600,
    relojKey: "sms_reloj_fim",
  };

  /* Parâmetros do anúncio que passam pelo checkout (mesma lista do Pasaporte al Inglés). */
  var PERMITIDOS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "src", "sck", "xcod"];

  /* --- Pixel Meta (mesmo padrão de js/pixel.js do Pasaporte al Inglés) --- */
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
  var track = null;
  if (CONFIG.pixelId) { track = inyectarFbq(CONFIG.pixelId); track("track", "PageView"); }

  /* --- Link do checkout: mantém os parâmetros da página (utm_*, fbclid, src, sck, xcod) --- */
  var botao = document.getElementById("botao");
  try {
    var q = new URLSearchParams(location.search);
    var u = new URL(botao.getAttribute("href") || CONFIG.checkout);
    var mudou = false;
    PERMITIDOS.forEach(function (k) { var v = q.get(k); if (v) { u.searchParams.set(k, v); mudou = true; } });
    if (mudou) botao.href = u.toString();
  } catch (e) {}

  /* --- Contador: começa quando a oferta é liberada; ao zerar, reinicia em 10:00 --- */
  function iniciarReloj() {
    var ahora = Date.now();
    var fim = parseInt(localStorage.getItem(CONFIG.relojKey) || "0", 10);
    if (!(fim > ahora)) {
      fim = ahora + CONFIG.reloj * 1000;
      try { localStorage.setItem(CONFIG.relojKey, String(fim)); } catch (e) {}
    }
    var reloj = document.getElementById("reloj");
    (function tick() {
      var rest = Math.max(0, Math.round((fim - Date.now()) / 1000));
      var m = Math.floor(rest / 60), s = rest % 60;
      reloj.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      if (rest <= 0) {
        fim = Date.now() + CONFIG.reloj * 1000;
        try { localStorage.setItem(CONFIG.relojKey, String(fim)); } catch (e) {}
      }
      setTimeout(tick, 250);
    })();
  }

  /* --- Liberar a oferta: clique na capa ou ?cta=1 na URL.
       Quando existir vídeo (videoSrc), o player libera no segundo do pitch em vez disso. --- */
  var liberado = false;
  function liberar() {
    if (liberado) return;
    liberado = true;
    document.body.classList.add("vsl-cta");
    iniciarReloj();
    if (track) track("track", "OfferViewed");
  }
  var play = document.getElementById("play");
  if (play && !CONFIG.videoSrc) play.addEventListener("click", liberar);
  if (/[?&]cta=1\b/.test(location.search)) liberar();

  /* --- Back redirect (21/12/2026): ao apertar "voltar", vai para a oferta de saída /oferta/
       (Solo la rutina, US$ 5,90, oferta 3bcjf1u0), levando a query string (utm_*, fbclid...).
       Uma vez por sessão: a marca "sms_salida" no sessionStorage é gravada ao redirecionar,
       pela página /oferta/ (ao abrir e no link "Volver a la página") e no clique do botão de compra.
       A entrada original vira "base" (replaceState) e por cima entra uma cópia (pushState): só a
       volta para a base redireciona, então âncoras internas (#...) não disparam o redirect.
       Obs.: no Chrome, se a pessoa não tocou em nada da página, o botão "voltar" pode pular a
       entrada criada pelo script (proteção do navegador) e sair direto, sem redirect. --- */
  try {
    var SALIDA = "sms_salida";
    var marcarSalida = function () { try { sessionStorage.setItem(SALIDA, "1"); } catch (e) {} };
    if (botao) botao.addEventListener("click", marcarSalida);
    if (!sessionStorage.getItem(SALIDA) && window.history && history.pushState) {
      history.replaceState({ smsBase: 1 }, "", location.href);
      history.pushState({ smsTopo: 1 }, "", location.href);
      window.addEventListener("popstate", function (ev) {
        try {
          if (!ev.state || !ev.state.smsBase) return;
          if (sessionStorage.getItem(SALIDA)) return;
          marcarSalida();
          location.replace("/oferta/" + location.search);
        } catch (e) {}
      });
    }
  } catch (e) {}
})();