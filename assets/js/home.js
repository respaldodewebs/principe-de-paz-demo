/* INICIO — interacción estrella: el video que vive dentro de las letras */
PDP.page("home", function (c) {
  var gsap = c.gsap, ST = c.ST, root = c.root, mm = gsap.matchMedia();
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  // video del hero: reproducir solo si es visible
  var vid = $(".hero__video"), mob = matchMedia("(max-width:1100px) and (orientation:portrait)");
  function heroSrc() {
    if (!vid) return; var want = mob.matches ? vid.dataset.mob : vid.dataset.desk;
    if (vid.dataset.cur === want) return; vid.dataset.cur = want;
    if (mob.matches) vid.poster = vid.dataset.mobPoster;
    vid.src = want; vid.load(); var pl = vid.play(); if (pl && pl.catch) pl.catch(function () {});
  }
  heroSrc(); mob.addEventListener("change", heroSrc); PDP.onCleanup(function () { mob.removeEventListener("change", heroSrc); });
  var small = PDP.isSmall();
  if (vid && "IntersectionObserver" in window) { // el video solo corre mientras el hero está en pantalla
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }); }, { threshold: 0 });
    io.observe($(".hero")); PDP.onCleanup(function () { io.disconnect(); });
  }

  /* 1) hero fijo: el video se encoge dentro de las letras y estas crecen hasta llenar la pantalla */
  if (!PDP.reduce) {
    var tl = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: small ? "+=130%" : "+=220%", pin: true, scrub: .6, anticipatePin: 1 } });
    tl.to(".hero__copy", { opacity: 0, y: -60, duration: .25, ease: "power2.in" }, 0)
      .to(".hero__shade", { opacity: 0, duration: .3 }, 0)
      .to(".hero__scroll", { opacity: 0, duration: .1 }, 0)
      .to(".hero__mask", { opacity: 1, duration: .3, ease: "none" }, .15)
      .fromTo(".hero__mask-t", { scale: 1 }, { scale: 1, duration: .15 }, .45)
      .to(".hero__mask-t", { scale: small ? 14 : 38, transformOrigin: "50% 58%", duration: .55, ease: "power3.in" }, .6)
      .to(".hero__mask", { opacity: 0, duration: .08 }, .97);
  }

  /* 2) manifiesto pintado palabra por palabra con el scroll */
  var m = $("#manifest"), words = PDP.words(m);
  words.forEach(function (w) { w.classList.add("mw"); });
  if (PDP.reduce) { words.forEach(function (w) { w.style.color = "var(--night)"; }); }
  else gsap.fromTo(words, { color: cssv("--gray-l") }, { color: cssv("--night"), stagger: .15, ease: "none", scrollTrigger: { trigger: m, start: "top 80%", end: "bottom 45%", scrub: true } });
  function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

  /* 3) tarjetas apiladas */
  $$(".card").forEach(function (card, i) {
    card.style.setProperty("--i", i);
    if (PDP.reduce) return;
    if (!small) gsap.fromTo(card.querySelector(".card__ph"), { yPercent: 12, rotate: i % 2 ? 3 : -3 }, { yPercent: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 20%", scrub: true } });
    if (i < 2) gsap.to(card, { scale: .94, ease: "none", scrollTrigger: { trigger: $$(".card")[i + 1], start: "top 70%", end: "top 20%", scrub: true } });
  });

  /* 4) edades: scroll horizontal fijado */
  var track = $(".ages__track");
  if (!PDP.reduce) {
    var hs = gsap.to(track, { xPercent: -66.666, ease: "none", scrollTrigger: { trigger: ".ages", start: "top top", end: function () { return "+=" + innerWidth * 2; }, pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } });
    $$(".age__n").forEach(function (n) { gsap.fromTo(n, { scale: .8 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ages", start: "top top", end: function () { return "+=" + innerWidth * 2; }, scrub: true } }); });
  } else { track.style.cssText = "display:grid;width:100%;height:auto"; $(".ages").style.height = "auto"; $(".ages").style.overflow = "visible"; $$(".age").forEach(function (a) { a.style.width = "100%"; a.style.height = "auto"; }); }

  /* 5) marquee: velocidad y dirección según el scroll */
  var row = $(".marquee__row"), x = 0, dir = 1, speed = 1.2, boost = 0;
  var half = function () { return row.scrollWidth / 2; };
  var onScreen = false;
  var tick = function () {
    if (!onScreen) return;
    boost *= .92; x -= (speed + Math.abs(boost)) * dir; var h = half();
    if (x <= -h) x += h; if (x > 0) x -= h; gsap.set(row, { x: x });
  };
  if (!PDP.reduce) {
    gsap.ticker.add(tick); PDP.onCleanup(function () { gsap.ticker.remove(tick); });
    ST.create({ trigger: ".marquee", start: "top bottom", end: "bottom top", onToggle: function (s) { onScreen = s.isActive; }, onUpdate: function (s) { boost = s.getVelocity() / 250; if (Math.abs(s.getVelocity()) > 30) dir = s.direction; } });
  }

  /* 6) teaser: foto que se aclara con el scroll */
  gsap.fromTo(".teaser__ph", small ? { opacity: .35, scale: 1.05 } : { filter: "blur(24px)", scale: 1.1 }, small ? { opacity: 1, scale: 1, ease: "none", scrollTrigger: { trigger: ".teaser", start: "top 80%", end: "center 30%", scrub: true } } : { filter: "blur(0px)", scale: 1, ease: "none", scrollTrigger: { trigger: ".teaser", start: "top 80%", end: "center 30%", scrub: true } });

  /* 7) costos con números que ruedan */
  $$(".cost__n").forEach(function (n) {
    var go = PDP.roll(n, n.dataset.v, 1.4);
    ST.create({ trigger: n, start: "top 88%", once: true, onEnter: go });
  });
});
