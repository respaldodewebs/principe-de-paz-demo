/* NIVEL INICIAL — interacción estrella: el selector de edad que transforma la página */
PDP.page("inicial", function (c) {
  var gsap = c.gsap, ST = c.ST, root = c.root;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  /* hero en mosaico: las piezas se separan con el scroll */
  if (!PDP.reduce) {
    var sc = { trigger: ".i-hero", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".tile--a", { x: "-18vw", y: -40, rotate: -8, ease: "none", scrollTrigger: sc });
    gsap.to(".tile--b", { y: 120, rotate: 3, ease: "none", scrollTrigger: sc });
    gsap.to(".tile--c", { x: "18vw", y: -70, rotate: 8, ease: "none", scrollTrigger: sc });
  }

  /* selector de edad */
  var DATA = {
    3: { lead: "A los 3 años descubren el mundo con los sentidos: juegan, cantan y aprenden a convivir.", imgs: ["ini-3a", "ini-3b"], learn: [
      ["Comunicación", "Canciones, cuentos y primeras palabras nuevas. [EDITAR]"], ["Matemática", "Contar, agrupar y reconocer formas jugando. [EDITAR]"], ["Psicomotricidad", "Correr, saltar y equilibrarse con seguridad. [EDITAR]"], ["Arte", "Dedos, colores y texturas para crear libremente. [EDITAR]"], ["Socioemocional", "Compartir, esperar turnos y decir lo que sienten. [EDITAR]"]] },
    4: { lead: "A los 4 años preguntan, crean y expresan lo que sienten con arte, lenguaje y movimiento.", imgs: ["ini-4a", "ini-4b"], learn: [
      ["Comunicación", "Describen, cuentan historias y reconocen letras. [EDITAR]"], ["Matemática", "Numeran, comparan tamaños y resuelven retos simples. [EDITAR]"], ["Psicomotricidad", "Coordinan movimientos y juegan en equipo. [EDITAR]"], ["Arte", "Pintan, modelan y recrean lo que imaginan. [EDITAR]"], ["Socioemocional", "Reconocen emociones y ayudan a sus compañeros. [EDITAR]"]] },
    5: { lead: "A los 5 años se preparan para dar el gran salto con seguridad, autonomía y ganas de aprender.", imgs: ["ini-5a", "ini-5b"], learn: [
      ["Comunicación", "Escriben su nombre, leen imágenes y exponen ideas. [EDITAR]"], ["Matemática", "Suman y restan con material concreto. [EDITAR]"], ["Psicomotricidad", "Dominan su cuerpo y siguen secuencias de movimiento. [EDITAR]"], ["Arte", "Combinan técnicas para contar sus propias historias. [EDITAR]"], ["Socioemocional", "Toman decisiones, cuidan su entorno y resuelven conflictos. [EDITAR]"]] }
  };
  var panel = $("#edad"), num = $("#bigNum"), lead = $("#ageLead"), learn = $("#learn"), tabs = $$(".age-tabs button"), photos = $$(".age-panel__photos .ph");
  var cur = null;
  function select(e, instant) {
    if (e === cur) return; var first = cur === null, dirUp = cur === null || +e > +cur; cur = e; var d = DATA[e];
    panel.dataset.edad = e;
    tabs.forEach(function (t) { t.setAttribute("aria-selected", t.dataset.e === String(e)); });
    var dur = instant || PDP.reduce ? 0 : .6;
    gsap.fromTo(num, { yPercent: dirUp ? 100 : -100 }, { yPercent: 0, duration: dur, ease: "power4.out" }); num.textContent = e;
    lead.textContent = d.lead;
    gsap.fromTo(lead, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: dur });
    photos.forEach(function (p, i) {
      gsap.fromTo(p, { scale: .6, opacity: 0, rotate: i ? 14 : -14 }, { scale: 1, opacity: 1, rotate: i ? 3 : -3, duration: dur * 1.4, ease: "back.out(1.4)", delay: i * .1 });
      PDP.paint(p, "assets/img/" + d.imgs[i] + ".webp");
    });
    learn.innerHTML = d.learn.map(function (l) { return "<li><b>" + l[0] + "</b><span>" + l[1].replace("[EDITAR]", '<span class="edit">[EDITAR]</span>') + "</span></li>"; }).join("");
    gsap.from("#learn li", { y: 30, opacity: 0, stagger: .06, duration: dur, ease: "power3.out" });
    PDP.vibrate(12);
  }
  tabs.forEach(function (t) { PDP.on(t, "click", function () { select(t.dataset.e); }); });
  var q = new URLSearchParams(location.search).get("edad");
  select(q && DATA[q] ? q : "3", true);

  /* un día en Príncipe de Paz: línea de tiempo fijada */
  var MOM = [
    ["8:00", "Llegada", "Saludos, abrazos y una sonrisa para empezar el día. [EDITAR]"],
    ["9:00", "Ronda", "Cantamos, conversamos y compartimos cómo nos sentimos. [EDITAR]"],
    ["10:00", "Aprendizaje", "Juegos de números, letras y descubrimientos en el aula. [EDITAR]"],
    ["11:30", "Recreo", "Aire libre, juego libre y amigos. [EDITAR]"],
    ["12:30", "Arte", "Pintamos, modelamos y creamos con las manos. [EDITAR]"],
    ["13:30", "Salida", "Nos despedimos hasta mañana con ganas de volver. [EDITAR]"]
  ];
  var bgs = $(".day__bgs"), dots = $(".day__dots");
  MOM.forEach(function (m, i) {
    var d = document.createElement("div"); d.className = "ph ph--cover"; d.dataset.src = "assets/img/ini-day-" + (i + 1) + ".webp"; d.dataset.alt = m[1]; bgs.appendChild(d);
    dots.appendChild(document.createElement("i"));
  });
  PDP.photos(bgs);
  var bgl = $$(".day__bgs .ph"), dl = $$(".day__dots i"), time = $("#dayTime"), title = $("#dayTitle"), text = $("#dayText"), now = -1;
  function moment(i) {
    if (i === now) return; var up = i > now; now = i;
    bgl.forEach(function (b, j) { gsap.to(b, { opacity: j === i ? 1 : 0, scale: j === i ? 1 : 1.06, duration: PDP.reduce ? 0 : .8 }); });
    dl.forEach(function (d, j) { d.classList.toggle("on", j === i); });
    gsap.fromTo(time, { yPercent: up ? 100 : -100 }, { yPercent: 0, duration: PDP.reduce ? 0 : .5, ease: "power3.out" });
    time.textContent = MOM[i][0]; title.textContent = MOM[i][1]; text.innerHTML = MOM[i][2].replace("[EDITAR]", '<span class="edit">[EDITAR]</span>');
    gsap.fromTo([title, text], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: PDP.reduce ? 0 : .6, stagger: .08 });
  }
  moment(0);
  if (PDP.reduce) { var skip = 0; } else {
    ST.create({ trigger: ".day", start: "top top", end: "+=" + (MOM.length * 70) + "%", pin: true, scrub: true, anticipatePin: 1,
      onUpdate: function (s) { moment(Math.min(MOM.length - 1, Math.floor(s.progress * MOM.length))); } });
  }

  /* revelado con el dedo */
  var box = $("#paint"), R = 0, tx = 0, ty = 0, full = false;
  function setM(x, y) { box.style.setProperty("--x", x + "px"); box.style.setProperty("--y", y + "px"); }
  function move(e) { var r = box.getBoundingClientRect(); setM(e.clientX - r.left, e.clientY - r.top); if (!full) gsap.to(box, { "--r": Math.max(110, box.offsetWidth * .16) + "px", duration: .4, overwrite: "auto" }); }
  PDP.on(box, "pointermove", move); PDP.on(box, "pointerdown", move);
  PDP.on(box, "pointerleave", function () { if (!full) gsap.to(box, { "--r": "0px", duration: .6 }); });
  PDP.on($("#paintBtn"), "click", function () { full = !full; gsap.to(box, { "--r": full ? box.offsetWidth * 1.2 + "px" : "0px", duration: 1.1, ease: "power3.out" }); $("#paintBtn").textContent = full ? "Volver a blanco y negro" : "Revelar todo el color"; setM(box.offsetWidth / 2, box.offsetHeight / 2); PDP.vibrate(20); });
  setM(box.offsetWidth / 2, box.offsetHeight / 2);

  /* galería en acordeón */
  var ps = $$(".acc__p");
  ps.forEach(function (p) { PDP.on(p, "click", function () { ps.forEach(function (o) { var on = o === p; o.classList.toggle("is-open", on); o.setAttribute("aria-expanded", on); }); }); });
  PDP.on($(".acc"), "mouseover", function (e) { var p = e.target.closest(".acc__p"); if (p && PDP.fine) p.click(); });
});
