/* NOSOTROS — interacción estrella: scrollytelling por capítulos */
PDP.page("nosotros", function (c) {
  var gsap = c.gsap, ST = c.ST, root = c.root;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  // hero: zoom lento
  if (!PDP.reduce) gsap.fromTo(".n-hero__ph", { scale: 1 }, { scale: 1.12, duration: 14, ease: "none" });

  // capítulos: crossfade de la foto fija
  var phs = $$(".chapters__ph"), idx = $(".chapters__idx b"), active = 0;
  function show(i) {
    if (i === active) return; active = i;
    phs.forEach(function (p, j) { gsap.to(p, { opacity: j === i ? 1 : 0, duration: PDP.reduce ? 0 : .9, ease: "power2.inOut" }); });
    if (idx) idx.textContent = i + 1;
  }
  $$(".chap").forEach(function (ch, i) {
    ST.create({ trigger: ch, start: "top 60%", end: "bottom 60%", onToggle: function (s) { if (s.isActive) show(i); } });
    if (!PDP.reduce) gsap.from(ch.children, { y: 40, opacity: 0, stagger: .1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ch, start: "top 75%", once: true } });
  });

  // misión y visión entran desde los lados
  if (!PDP.reduce) {
    gsap.from(".mv__box--l", { x: "-30vw", opacity: 0, ease: "power3.out", scrollTrigger: { trigger: ".mv", start: "top 85%", end: "top 35%", scrub: true } });
    gsap.from(".mv__box--r", { x: "30vw", opacity: 0, ease: "power3.out", scrollTrigger: { trigger: ".mv", start: "top 85%", end: "top 35%", scrub: true } });
  }

  // valores: tarjetas que giran
  $$(".flip").forEach(function (b) {
    PDP.on(b, "click", function () { var on = b.getAttribute("aria-pressed") === "true"; b.setAttribute("aria-pressed", !on); PDP.vibrate(15); });
  });

  // equipo: carrusel arrastrable con inercia
  var track = $(".team__track"), view = $(".team__view");
  function bounds() { return { min: Math.min(0, view.clientWidth - track.scrollWidth - 0), max: 0 }; }
  var drag = Draggable.create(track, { type: "x", inertia: !!window.InertiaPlugin, bounds: undefined, edgeResistance: .85,
    onPress: function () { },
    minX: 0, maxX: 0 })[0];
  function limits() { var b = bounds(); drag.applyBounds({ minX: b.min, maxX: b.max }); }
  limits(); PDP.on(window, "resize", limits);
  function step(d) { var w = $(".member").offsetWidth + 24; var x = Math.max(bounds().min, Math.min(0, gsap.getProperty(track, "x") + d * w)); gsap.to(track, { x: x, duration: .7, ease: "power3.out", onUpdate: function () { drag.update(); } }); }
  PDP.on($("[data-prev]"), "click", function () { step(1); });
  PDP.on($("[data-next]"), "click", function () { step(-1); });
  PDP.onCleanup(function () { drag.kill(); });
});
