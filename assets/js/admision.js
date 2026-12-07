/* ADMISIÓN — interacción estrella: la calculadora de cotización */
PDP.page("admision", function (c) {
  var gsap = c.gsap, ST = c.ST, root = c.root, CFG = PDP.cfg;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  /* hero: letra por letra */
  var chars = PDP.chars($("#aTitle"));
  if (!PDP.reduce) gsap.from(chars, { yPercent: 120, rotate: 8, opacity: 0, stagger: .04, duration: .9, ease: "back.out(1.5)", delay: c.delay });

  /* tabla: números que ruedan y sello que cae y rebota */
  $$(".trow .price").forEach(function (n) { var go = PDP.roll(n, n.dataset.v, 1.4); c.ST.create({ trigger: n, start: "top 90%", once: true, onEnter: go }); });
  var seal = $(".seal");
  c.ST.create({ trigger: ".trow--seal", start: "top 80%", once: true, onEnter: function () {
    gsap.fromTo(seal, { y: -400, opacity: 1, scale: 2.2, rotate: -40 }, { y: 0, scale: 1, rotate: -14, duration: 1.2, ease: "bounce.out", onComplete: function () { PDP.vibrate(25); } });
  } });
  if (PDP.reduce) seal.style.opacity = 1;

  /* calculadora */
  var age = "3", kids = 1, pp = false, MES = CFG.MENSUALIDAD || 120, PRO = CFG.PRONTO_PAGO || 100, MAT = CFG.MATRICULA || 100, N = CFG.MENSUALIDADES_ANIO || 10;
  var oM = $("#oMonth"), oS = $("#oSave"), oY = $("#oYear"), oMat = $("#oMat"), last = {};
  function put(el, val) { var t = "S/ " + val; if (last[el.id] === t) return; last[el.id] = t; PDP.roll(el, t, .8)(); }
  function calc() {
    var unit = pp ? PRO : MES, month = unit * kids, save = pp ? (MES - PRO) * kids : 0, year = save * N;
    put(oM, month); put(oS, save); put(oY, year); put(oMat, MAT * kids);
    $("#kidsDummy"); $("#oSib").hidden = kids < 2;
    var msg = "Hola, quiero información sobre la matrícula en Príncipe de Paz.\nMi cotización:\n- Edad del niño: " + age + " años\n- Número de hijos: " + kids + "\n- Pronto pago: " + (pp ? "Sí" : "No") + "\n- Pago mensual: S/ " + month + "\n- Ahorro al mes: S/ " + save + "\n- Ahorro en el año (" + N + " mensualidades): S/ " + year + "\n- Matrícula: S/ " + (MAT * kids) + (kids > 1 ? "\n- Consulto el descuento especial para hermanitos" : "");
    $("#oWa").href = PDP.wa(msg);
  }
  $$("#cAge button").forEach(function (b) { PDP.on(b, "click", function () { age = b.dataset.v; $$("#cAge button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); calc(); PDP.vibrate(10); }); });
  PDP.on($("#cKids"), "input", function (e) { kids = +e.target.value; $("#cKidsV").textContent = kids; calc(); });
  PDP.on($("#cPP"), "click", function (e) { pp = !pp; e.currentTarget.setAttribute("aria-checked", pp); calc(); PDP.vibrate(15); });
  PDP.on($("#oWa"), "click", function () { PDP.vibrate([30, 30, 60]); });
  calc();

  /* checklist */
  var boxes = $$("#steps input"), bar = $("#cBar"), done = $("#cDone");
  function upd() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    gsap.to(bar, { scaleX: n / boxes.length, duration: .6, ease: "power3.out" });
    bar.parentNode.setAttribute("aria-valuenow", n);
    var all = n === boxes.length; if (all && done.hidden) { done.hidden = false; gsap.from(done, { scale: .6, opacity: 0, duration: .7, ease: "back.out(2)" }); PDP.vibrate([30, 30, 60]); } if (!all) done.hidden = true;
  }
  boxes.forEach(function (b) { PDP.on(b, "change", upd); });

  /* preguntas frecuentes */
  $$(".acd__i").forEach(function (it) {
    var b = it.querySelector("button"), a = it.querySelector(".acd__a");
    PDP.on(b, "click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      $$(".acd__i").forEach(function (o) { var ob = o.querySelector("button"); if (o !== it && ob.getAttribute("aria-expanded") === "true") { ob.setAttribute("aria-expanded", false); gsap.to(o.querySelector(".acd__a"), { height: 0, duration: .5, ease: "power3.inOut" }); } });
      b.setAttribute("aria-expanded", !open);
      gsap.to(a, { height: open ? 0 : "auto", duration: PDP.reduce ? 0 : .5, ease: "power3.inOut", onComplete: function () { ST.refresh(); } });
    });
  });
});
