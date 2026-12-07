/* Príncipe de Paz — núcleo: Lenis, Barba, transición, menú, cursor, efectos globales */
(function () {
  "use strict";
  var CFG = window.PDP_CONFIG || {};
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var small = matchMedia("(max-width:760px)").matches;

  var PAGES = {};         // registro: PDP.page("home", fn)
  var cleanups = [];      // limpiezas de la página actual
  var ctx = null, current = null, lenis = null, firstLoad = true, delay0 = 0.2;

  var NAMES = { home: "Inicio", nosotros: "Nosotros", inicial: "Nivel Inicial", primaria: "Primaria", admision: "Admisión", vida: "Vida escolar", contacto: "Contacto" };
  var COLORS = { home: "--night", nosotros: "--night", inicial: "--yellow", primaria: "--night-deep", admision: "--coral", vida: "--cream", contacto: "--green" };
  var HREF = { home: "index.html", nosotros: "nosotros.html", inicial: "inicial.html", primaria: "primaria.html", admision: "admision.html", vida: "vida-escolar.html", contacto: "contacto.html" };
  var ORDER = ["home", "nosotros", "inicial", "primaria", "admision", "vida", "contacto"];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  /* ---------- utilidades públicas ---------- */
  var PDP = window.PDP = {
    cfg: CFG, $: $, $$: $$, reduce: reduce, fine: fine, isSmall: function () { return matchMedia("(max-width:760px)").matches; },
    ORDER: ORDER, NAMES: NAMES, HREF: HREF,
    page: function (name, fn) { PAGES[name] = fn; },
    wa: function (text) {
      var n = (CFG.WHATSAPP || "").replace(/\D/g, "");
      return "https://wa.me/" + n + "?text=" + encodeURIComponent(text || CFG.MENSAJE_BASE);
    },
    vibrate: function (p) { try { if (navigator.vibrate) navigator.vibrate(p || 30); } catch (e) {} },
    onCleanup: function (fn) { cleanups.push(fn); },
    on: function (t, ev, fn, o) { t.addEventListener(ev, fn, o); cleanups.push(function () { t.removeEventListener(ev, fn, o); }); },
    lenis: function () { return lenis; },
    delay: function () { return delay0; },
    words: function (el, cls) {
      if (el.dataset.done) return $$(".w>span", el);
      var out = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (p) {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
              var w = document.createElement("span"); w.className = "w";
              var s = document.createElement("span"); s.textContent = p; w.appendChild(s); frag.appendChild(w);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
        });
      })(el);
      el.dataset.done = "1"; el.setAttribute("aria-label", el.textContent);
      return $$(".w>span", el);
    },
    chars: function (el) {
      var txt = el.textContent; el.setAttribute("aria-label", txt); el.textContent = "";
      var out = [];
      txt.split(" ").forEach(function (word, i, arr) {
        var w = document.createElement("span"); w.className = "w"; w.style.display = "inline-block";
        word.split("").forEach(function (c) { var s = document.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true"); s.textContent = c; w.appendChild(s); out.push(s); });
        el.appendChild(w); if (i < arr.length - 1) el.appendChild(document.createTextNode(" "));
      });
      return out;
    },
    photos: setPhotos,
    roll: function (el, text, dur) {
      /* odómetro: cada dígito es una columna que rueda hasta su valor (sin contar de 0 a 100) */
      el.setAttribute("aria-label", text); el.textContent = ""; el.classList.add("roll");
      var cols = [];
      text.split("").forEach(function (c) {
        if (/\d/.test(c)) {
          var col = document.createElement("span"); col.className = "roll__col"; col.setAttribute("aria-hidden", "true");
          var inner = document.createElement("span"); inner.style.display = "block";
          var seq = [].concat([3, 7, 1, 9, 4, 8, 2, 6, 5]).slice(0, 5); seq.push(+c);
          seq.forEach(function (d) { var s = document.createElement("span"); s.textContent = d; inner.appendChild(s); });
          col.appendChild(inner); el.appendChild(col); cols.push({ inner: inner, n: seq.length - 1 });
        } else { var t = document.createElement("span"); t.textContent = c === " " ? " " : c; t.setAttribute("aria-hidden", "true"); el.appendChild(t); }
      });
      return function () {
        cols.forEach(function (c, i) { gsap.fromTo(c.inner, { y: 0 }, { y: -c.n * 1.05 + "em", duration: reduce ? 0 : (dur || 1.4), delay: i * .12, ease: "power3.out" }); });
      };
    },
    _: 0
  };

  /* ---------- fotos: ph[data-src] nunca recortadas ---------- */
  function variants(src) { var m = src.match(/^(.*\/[^/]+?)\.webp$/); return m ? { s: m[1] + "-640.webp", m: m[1] + "-1080.webp", l: src } : null; }
  function paintPhoto(el, src) {
    var v = variants(src), abs = function (u) { return new URL(u, document.baseURI).href; };
    el.dataset.src = src; el.style.setProperty("--bg", "url('" + abs(v ? v.s : src) + "')"); // el fondo desenfocado usa la versión pequeña
    var img = el.querySelector("img"); if (!img) return null;
    img.style.display = ""; el.classList.remove("is-missing");
    if (v) { img.srcset = v.s + " 640w, " + v.m + " 1080w, " + v.l + " 1920w"; img.sizes = el.dataset.sizes || "100vw"; }
    img.src = v ? v.m : src;
    return img;
  }
  PDP.paint = paintPhoto;
  function setPhotos(root) {
    $$(".ph[data-src]", root).forEach(function (el) {
      if (el.dataset.ready) return; el.dataset.ready = "1";
      var img = new Image(); img.alt = el.dataset.alt || ""; img.decoding = "async";
      if (!el.hasAttribute("data-eager")) img.loading = "lazy";
      img.onerror = function () { el.classList.add("is-missing"); img.style.display = "none"; };
      if (el.classList.contains("ph--fit")) img.addEventListener("load", function () { if (matchMedia("(max-width:767px)").matches && img.naturalWidth) el.style.aspectRatio = img.naturalWidth + " / " + img.naturalHeight; });
      el.appendChild(img); paintPhoto(el, el.dataset.src);
    });
  }

  /* ---------- config en el HTML ---------- */
  function fillCfg(root) {
    $$("[data-cfg]", root).forEach(function (el) { var v = CFG[el.dataset.cfg]; if (v) el.textContent = v; });
    $$("[data-wa]", root).forEach(function (a) { a.href = PDP.wa(a.dataset.wa || CFG.MENSAJE_BASE); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-social]", root).forEach(function (a) { a.href = CFG[a.dataset.social.toUpperCase()]; a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-mail]", root).forEach(function (a) { if (CFG.EMAIL) { a.href = "mailto:" + CFG.EMAIL; a.textContent = CFG.EMAIL; } });
    $$("[data-map]", root).forEach(function (f) { f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(CFG.MAPA_QUERY) + "&output=embed"; });
  }

  /* ---------- Lenis ---------- */
  function initLenis() {
    if (!window.Lenis || reduce) return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- header, progreso, menú ---------- */
  var header, progress, menu, menuOpen = false;
  function initChrome() {
    header = $(".header"); progress = $(".progress"); menu = $(".menu");
    var last = 0;
    window.addEventListener("scroll", function () {
      var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
      header.classList.toggle("is-solid", y > 80);
      if (!menuOpen) header.classList.toggle("is-hidden", y > last && y > 160);
      last = y;
    }, { passive: true });
    var btn = $(".menu-btn");
    var links = $$(".menu__links li"), prevs = $$(".menu__prev .ph");
    btn.addEventListener("click", function () { toggleMenu(!menuOpen); });
    $$(".menu__links a").forEach(function (a, i) {
      function show() { prevs.forEach(function (p, j) { p.classList.toggle("on", i === j); }); }
      a.addEventListener("mouseenter", show); a.addEventListener("focus", show); a.addEventListener("touchstart", show, { passive: true });
      a.addEventListener("click", function () { if (menuOpen) setTimeout(function () { toggleMenu(false, true); }, 50); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) toggleMenu(false); });
    function toggleMenu(open, quick) {
      menuOpen = open; btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Cerrar" : "Menú"; document.body.classList.toggle("menu-open", open);
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open) {
        gsap.set(menu, { visibility: "visible" });
        gsap.to(menu, { clipPath: "inset(0 0 0% 0)", duration: reduce ? 0 : .7, ease: "power4.inOut" });
        gsap.fromTo(".menu__links a", { yPercent: 110 }, { yPercent: 0, duration: reduce ? 0 : .9, stagger: .06, ease: "power4.out", delay: .25 });
      } else {
        gsap.to(menu, { clipPath: "inset(0 0 100% 0)", duration: quick || reduce ? 0 : .6, ease: "power4.inOut", onComplete: function () { gsap.set(menu, { visibility: "hidden" }); } });
      }
    }
    PDP.closeMenu = function () { if (menuOpen) toggleMenu(false, true); };
  }

  /* ---------- cursor ---------- */
  function initCursor() {
    if (!fine) return;
    var c = $(".cursor"); document.body.classList.add("has-cursor");
    var xt = gsap.quickTo(c, "x", { duration: .25, ease: "power3" }), yt = gsap.quickTo(c, "y", { duration: .25, ease: "power3" });
    window.addEventListener("mousemove", function (e) { xt(e.clientX); yt(e.clientY); }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cursor],a,button") : null;
      if (!t) { c.classList.remove("big"); c.textContent = ""; return; }
      var label = t.dataset.cursor || (t.matches("a") ? "ABRIR" : "");
      c.textContent = label; c.classList.toggle("big", !!label);
    });
  }

  /* ---------- efectos globales por página ---------- */
  function magnetic(root) {
    if (!fine) return;
    $$(".btn,[data-magnetic]", root).forEach(function (el) {
      var xt = gsap.quickTo(el, "x", { duration: .4, ease: "power3" }), yt = gsap.quickTo(el, "y", { duration: .4, ease: "power3" });
      PDP.on(el, "mousemove", function (e) { var r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .3); yt((e.clientY - r.top - r.height / 2) * .3); });
      PDP.on(el, "mouseleave", function () { xt(0); yt(0); });
    });
  }
  function globalFx(root) {
    var d = delay0;
    $$("[data-split]", root).forEach(function (el) {
      var spans = PDP.words(el);
      if (reduce) return;
      gsap.set(spans, { yPercent: 115 });
      ST.create({ trigger: el, start: "top 92%", once: true, onEnter: function () { gsap.to(spans, { yPercent: 0, duration: 1, stagger: .06, ease: "power4.out", delay: el.hasAttribute("data-now") ? d : 0 }); } });
    });
    $$(".reveal-img", root).forEach(function (el) {
      if (reduce) { el.style.clipPath = "none"; return; }
      var img = el.querySelector("img");
      gsap.to(el, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 40%", scrub: true } });
      if (img) gsap.to(img, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 30%", scrub: true } });
    });
    $$("[data-fade]", root).forEach(function (el) {
      if (reduce) return;
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: "power3.out", delay: el.hasAttribute("data-now") ? d : 0, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });
    // footer gigante
    var fb = $$(".footer__big b", root);
    if (fb.length && !reduce) { gsap.set(fb, { yPercent: 105 }); ST.create({ trigger: ".footer", start: "top 70%", once: true, onEnter: function () { gsap.to(fb, { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: .1 }); } }); }
  }

  /* ---------- tallo ---------- */
  function initStem() {
    var p = $(".stem path"), bud = $(".stem__bud"); if (!p) return;
    if (PDP.isSmall()) { // en celular el tallo es una barra fina que crece con transform (mucho más liviano que redibujar el SVG)
      p.style.display = "none"; var bar = $(".stem__bar");
      if (!bar) { bar = document.createElement("i"); bar.className = "stem__bar"; $(".stem").appendChild(bar); }
      gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
      gsap.fromTo(bud, { scale: 0 }, { scale: 1, ease: "power2.out", scrollTrigger: { start: function () { return ST.maxScroll(window) - innerHeight * .9; }, end: "max", scrub: true } });
      return;
    }
    var len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    gsap.to(p, { strokeDashoffset: 0, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .4 } });
    gsap.fromTo(bud, { scale: 0 }, { scale: 1, ease: "power2.out", scrollTrigger: { start: function () { return ST.maxScroll(window) - innerHeight * .9; }, end: "max", scrub: true } });
  }

  /* ---------- siguiente experiencia: tirar para continuar ---------- */
  function initNext(root) {
    var box = $(".next", root); if (!box) return;
    var ph = $(".next__ph", box), gauge = $(".next__gauge i", box), href = box.dataset.href;
    var pull = 0, going = false, touchY = null, idle = 0;
    function atBottom() { return window.scrollY >= document.documentElement.scrollHeight - innerHeight - 6; }
    function go() { if (going) return; going = true; PDP.vibrate(40); var a = $("a.next__go", box); if (window.barba) barba.go(href); else location.href = href; }
    function apply() {
      var e = Math.min(1, pull);
      ph.style.clipPath = "inset(" + 18 * (1 - e) + "% " + 22 * (1 - e) + "% " + 18 * (1 - e) + "% " + 22 * (1 - e) + "% round " + 40 * (1 - e) + "px)";
      gauge.style.transform = "scaleX(" + e + ")";
      if (e >= 1) go();
    }
    // al acercarse al bloque, la foto crece sola un poco
    ST.create({ trigger: box, start: "top bottom", end: "top top", scrub: true, onUpdate: function (s) { if (pull < s.progress * .35) { pull = s.progress * .35; apply(); } } });
    PDP.on(window, "wheel", function (e) { if (e.deltaY > 0 && atBottom()) { pull += e.deltaY / 1400; idle = 0; apply(); } else if (e.deltaY < 0) { pull = Math.max(0, pull - .1); apply(); } }, { passive: true });
    PDP.on(window, "touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    PDP.on(window, "touchmove", function (e) { if (touchY == null) return; var dy = touchY - e.touches[0].clientY; touchY = e.touches[0].clientY; if (dy > 0 && atBottom()) { pull += dy / 500; idle = 0; apply(); } }, { passive: true });
    var tick = function () { idle++; if (idle > 40 && pull > .35 && !going) { pull = Math.max(.35, pull - .004); apply(); } };
    gsap.ticker.add(tick); PDP.onCleanup(function () { gsap.ticker.remove(tick); });
    PDP.on(box, "click", function (e) { e.preventDefault(); pull = 1; apply(); });
    apply();
  }

  /* ---------- cargar CSS/JS de página ---------- */
  function loadCss(html) {
    var doc = new DOMParser().parseFromString(html, "text/html"), waits = [];
    $$("link[data-page-css]", doc).forEach(function (l) {
      var href = l.getAttribute("href");
      if ($('link[href="' + href + '"]')) return;
      waits.push(new Promise(function (res) { var n = document.createElement("link"); n.rel = "stylesheet"; n.href = href; n.setAttribute("data-page-css", ""); n.onload = n.onerror = res; document.head.appendChild(n); }));
    });
    return Promise.all(waits);
  }
  function loadJs(ns) {
    if (PAGES[ns]) return Promise.resolve();
    return new Promise(function (res) { var s = document.createElement("script"); s.src = "assets/js/" + ns + ".js"; s.onload = s.onerror = res; document.body.appendChild(s); });
  }

  /* ---------- ciclo de vida de página ---------- */
  function enterPage(container) {
    var ns = container.dataset.barbaNamespace; current = ns;
    document.documentElement.style.setProperty("--page", "var(" + COLORS[ns] + ")");
    header.classList.toggle("on-light", container.dataset.header === "light");
    $$(".menu__links a").forEach(function (a) { a.classList.toggle("is-active", a.dataset.ns === ns); });
    setPhotos(document); fillCfg(document);
    return loadJs(ns).then(function () {
      ctx = gsap.context(function () {
        globalFx(container); magnetic(container); initStem(); initNext(container);
        if (PAGES[ns]) PAGES[ns]({ root: container, gsap: gsap, ST: ST, on: PDP.on, delay: delay0 });
      }, container);
      ST.refresh();
    });
  }
  function leavePage() {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = [];
    if (ctx) { ctx.revert(); ctx = null; }
    ST.getAll().forEach(function (s) { s.kill(); });
    $$(".stem path").forEach(function (p) { p.style.strokeDashoffset = ""; });
  }

  /* ---------- cortina ---------- */
  function curtainIn(ns) {
    var c = $(".curtain"), strips = $$(".curtain__strip", c), name = $(".curtain__name", c), fin = $(".curtain__final", c);
    c.style.visibility = "visible"; name.textContent = NAMES[ns] || "";
    c.style.setProperty("--page-next", "var(" + (COLORS[ns] || "--night") + ")");
    gsap.set(strips, { yPercent: 0, y: "100%" }); gsap.set(fin, { y: "100%" }); gsap.set(name, { opacity: 0, y: 40 });
    var tl = gsap.timeline();
    tl.to(strips, { y: "0%", duration: .55, stagger: .08, ease: "power3.inOut" })
      .to(name, { opacity: 1, y: 0, duration: .4, ease: "power3.out" }, "-=.2");
    return tl;
  }
  function curtainOut() {
    var c = $(".curtain"), strips = $$(".curtain__strip", c), name = $(".curtain__name", c), fin = $(".curtain__final", c);
    var tl = gsap.timeline({ onComplete: function () { c.style.visibility = "hidden"; } });
    tl.set(fin, { y: "0%" }).to(name, { opacity: 0, duration: .25 })
      .to(strips, { y: "-100%", duration: .6, stagger: .07, ease: "power3.inOut" }, "<")
      .to(fin, { y: "-100%", duration: .6, ease: "power3.inOut" }, "-=.35");
    return tl;
  }

  /* ---------- entrada ---------- */
  function intro() {
    var el = $(".intro"); if (!el) return Promise.resolve();
    var seen = false; try { seen = sessionStorage.getItem("pdp-intro"); } catch (e) {}
    if (seen || reduce) { el.remove(); return Promise.resolve(); }
    try { sessionStorage.setItem("pdp-intro", "1"); } catch (e) {}
    delay0 = 1.05;
    var chars = PDP.chars($(".intro__t", el));
    return new Promise(function (res) {
      var tl = gsap.timeline({ onComplete: function () { el.remove(); res(); } });
      tl.from(".intro img", { scale: .6, opacity: 0, duration: .45, ease: "back.out(1.6)" })
        .from(chars, { yPercent: 100, opacity: 0, duration: .35, stagger: .02, ease: "power3.out" }, "-=.1")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: .5, ease: "power4.inOut" }, "+=.15");
    });
  }

  /* ---------- arranque ---------- */
  function boot() {
    if (!gsap) return;
    gsap.registerPlugin.apply(gsap, [ST, window.Draggable, window.InertiaPlugin, window.Observer, window.Flip].filter(Boolean));
    ST.config({ ignoreMobileResize: true }); initLenis(); initChrome(); initCursor(); fillCfg(document); setPhotos(document);
    var firstContainer = $('[data-barba="container"]');
    function startTransitions() {
      if (!window.barba) return;
      barba.init({
        preventRunning: true, timeout: 8000,
        prevent: function (o) { var a = o.el; return a.hasAttribute("data-no-barba") || /wa\.me|facebook|instagram|tiktok/.test(a.href); },
        transitions: [{
          name: "cortina",
          once: function () { return Promise.resolve(); },
          leave: function (data) { var ns = (data.trigger && data.trigger.dataset && data.trigger.dataset.ns) || nsFromUrl(data.next.url && data.next.url.path) || "home"; PDP.closeMenu(); return curtainIn(ns).then(function () { leavePage(); }); },
          beforeEnter: function (data) { return loadCss(data.next.html); },
          enter: function (data) {
            delay0 = .5; window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true });
            return enterPage(data.next.container).then(function () { return curtainOut(); });
          }
        }]
      });
    }
    function nsFromUrl(p) { p = p || ""; for (var k in HREF) { if (p.indexOf(HREF[k]) > -1) return k; } return p === "/" || p === "" ? "home" : null; }
    intro().then(function () { delay0 = .2; return enterPage(firstContainer); }).then(startTransitions);
    // los eventos de scroll de la intro se resuelven en paralelo para no bloquear la portada
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
