// Testes locais sem dependências: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(path.join(root, f), "utf8");
const html = read("index.html");
const css = read("styles.css");
const vercel = JSON.parse(read("vercel.json"));
const main = createRequire(import.meta.url)(path.join(root, "main.js"));

// ---------- JS ----------
test("clampPct limita e arredonda", () => {
  assert.equal(main.clampPct(-5), 0);
  assert.equal(main.clampPct(130), 100);
  assert.equal(main.clampPct("42.6"), 43);
  assert.equal(main.clampPct("abc"), 50);
  assert.equal(main.clampPct(undefined), 50);
});

test("sliderValueText é descritivo e soma 100%", () => {
  assert.equal(main.sliderValueText(30), "Composição A 30%, composição B 70%");
  assert.equal(main.sliderValueText(500), "Composição A 100%, composição B 0%");
});

function fakeEl(extra = {}) {
  const listeners = {};
  const props = {};
  const attrs = {};
  return Object.assign({
    listeners, props, attrs,
    addEventListener: (t, fn) => { (listeners[t] ||= []).push(fn); },
    setAttribute: (k, v) => { attrs[k] = v; },
    style: { setProperty: (k, v) => { props[k] = v; } },
  }, extra);
}

test("initSlider atualiza --p e aria-valuetext no input e no clique do palco", () => {
  const range = fakeEl({ value: "50" });
  const stage = fakeEl({ getBoundingClientRect: () => ({ left: 100, width: 400 }) });
  const container = fakeEl({ querySelector: (s) => (s === ".slider__range" ? range : s === ".slider__stage" ? stage : null) });
  main.initSlider(container);
  assert.equal(container.props["--p"], "0.5");
  assert.equal(range.attrs["aria-valuetext"], "Composição A 50%, composição B 50%");

  range.value = "20";
  range.listeners.input[0]();
  assert.equal(container.props["--p"], "0.2");
  assert.match(range.attrs["aria-valuetext"], /A 20%.*B 80%/);

  stage.listeners.pointerdown[0]({ target: stage, clientX: 400 }); // (400-100)/400 = 75%
  assert.equal(range.value, "75");
  assert.equal(container.props["--p"], "0.75");
});

test("initSlider tolera ausência de elementos", () => {
  assert.equal(main.initSlider(null), null);
  assert.equal(main.initSlider(fakeEl({ querySelector: () => null })), null);
});

test("initHeroFallback marca fallback quando a imagem falha ou não carregou", () => {
  const img = fakeEl({ complete: true, naturalWidth: 0 });
  const classes = new Set();
  const media = fakeEl({ querySelector: () => img, classList: { add: (c) => classes.add(c) } });
  main.initHeroFallback(media);
  assert.ok(classes.has("is-fallback"));

  const img2 = fakeEl({ complete: false, naturalWidth: 0 });
  const classes2 = new Set();
  const media2 = fakeEl({ querySelector: () => img2, classList: { add: (c) => classes2.add(c) } });
  main.initHeroFallback(media2);
  assert.equal(classes2.size, 0);
  img2.listeners.error[0]();
  assert.ok(classes2.has("is-fallback"));
});

test("initContactScroll rola, foca o título e atualiza o hash", () => {
  const calls = {};
  const heading = fakeEl({ focus: (o) => { calls.focus = o; } });
  const target = fakeEl({ querySelector: () => heading, scrollIntoView: (o) => { calls.scroll = o; } });
  const link = fakeEl();
  const win = { matchMedia: () => ({ matches: true }), history: { replaceState: (a, b, h) => { calls.hash = h; } } };
  main.initContactScroll([link], target, win);
  let prevented = false;
  link.listeners.click[0]({ preventDefault: () => { prevented = true; } });
  assert.ok(prevented);
  assert.equal(calls.scroll.behavior, "auto"); // respeita prefers-reduced-motion
  assert.deepEqual(calls.focus, { preventScroll: true });
  assert.equal(calls.hash, "#contato");
});

// ---------- HTML: estrutura, links, rótulos ----------
test("arquivos exigidos existem", () => {
  for (const f of ["index.html", "styles.css", "main.js", "vercel.json", "robots.txt", "README.md",
    "assets/icons.svg", "assets/monogram.svg", "assets/slide-a.svg", "assets/slide-b.svg", "assets/hero-fallback.svg", "assets/grain.svg"]) {
    assert.ok(existsSync(path.join(root, f)), `faltando: ${f}`);
  }
});

test("head: title, description, noindex,follow, sem canonical/sitemap/analytics", () => {
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<title>[^<]*Curitiba[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*Curitiba[^"]*">/);
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.doesNotMatch(html, /rel="canonical"/i);
  assert.doesNotMatch(html, /sitemap/i);
  assert.doesNotMatch(html, /gtag|googletagmanager|analytics|fbq|pixel/i);
  assert.doesNotMatch(html, /<form|<input(?![^>]*type="range")/i);
});

test("H1 único com Curitiba; hierarquia h1>h2", () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>[^<]*Curitiba/);
  assert.doesNotMatch(html, /<h3/);
});

test("âncoras internas apontam para ids existentes e ids são únicos", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "ids duplicados");
  const hrefs = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  for (const h of hrefs) assert.ok(ids.includes(h), `âncora sem destino: #${h}`);
  for (const id of ["contato", "sobre", "atendimento", "previa", "faq", "conteudo", "topo"]) assert.ok(ids.includes(id), id);
});

