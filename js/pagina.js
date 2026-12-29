/* 7 Minutos de Silencio — scripts da página (20/12/2026).
   Formato estudado em D:\Projetos\Infoprodutos\_raio-x\interruptor-ronquido (replica/pagina.html). */

(function () {
  var CONFIG = {
    /* Checkout do produto "7 Minutos de Silencio" (Hotmart 9351306, oferta pytevrid — hotmart/cadastro.md). */
    checkout: "https://pay.hotmart.com/K109090698H?off=pytevrid&checkoutMode=10",
    /* VSL (21/12/2026): vídeo baixado da oferta estudada, transcodificado para 640×800 / ~83 MB
       (limite do GitHub Pages é 100 MB por arquivo; original era 720×900 / 161,9 MB). O clique no
       play toca com som; a oferta libera no segundo do pitch (comportamento estudado em
       _raio-x/interruptor-ronquido/replica/vsl.md: cta no segundo 940 de 1166). */
    videoSrc: "video/vsl.mp4",
    /* Segundo do vídeo em que a oferta libera (mesma referência do pitch estudado). */
    pitch: 940,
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
  /* --- API de Conversões (23/12/2026): o PageView vai pelo pixel e pelo servidor de eventos
     (VPS, serviço eventos-silencio; ronquido/LEIA-ME-eventos.md) com o mesmo eventID: a Meta conta uma vez.
     O servidor só aceita PageView, ViewContent e InitiateCheckout; os eventos próprios seguem só no pixel. --- */
  var EVENTOS = "https://eventos.vbuenos.com/silencio/e";
  function leerCookie(n) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
    return m ? m[1] : null;
  }
  function gravarCookie(n, v) {
    document.cookie = n + "=" + v + "; path=/; max-age=7776000; SameSite=Lax";
  }
  /* _fbp e _fbc no formato da Meta, gravados antes do pixel carregar (ele reaproveita os que já existem). */
  function idsMeta() {
    var agora = Date.now();
    var fbp = leerCookie("_fbp");
    if (!fbp) { fbp = "fb.1." + agora + "." + Math.floor(Math.random() * 1e10); gravarCookie("_fbp", fbp); }
    var fbc = leerCookie("_fbc");
    var clid = null;
    try { clid = new URLSearchParams(location.search).get("fbclid"); } catch (e) {}
    if (clid && /^[A-Za-z0-9_-]{1,500}$/.test(clid) && !(fbc && fbc.slice(-clid.length - 1) === "." + clid)) {
      fbc = "fb.1." + agora + "." + clid; gravarCookie("_fbc", fbc);
    }
    return { fbp: fbp, fbc: fbc };
  }
  function novoId() {
    try { return crypto.randomUUID().replace(/-/g, ""); } catch (e) {}
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }
  function enviarServidor(evento, id, ids) {
    var corpo = { event_name: evento, event_id: id, event_source_url: location.href.split("#")[0], custom_data: {} };
    if (ids.fbp) corpo.fbp = ids.fbp;
    if (ids.fbc) corpo.fbc = ids.fbc;
    /* text/plain evita o preflight; keepalive deixa o envio terminar mesmo se a pessoa sair. */
    try {
      fetch(EVENTOS, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(corpo) })
        .catch(function () {});
    } catch (e) {}
  }

  /* Conferência local (127.0.0.1, localhost, arquivo) não liga o pixel: não suja os dados da Meta. */
  var local = location.protocol === "file:" || /^(localhost|127\.|\[::1\]$)/.test(location.hostname);
  var track = null;
  if (CONFIG.pixelId && !local) {
    var ids = idsMeta();
    track = inyectarFbq(CONFIG.pixelId);
    var idPv = novoId();
    track("track", "PageView", {}, { eventID: idPv });
    enviarServidor("PageView", idPv, ids);
  }

  /* Quem chega do /quiz/ vê a faixa com o resultado (index.html, #de-quiz). */
  try { if (/[?&]quiz=1\b/.test(location.search)) document.getElementById("de-quiz").hidden = false; } catch (e) {}

  /* --- Link do checkout: mantém os parâmetros da página (utm_*, fbclid, src, sck, xcod) --- */
  /* Cada botão de compra (Completo e Básico) guarda a sua oferta e ganha os parâmetros da página. */
  try {
    var q = new URLSearchParams(location.search);
    document.querySelectorAll(".botao-compra").forEach(function (b) {
      var u = new URL(b.getAttribute("href") || CONFIG.checkout);
      PERMITIDOS.forEach(function (k) { var v = q.get(k); if (v) u.searchParams.set(k, v); });
      b.href = u.toString();
    });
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

  /* --- Liberar a oferta: o vídeo no segundo do pitch, o clique na capa (sem vídeo) ou ?cta=1. --- */
  var liberado = false;
  function liberar() {
    if (liberado) return;
    liberado = true;
    document.body.classList.add("vsl-cta");
    iniciarReloj();
    if (track) track("track", "OfferViewed");
    try { armarSalida(); } catch (e) {}
  }
  /* --- Pop-up de saída (21/12/2026; substitui o back redirect para /oferta/, que fica de reserva).
       Mesma oferta da /oferta/: Solo la rutina, US$ 5,90, oferta 3bcjf1u0 (dialog #salida no index.html).
       Só existe depois da oferta liberada (liberar() chama armarSalida()). Uma vez por sessão: a marca
       "sms_salida" no sessionStorage é gravada ao abrir o pop-up, no clique do botão de compra principal
       e pela página /oferta/. Gatilhos:
       - "voltar" (celular e computador): a entrada atual vira "base" (replaceState) e por cima entra uma
         cópia (pushState). Voltar para a base abre o pop-up e empurra a cópia de novo (a pessoa fica na
         página). Se voltar de novo (pop-up aberto ou já fechado), sai normalmente (history.back()).
         Âncoras internas (#...) criam entradas sem a marca "base", então não abrem nada.
       - só computador (ponteiro fino): mouse saindo pelo topo da janela, depois de 5 s na página.
       Obs.: no Chrome, se a pessoa não tocou em nada da página, o "voltar" pode pular a entrada criada
       pelo script (proteção do navegador) e sair direto, sem pop-up. --- */
  var SALIDA = "sms_salida";
  var inicioPagina = Date.now();
  var marcarSalida = function () { try { sessionStorage.setItem(SALIDA, "1"); } catch (e) {} };
  var salidaUsada = function () { try { return !!sessionStorage.getItem(SALIDA); } catch (e) { return true; } };
  try { document.querySelectorAll(".botao-compra").forEach(function (b) { b.addEventListener("click", marcarSalida); }); } catch (e) {}

  function armarSalida() {
    var dlg = document.getElementById("salida");
    if (!dlg || salidaUsada()) return;
    var temDialog = typeof dlg.showModal === "function";
    var focoAntes = null;

    /* Botão do pop-up: checkout 3bcjf1u0 + parâmetros do anúncio. */
    try {
      var bs = document.getElementById("salida-botao");
      var qs = new URLSearchParams(location.search);
      var us = new URL(bs.getAttribute("href"));
      var mud = false;
      PERMITIDOS.forEach(function (k) { var v = qs.get(k); if (v) { us.searchParams.set(k, v); mud = true; } });
      if (mud) bs.href = us.toString();
    } catch (e) {}

    function abrir() {
      if (salidaUsada() || dlg.open) return false;
      marcarSalida();
      focoAntes = document.activeElement;
      document.documentElement.classList.add("salida-aberta");
      dlg.showModal();
      try { if (track) track("trackCustom", "PopupSalida"); } catch (e) {}
      return true;
    }
    function fechar() { try { if (dlg.open) dlg.close(); } catch (e) {} }

    if (temDialog) {
      /* Ao fechar (×, "No, gracias", Esc, fundo ou voltar): destrava a rolagem e devolve o foco.
         Observa o atributo "open" além do evento "close" (no navegador embutido do app o "close" não chegou). */
      var aoFechar = function () {
        if (dlg.open || !document.documentElement.classList.contains("salida-aberta")) return;
        document.documentElement.classList.remove("salida-aberta");
        try { if (focoAntes && focoAntes !== document.body && focoAntes.focus) focoAntes.focus(); } catch (e) {}
      };
      dlg.addEventListener("close", aoFechar);
      try { new MutationObserver(aoFechar).observe(dlg, { attributes: true, attributeFilter: ["open"] }); } catch (e) {}
      /* Clique no fundo (fora da caixa) fecha. */
      dlg.addEventListener("click", function (ev) {
        if (ev.target !== dlg) return;
        var r = dlg.getBoundingClientRect();
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) fechar();
      });
      document.getElementById("salida-cerrar").addEventListener("click", fechar);
      document.getElementById("salida-no").addEventListener("click", fechar);

      /* Saída pelo topo (só computador). */
      if (window.matchMedia && matchMedia("(pointer:fine)").matches) {
        document.addEventListener("mouseout", function (ev) {
          try {
            if (ev.relatedTarget || ev.clientY > 0) return;
            if (Date.now() - inicioPagina < 5000) return;
            abrir();
          } catch (e) {}
        });
      }
    }

    /* "Voltar". */
    if (window.history && history.pushState) {
      history.replaceState({ smsBase: 1 }, "", location.href);
      history.pushState({ smsTopo: 1 }, "", location.href);
      window.addEventListener("popstate", function (ev) {
        try {
          if (!ev.state || !ev.state.smsBase) return;
          if (temDialog && abrir()) {
            history.pushState({ smsTopo: 1 }, "", location.href);
            return;
          }
          if (!temDialog && !salidaUsada()) {
            /* Navegador sem <dialog>: reserva antiga, a página /oferta/. */
            marcarSalida();
            location.replace("/oferta/" + location.search);
            return;
          }
          /* Já mostrou (ou comprou): deixa sair. */
          fechar();
          history.back();
        } catch (e) {}
      });
    }
  }

  /* --- Player: clique no play toca o vídeo com som (o gesto do clique permite áudio); a oferta
       libera no segundo do pitch. Se o vídeo falhar ao carregar, o clique na capa libera a oferta
       (reserva). Ao terminar, o botão volta para replays. --- */
  var video = document.getElementById("video");
  var play = document.getElementById("play");
  if (video && CONFIG.videoSrc && play) {
    var falhou = false;
    var barra = document.getElementById("barra");
    video.addEventListener("timeupdate", function () {
      if (video.currentTime >= CONFIG.pitch) liberar();
      /* Barra vermelha: mesma curva do player estudado (replica/vsl.md), 100 x raiz(1 - (x-1)^2):
         com 10% do vídeo mostra 44%, com 50% mostra 87%, e fecha em 100% no fim. */
      var x = video.duration ? Math.min(1, video.currentTime / video.duration) : 0;
      if (barra) barra.style.transform = "scaleX(" + Math.sqrt(1 - (x - 1) * (x - 1)) + ")";
    });
    video.addEventListener("ended", function () {
      liberar();
      play.hidden = false; /* replay disponível */
    });
    video.addEventListener("error", function () {
      falhou = true;
      try { video.removeAttribute("src"); } catch (e) {}
    });
    play.addEventListener("click", function () {
      if (falhou) { liberar(); return; }
      if (video.ended || video.currentTime >= video.duration - 0.5) { try { video.currentTime = 0; } catch (e) {} }
      play.hidden = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () { play.hidden = false; });
    });
  } else if (play) {
    play.addEventListener("click", liberar);
  }
  if (/[?&]cta=1\b/.test(location.search)) liberar();
})();