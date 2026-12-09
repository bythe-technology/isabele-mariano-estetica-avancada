/* Isabele Mariano Estética Avançada — demonstração.
   Sem dependências, sem rede, sem analytics. As funções puras são exportadas
   para teste em Node (tests/site.test.mjs). */
(function (root) {
  "use strict";

  function clampPct(value) {
    var n = Number(value);
    if (!isFinite(n)) return 50;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function sliderValueText(value, labelA, labelB) {
    var a = clampPct(value);
    return (labelA || "Composição A") + " " + a + "%, " + (labelB || "composição B") + " " + (100 - a) + "%";
  }

  function initSlider(container) {
    if (!container) return null;
    var range = container.querySelector(".slider__range");
    var stage = container.querySelector(".slider__stage");
    if (!range) return null;
    var getAttr = container.getAttribute ? function (n) { return container.getAttribute(n); } : function () { return null; };
    var labelA = getAttr("data-label-a");
    var labelB = getAttr("data-label-b");

    function update() {
      var v = clampPct(range.value);
      container.style.setProperty("--p", String(v / 100));
      range.setAttribute("aria-valuetext", sliderValueText(v, labelA, labelB ? labelB.toLowerCase() : null));
    }

    range.addEventListener("input", update);
    range.addEventListener("change", update);

    // O click também cobre toques; o navegador cancela o gesto durante rolagem.
    if (stage) {
      stage.addEventListener("click", function (e) {
        if (e.target === range || !stage.getBoundingClientRect) return;
        var rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        range.value = String(clampPct(((e.clientX - rect.left) / rect.width) * 100));
        update();
      });
    }

    update();
    if (container.classList) container.classList.add("is-interactive");
    return { update: update };
  }

  function initHeroFallback(media) {
    if (!media) return;
    var img = media.querySelector("img");
    if (!img) return;
    // Composição tipográfica (.portrait) fica por baixo; a foto só aparece se carregar.
    function fallback() { media.classList.add("is-fallback"); }
    function loaded() { media.classList.add("is-loaded"); }
    img.addEventListener("error", fallback);
    img.addEventListener("load", function () { if (img.naturalWidth > 0) loaded(); else fallback(); });
    if (img.complete) { if (img.naturalWidth === 0) fallback(); else loaded(); }
  }

  function initContactScroll(links, target, win) {
    if (!target || !links) return;
    win = win || root;
    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        var heading = target.querySelector("h2");
        if (heading) heading.focus({ preventScroll: true });
        if (win.history && win.history.replaceState) win.history.replaceState(null, "", "#contato");
      });
    });
  }

  function initReveal(doc, win) {
    var items = doc.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in win) || (win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var io = new win.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  function initMap(doc) {
    var box = doc.querySelector("[data-map]");
    if (!box) return;
    var btn = box.querySelector("button");
    var src = box.getAttribute("data-src");
    if (!btn || !src) return;
    btn.addEventListener("click", function () {
      var frame = doc.createElement("iframe");
      frame.src = src;
      frame.title = "Mapa: Rua Ébano Pereira, 60, Centro, Curitiba";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer";
      box.replaceChild(frame, btn);
    });
  }

  function init(doc, win) {
    doc.documentElement.classList.add("js");
    initMap(doc);
    initSlider(doc.querySelector("[data-slider]"));
    Array.prototype.forEach.call(doc.querySelectorAll("[data-hero]"), initHeroFallback);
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