test("referências locais (href/src/use) existem no disco", () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  for (const r of refs) {
    if (r === "assets/hero.webp") continue; // será adicionado pelo operador; há fallback
    assert.ok(existsSync(path.join(root, r)), `arquivo ausente: ${r}`);
  }
  for (const m of html.matchAll(/assets\/icons\.svg#([\w-]+)/g)) {
    assert.ok(read("assets/icons.svg").includes(`id="${m[1]}"`), `símbolo ausente: ${m[1]}`);
  }
  for (const m of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(existsSync(path.join(root, m[1])), `css url ausente: ${m[1]}`);
});

test("links externos: Instagram profissional e BYTHE, com rel seguro", () => {
  const anchors = [...html.matchAll(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>/g)];
  const urls = anchors.map((a) => a[1]).sort();
  assert.deepEqual(urls, ["https://bythe.tech", "https://www.instagram.com/draisabelemariano/"]);
  for (const a of anchors) {
    assert.match(a[0], /target="_blank"/);
    assert.match(a[0], /rel="noopener noreferrer"/);
  }
});

test("CTA 'Consultar avaliação' leva ao #contato e contato avisa que agenda não está ativa", () => {
  const ctas = [...html.matchAll(/<a[^>]*href="#contato"[^>]*>\s*Consultar avaliação/g)];
  assert.ok(ctas.length >= 2);
  assert.match(html, /agenda pelo site ainda não está ativa/i);
});

test("slider: range rotulado, valores, rótulo de prévia e SVGs decorativos", () => {
  assert.match(html, /<input class="slider__range" type="range" min="0" max="100"[^>]*aria-label="[^"]+"[^>]*aria-valuetext="[^"]+"/);
  assert.match(html, /Prévia do recurso • imagens ilustrativas, sem resultado clínico/);
  const sliderImgs = [...html.matchAll(/<img class="slider__img[^>]*>/g)].map((m) => m[0]);
  assert.equal(sliderImgs.length, 2);
  for (const i of sliderImgs) assert.match(i, /alt=""/);
  assert.doesNotMatch(html, /antes e depois|antes\/depois/i);
});

test("toda imagem tem alt e dimensões", () => {
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(m[0], /\salt="/);
    assert.match(m[0], /\swidth="\d+"/);
    assert.match(m[0], /\sheight="\d+"/);
  }
});

test("landmarks, nav rotulado, skip link e SVGs decorativos ocultos", () => {
  assert.match(html, /<main id="conteudo">/);
  assert.match(html, /<header[\s>]/);
  assert.match(html, /<footer[\s>]/);
  assert.match(html, /<nav class="nav" aria-label="Principal">/);
  assert.match(html, /class="skip" href="#conteudo"/);
  for (const m of html.matchAll(/<svg\b[^>]*>/g)) assert.match(m[0], /aria-hidden="true"/);
  for (const m of html.matchAll(/<section\b[^>]*>/g)) assert.match(m[0], /aria-labelledby="[^"]+"/);
});

test("demonstração: aviso fixo, marcas no hero e rodapé", () => {
  assert.match(html, /class="notice" role="note"/);
  assert.match(css, /\.top\s*\{[^}]*position:\s*sticky/);
  assert.match(html, /demo-tag--hero">Demonstração/);
  assert.match(html, /demo-tag--footer">Demonstração/);
});

test("conteúdo: temas, CRF pendente, Vale do Ribeira, sem dados proibidos", () => {
  for (const t of ["Lábios", "Rinomodelação", "Botox", "Pele acneica", "Hidratação"]) assert.ok(html.includes(t), t);
  assert.match(html, /CRF 36998/);
  assert.match(html, /validação pendente/);
  assert.match(html, /Vale do Ribeira/);
  assert.match(html, /Centro, Curitiba/);
  assert.doesNotMatch(html, /\(\d{2}\)\s?\d{4,5}-?\d{4}|\d{5}-\d{3}|@[\w.-]+\.\w{2,}\b/); // telefone, CEP, e-mail
  assert.doesNotMatch(html, /depoimento|testemunho|resultado garantido|garantimos|milagr/i);
  assert.doesNotMatch(html, /\b(PR|SP)\b.*CRF|CRF[-/ ]?(PR|SP)/); // UF do CRF não inferida
});

// ---------- Cabeçalhos, robots, CSP ----------
test("vercel.json: X-Robots-Tag noindex e headers básicos", () => {
  const h = Object.fromEntries(vercel.headers[0].headers.map((x) => [x.key, x.value]));
  assert.equal(h["X-Robots-Tag"], "noindex");
  for (const k of ["X-Content-Type-Options", "Referrer-Policy", "X-Frame-Options", "Permissions-Policy", "Content-Security-Policy"]) assert.ok(h[k], k);
});

test("CSP é compatível com a página: sem inline, sem origens externas necessárias", () => {
  const csp = vercel.headers[0].headers.find((x) => x.key === "Content-Security-Policy").value;
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/); // sem script inline
  assert.doesNotMatch(html, /<style|\sstyle="/);             // sem CSS inline (style-src 'self')
  assert.doesNotMatch(html, /\son\w+="/);                    // sem handlers inline
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\/(?!www\.instagram\.com|bythe\.tech)/);
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /style-src 'self'/);
  assert.match(csp, /img-src 'self'/);
  assert.doesNotMatch(main.toString() + read("main.js"), /fetch\(|XMLHttpRequest|localStorage|document\.cookie|sendBeacon/);
});

test("robots.txt não bloqueia rastreamento e não declara sitemap", () => {
  const r = read("robots.txt");
  assert.doesNotMatch(r, /^\s*Disallow:\s*\S/m);
  assert.doesNotMatch(r, /^\s*Sitemap:/im);
});
