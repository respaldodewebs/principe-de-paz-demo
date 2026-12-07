/* VIDA ESCOLAR — interacción estrella: lienzo infinito + reels */
PDP.page("vida", function (c) {
  var gsap = c.gsap, root = c.root;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  /* ---- lienzo infinito ---- */
  var PHOTOS = [ // 16 fotos únicas: [archivo, categoría, alt]
    ["viv-01", "aula", "Niños atentos en clase"], ["viv-02", "arte", "Manos con pintura"], ["viv-03", "juego", "Niños corriendo en el patio"], ["viv-04", "eventos", "Acto escolar con familias"],
    ["viv-05", "aula", "Profesora ayudando a una niña"], ["viv-06", "arte", "Niño dibujando en la mesa"], ["viv-07", "juego", "Bloques de construcción"], ["viv-08", "eventos", "Niños celebrando juntos"],
    ["viv-09", "aula", "Lectura en grupo"], ["viv-10", "arte", "Pintura con pinceles"], ["viv-11", "juego", "Juego al aire libre"], ["viv-12", "eventos", "Presentación de canciones"],
    ["viv-13", "aula", "Actividad con material didáctico"], ["viv-14", "arte", "Modelado con plastilina"], ["viv-15", "juego", "Niños riendo en el parque"], ["viv-16", "eventos", "Foto grupal del aula"]
  ];
  var world = $("#world"), inner = $("#worldIn"), COLS = 4, ROWS = 4;
  var cw, ch, tw, th, raw = { x: 0, y: 0 };
  function sizes() { var s = innerWidth < 700 ? 180 : 280; cw = s; ch = Math.round(s * 1.25); tw = cw * COLS; th = ch * ROWS; inner.style.setProperty("--cw", cw + "px"); inner.style.setProperty("--ch", ch + "px"); }
  sizes();
  var COPY = innerWidth < 760 ? 2 : 3; inner.style.gridTemplateColumns = "repeat(" + COLS * COPY + "," + cw + "px)";
  var cells = [];
  for (var r = 0; r < ROWS * COPY; r++) for (var cc = 0; cc < COLS * COPY; cc++) {
    var i = (r % ROWS) * COLS + (cc % COLS), p = PHOTOS[i], el = document.createElement("button");
    el.className = "cell"; el.dataset.cat = p[1]; el.dataset.i = i; el.setAttribute("aria-label", p[2]); if (r >= ROWS || cc >= COLS) el.tabIndex = -1;
    var ph = document.createElement("div"); ph.className = "ph"; ph.dataset.src = "assets/img/" + p[0] + ".webp"; ph.dataset.alt = p[2]; el.appendChild(ph);
    el.style.gridColumn = cc + 1; el.style.gridRow = r + 1; inner.appendChild(el); cells.push(el);
  }
  PDP.photos(inner);
  function render() {
    var x = ((raw.x % tw) + tw) % tw - tw, y = ((raw.y % th) + th) % th - th;
    gsap.set(inner, { x: x, y: y });
  }
  raw.x = -tw * .1; raw.y = -th * .05; render();
  var proxy = document.createElement("div"), moved = 0, sx = 0, sy = 0;
  var dr = Draggable.create(proxy, { trigger: world, type: "x,y", inertia: !!window.InertiaPlugin, edgeResistance: 0, allowNativeTouchScrolling: false,
    onPress: function () { sx = this.pointerX; sy = this.pointerY; moved = 0; },
    onDrag: upd, onThrowUpdate: upd, onDragStart: function () { moved = 99; } })[0];
  var bx = 0, by = 0;
  function upd() { raw.x = this.x; raw.y = this.y; render(); }
  PDP.onCleanup(function () { dr.kill(); });
  // movimiento suave en reposo
  var idle = function () { if (!dr.isDragging && !dr.isThrowing && !PDP.reduce) { raw.x -= .15; render(); dr.x -= .15; } };
  gsap.ticker.add(idle); PDP.onCleanup(function () { gsap.ticker.remove(idle); });

  /* filtros con FLIP */
  var fbtn = $$(".filters button");
  fbtn.forEach(function (b) { PDP.on(b, "click", function () {
    fbtn.forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
    var f = b.dataset.f, state = window.Flip && !PDP.reduce ? Flip.getState(cells) : null;
    cells.forEach(function (cell) { cell.classList.toggle("is-off", f !== "all" && cell.dataset.cat !== f); });
    // reordena: las fotos de la categoría pasan primero dentro de cada copia
    var order = PHOTOS.map(function (p, i) { return i; }); if (f !== "all") order.sort(function (a, b2) { return (PHOTOS[b2][1] === f) - (PHOTOS[a][1] === f) || a - b2; });
    cells.forEach(function (cell, n) { var k = n % (COLS * COPY), rr = Math.floor(n / (COLS * COPY)); var idx = order[(rr % ROWS) * COLS + (k % COLS)]; var p = PHOTOS[idx];
      cell.dataset.cat = p[1]; cell.dataset.i = idx; cell.setAttribute("aria-label", p[2]); var ph = cell.firstChild; var im = PDP.paint(ph, "assets/img/" + p[0] + ".webp"); if (im) im.alt = p[2]; cell.classList.toggle("is-off", f !== "all" && p[1] !== f); });
    if (state) { gsap.fromTo(cells, { scale: .85, opacity: 0 }, { scale: 1, opacity: function (i, t) { return t.classList.contains("is-off") ? .18 : 1; }, duration: .6, stagger: { amount: .4, from: "random" }, ease: "back.out(1.5)" }); }
    PDP.vibrate(10);
  }); });

  /* lightbox con zoom desde la posición de la foto */
  var lb = $("#lb"), lph = $("#lbPh"), from = null;
  function openLb(cell) {
    var ph = cell.firstChild, src = ph.dataset.src, rc = ph.getBoundingClientRect(); from = rc;
    lb.hidden = false; lph.innerHTML = ""; lph.dataset.ready = ""; lph.dataset.src = src; lph.dataset.alt = ph.dataset.alt; lph.classList.remove("is-missing"); PDP.photos(lb);
    var W = Math.min(innerWidth * .92, 1100), H = innerHeight * .84, L = (innerWidth - W) / 2, T = (innerHeight - H) / 2 + 20;
    gsap.fromTo(lph, { left: rc.left, top: rc.top, width: rc.width, height: rc.height }, { left: L, top: T, width: W, height: H, duration: PDP.reduce ? 0 : .7, ease: "power4.out" });
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .4 }); if (PDP.lenis()) PDP.lenis().stop(); $("#lbX").focus();
  }
  function closeLb() {
    gsap.to(lph, { left: from.left, top: from.top, width: from.width, height: from.height, duration: PDP.reduce ? 0 : .5, ease: "power3.inOut" });
    gsap.to(lb, { opacity: 0, duration: .4, delay: .15, onComplete: function () { lb.hidden = true; if (PDP.lenis()) PDP.lenis().start(); } });
  }
  PDP.on(world, "pointerup", function (e) { var cell = e.target.closest ? e.target.closest(".cell") : null; if (!cell) { var el = document.elementFromPoint(e.clientX, e.clientY); cell = el && el.closest(".cell"); } if (cell && moved < 99 && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) openLb(cell); });
  PDP.on($("#lbX"), "click", closeLb); PDP.on(lb, "click", function (e) { if (e.target === lb) closeLb(); });
  PDP.on(document, "keydown", function (e) { if (e.key === "Escape" && !lb.hidden) closeLb(); });
  PDP.on(window, "resize", function () { sizes(); });

  /* ---- reels: reproducir solo al aparecer ---- */
  var vids = $$(".reel video");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { var v = en.target;
      if (en.isIntersecting) { var s = v.querySelector("source"); if (s && s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; v.load(); } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); });
  }, { threshold: .6, root: $(".reels__snap") });
  vids.forEach(function (v) { io.observe(v); }); PDP.onCleanup(function () { io.disconnect(); });
  $$(".heart").forEach(function (h) { PDP.on(h, "click", function () {
    var on = h.getAttribute("aria-pressed") === "true"; h.setAttribute("aria-pressed", !on); PDP.vibrate(20);
    if (!on) gsap.fromTo(h.firstElementChild, { scale: .4 }, { scale: 1, duration: .8, ease: "elastic.out(1.2,.4)" });
  }); });
});
