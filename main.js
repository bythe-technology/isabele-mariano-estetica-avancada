/* Isabele Mariano Estética Avançada — demonstração.
   Sem dependências, sem rede, sem analytics. As funções puras são exportadas
   para teste em Node (tests/main.test.mjs). */
(function (root) {
  "use strict";

  function clampPct(value) {
    var n = Number(value);
    if (!isFinite(n)) return 50;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function sliderValueText(value) {
    var a = clampPct(value);
    return "Composição A " + a + "%, composição B " + (100 - a) + "%";
  }

  function initSlider(container) {
    if (!container) return null;
    var range = container.querySelector(".slider__range");
    var stage = container.querySelector(".slider__stage");
    if (!range) return null;

    function update() {
      var v = clampPct(range.value);
      container.style.setProperty("--p", String(v / 100));
      range.setAttribute("aria-valuetext", sliderValueText(v));
    }

    range.addEventListener("input", update);
    range.addEventListener("change", update);

    // Clique/toque em qualquer ponto do palco também move o controle.
    if (stage) {
      stage.addEventListener("pointerdown", function (e) {
        if (e.target === range || !stage.getBoundingClientRect) return;
        var rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        range.value = String(clampPct(((e.clientX - rect.left) / rect.width) * 100));
        update();
      });
    }

    update();
    return { update: update };
  }

  function initHeroFallback(media) {
    if (!media) return;
    var img = media.querySelector("img");
    if (!img) return;
    function fallback() { media.classList.add("is-fallback"); }
    img.addEventListener("error", fallback);
    if (img.complete && img.naturalWidth === 0) fallback();
  }

  function initContactScroll(links, target, win) {
    if (!target || !links) return;
    win = win || root;
    var reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        var heading = target.querySelector("h2");
        if (heading) heading.focus({ preventScroll: true });
        if (win.history && win.history.replaceState) win.history.replaceState(null, "", "#contato");
      });
    });
  }

  function initReveal(doc, win) {
    var items = doc.querySelectorAll(".about__grid, .area .wrap, .preview__grid, .faq__grid, .cta__inner, .topics");
    Array.prototype.forEach.call(items, function (el) { el.classList.add("reveal"); });
    if (!("IntersectionObserver" in win)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new win.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  function init(doc, win) {
    doc.documentElement.classList.add("js");
    initSlider(doc.querySelector("[data-slider]"));
    initHeroFallback(doc.querySelector("[data-hero]"));
    initContactScroll(doc.querySelectorAll("[data-scroll-contact]"), doc.getElementById("contato"), win);
    initReveal(doc, win);
  }

  var api = { clampPct: clampPct, sliderValueText: sliderValueText, initSlider: initSlider, initHeroFallback: initHeroFallback, initContactScroll: initContactScroll, init: init };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (typeof document !== "undefined") {
    init(document, window);
  }
})(typeof window !== "undefined" ? window : globalThis);
