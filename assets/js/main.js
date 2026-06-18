/* =========================================================================
   URGENCE DÉBOUCHAGE PLOMBERIE IDF — main.js (vanilla, sans dépendance)
   Personnalité : corporate urgence — reveals fermés, soulignements tracés,
   blocs qui s'emboîtent, compteurs sérieux, accents cramoisi.
   ========================================================================= */
(function () {
  "use strict";

  var REDUCE = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------- MENU MOBILE ------------------------------- */
  (function navMenu() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false); toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1000) setOpen(false);
    });
  })();

  /* --------------- HEADER SCROLLED + STICKY CALL BAR ------------------- */
  (function scrollChrome() {
    var header = document.querySelector(".site-header");
    var callbar = document.querySelector(".callbar");
    var lastY = 0, ticking = false;

    function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 8);
      if (callbar) callbar.classList.toggle("show", y > 480);
      lastY = y; ticking = false;
    }
    function onScroll() {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  })();

  /* ---------------------- SCROLL REVEAL (IO) -------------------------- */
  (function reveal() {
    var targets = document.querySelectorAll(
      ".reveal, .reveal-l, .reveal-r, .reveal-scale, [data-stagger], .section-head, .u-mark"
    );
    if (!targets.length) return;

    if (REDUCE || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }

    // pré-numérote les enfants des conteneurs staggered (effet emboîtement)
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty("--i", i);
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });

    targets.forEach(function (el) { io.observe(el); });
  })();

  /* -------------------------- PARALLAX HERO --------------------------- */
  (function parallax() {
    if (REDUCE) return;
    var img = document.querySelector(".hero__media img");
    if (!img) return;
    var hero = document.querySelector(".hero");
    var ticking = false;

    function apply() {
      var rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) { ticking = false; return; }
      var shift = rect.top * -0.14;
      img.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0) scale(1.06)";
      ticking = false;
    }
    function onScroll() {
      if (!ticking) { window.requestAnimationFrame(apply); ticking = true; }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
  })();

  /* ------------------------- COUNTERS (stats) ------------------------- */
  (function counters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    function fmt(value, decimals) {
      return decimals > 0
        ? value.toFixed(decimals).replace(".", ",")
        : Math.round(value).toLocaleString("fr-FR");
    }
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = (el.getAttribute("data-decimals") | 0);
      if (REDUCE) { el.textContent = fmt(target, decimals); return; }
      var dur = 1500, start = null;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic — sérieux, sans rebond
        el.textContent = fmt(target * eased, decimals);
        if (p < 1) window.requestAnimationFrame(tick);
        else el.textContent = fmt(target, decimals);
      }
      window.requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      nums.forEach(run); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ----------- MICRO-INTERACTION : tilt léger sur les cartes ---------- */
  (function tilt() {
    if (REDUCE || window.matchMedia("(hover: none)").matches) return;
    var cards = document.querySelectorAll("[data-tilt]");
    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(700px) rotateX(" + (py * -4).toFixed(2) + "deg) rotateY(" +
          (px * 5).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  })();

  /* ---- FAQ : un seul ouvert à la fois dans un même groupe (option) ---- */
  (function faqExclusive() {
    document.querySelectorAll("[data-faq]").forEach(function (group) {
      var items = group.querySelectorAll("details");
      items.forEach(function (d) {
        d.addEventListener("toggle", function () {
          if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
        });
      });
    });
  })();

  /* --------------- ANNÉE DYNAMIQUE (si placeholder présent) ----------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

})();
