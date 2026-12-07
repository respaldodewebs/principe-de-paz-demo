/* PRIMARIA — interacción estrella: mantener presionado para descubrir */
PDP.page("primaria", function (c) {
  var gsap = c.gsap, root = c.root;
  var $ = function (s) { return root.querySelector(s); };
  var hero = $("#pHero"), ring = $("#pRing"), fg = $("#pRingFg"), open = $("#pOpen"), HOLD = 1.4, LEN = 339.3, opened = false, pos = { x: 0, y: 0 }, prog = { v: 0 }, tw = null;
  var key = $("#pKey");

  function place(e) { pos.x = e.clientX; pos.y = e.clientY; gsap.set(ring, { x: pos.x, y: pos.y, rotation: -90 }); }
  function show(x, y) {
    opened = true; PDP.vibrate([30, 40, 60]);
    var r = hero.getBoundingClientRect();
    open.style.visibility = "visible";
    gsap.fromTo(open, { clipPath: "circle(0% at " + (x - r.left) + "px " + (y - r.top) + "px)" }, { clipPath: "circle(150% at " + (x - r.left) + "px " + (y - r.top) + "px)", duration: PDP.reduce ? 0 : 1.2, ease: "power3.inOut" });
    gsap.from(".p-open__msg > *", { y: 40, opacity: 0, stagger: .12, duration: .9, delay: .6, ease: "power3.out" });
    gsap.to(ring, { opacity: 0, duration: .2 });
  }
  function start(e) {
    if (opened || e.target.closest("button, a")) return; place(e);
    gsap.to(ring, { opacity: 1, scale: 1, duration: .2 }); if (tw) tw.kill();
    tw = gsap.to(prog, { v: 1, duration: HOLD, ease: "none", onUpdate: function () { fg.style.strokeDashoffset = LEN * (1 - prog.v); }, onComplete: function () { show(pos.x, pos.y); } });
  }
  function end() { if (opened || !tw) return; tw.kill(); tw = gsap.to(prog, { v: 0, duration: .4, onUpdate: function () { fg.style.strokeDashoffset = LEN * (1 - prog.v); } }); gsap.to(ring, { opacity: 0, duration: .25 }); }
  PDP.on(hero, "pointerdown", start);
  PDP.on(window, "pointerup", end); PDP.on(window, "pointercancel", end);
  PDP.on(hero, "pointermove", function (e) { if (prog.v > 0 && !opened) place(e); });
  PDP.on(hero, "contextmenu", function (e) { e.preventDefault(); });
  PDP.on(key, "click", function () { var r = hero.getBoundingClientRect(); show(r.left + r.width / 2, r.top + r.height / 2); });
  PDP.on($("#pClose"), "click", function () { gsap.to(open, { clipPath: "circle(0% at 50% 50%)", duration: .8, ease: "power3.inOut", onComplete: function () { open.style.visibility = "hidden"; opened = false; prog.v = 0; fg.style.strokeDashoffset = LEN; } }); });

  /* linterna */
  var box = $("#spot"), lit = false;
  function setM(x, y) { box.style.setProperty("--x", x + "px"); box.style.setProperty("--y", y + "px"); }
  function mv(e) { var r = box.getBoundingClientRect(); setM(e.clientX - r.left, e.clientY - r.top); if (!lit) gsap.to(box, { "--r": Math.max(130, box.offsetWidth * .2) + "px", duration: .35, overwrite: "auto" }); }
  PDP.on(box, "pointermove", mv); PDP.on(box, "pointerdown", mv);
  PDP.on(box, "pointerleave", function () { if (!lit) gsap.to(box, { "--r": "0px", duration: .6 }); });
  PDP.on($("#spotBtn"), "click", function () { lit = !lit; setM(box.offsetWidth / 2, box.offsetHeight / 2); gsap.to(box, { "--r": lit ? box.offsetWidth * 1.2 + "px" : "0px", duration: 1.1, ease: "power3.out" }); $("#spotBtn").textContent = lit ? "Apagar la luz" : "Encender la luz"; });
  setM(box.offsetWidth / 2, box.offsetHeight / 2);

  /* formulario -> WhatsApp */
  PDP.on($("#notify"), "submit", function (e) {
    e.preventDefault(); var f = e.target, n = f.nombre.value.trim(), ed = f.edad.value;
    if (!n || !ed) { $("#nErr").textContent = "Escribe tu nombre y elige la edad del niño."; return; }
    $("#nErr").textContent = ""; PDP.vibrate(40);
    var msg = "Hola, soy " + n + ". Quiero que me avisen cuando abra el Nivel Primaria en Príncipe de Paz. Mi hijo/a tiene " + ed + ".";
    window.open(PDP.wa(msg), "_blank", "noopener");
  });
});
