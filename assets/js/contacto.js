/* CONTACTO — interacción estrella: formulario en forma de chat */
PDP.page("contacto", function (c) {
  var gsap = c.gsap, root = c.root;
  var $ = function (s) { return root.querySelector(s); };
  var chars = PDP.chars($("#cTitle"));
  if (!PDP.reduce) gsap.from(chars, { yPercent: 110, stagger: .05, duration: 1, ease: "power4.out", delay: c.delay });

  var log = $("#log"), quick = $("#quick"), form = $("#inForm"), inp = $("#inTxt"), ans = {}, step = 0, busy = false, alive = true;
  PDP.onCleanup(function () { alive = false; });
  var STEPS = [
    { key: "nombre", q: "¡Hola! ¿Cómo te llamas?", opts: null },
    { key: "edad", q: function () { return "Mucho gusto, " + ans.nombre + ". ¿Cuántos años tiene tu peque?"; }, opts: ["3 años", "4 años", "5 años", "Menos de 3", "Más de 5"] },
    { key: "tema", q: "¿Qué te gustaría saber?", opts: ["Matrícula y vacantes", "Costos y pronto pago", "Visitar el colegio", "Primaria"] }
  ];
  function bubble(txt, me) { var b = document.createElement("div"); b.className = "msg " + (me ? "msg--me" : "msg--bot"); b.textContent = txt; log.appendChild(b); gsap.from(b, { y: 16, opacity: 0, scale: .96, duration: .4, ease: "power3.out" }); log.scrollTop = log.scrollHeight; return b; }
  function bot(txt, then) {
    busy = true; form.hidden = true; quick.innerHTML = "";
    var t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>"; t.setAttribute("aria-label", "Escribiendo"); log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(function () { if (!alive) return; t.remove(); bubble(typeof txt === "function" ? txt() : txt); busy = false; then && then(); }, PDP.reduce ? 0 : 900);
  }
  function ask() {
    var s = STEPS[step];
    bot(s.q, function () {
      if (s.opts) { quick.innerHTML = ""; s.opts.forEach(function (o) { var b = document.createElement("button"); b.type = "button"; b.textContent = o; b.addEventListener("click", function () { answer(o); }); quick.appendChild(b); gsap.from(b, { y: 12, opacity: 0, duration: .3, delay: .05 * quick.children.length }); }); }
      form.hidden = false; if (PDP.fine) inp.focus({ preventScroll: true });
    });
  }
  function answer(v) {
    if (busy || !v.trim()) return; var s = STEPS[step]; ans[s.key] = v.trim(); bubble(v.trim(), true); inp.value = ""; quick.innerHTML = ""; step++; PDP.vibrate(10);
    if (step < STEPS.length) ask(); else finish();
  }
  function finish() {
    var msg = "Hola, quiero información sobre la matrícula en Príncipe de Paz.\nMe llamo " + ans.nombre + ".\nMi peque tiene: " + ans.edad + ".\nQuiero saber: " + ans.tema + ".";
    bot("¡Gracias, " + ans.nombre + "! Ya armé tu mensaje. Envíalo por WhatsApp y te respondemos.", function () {
      form.hidden = true; var a = document.createElement("a"); a.className = "btn btn--dark chat__wa"; a.target = "_blank"; a.rel = "noopener"; a.href = PDP.wa(msg); a.textContent = "Enviar por WhatsApp"; a.addEventListener("click", function () { PDP.vibrate([30, 30, 60]); });
      quick.appendChild(a); gsap.from(a, { scale: .8, opacity: 0, duration: .6, ease: "back.out(2)" }); PDP.vibrate([30, 40, 60]);
      var r = document.createElement("button"); r.type = "button"; r.className = "btn btn--ghost"; r.textContent = "Empezar de nuevo"; r.addEventListener("click", function () { log.innerHTML = ""; quick.innerHTML = ""; ans = {}; step = 0; ask(); }); quick.appendChild(r);
    });
  }
  PDP.on(form, "submit", function (e) { e.preventDefault(); answer(inp.value); });
  setTimeout(function () { if (alive) ask(); }, PDP.delay() * 1000 + 300);
});
