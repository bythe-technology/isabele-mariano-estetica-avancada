// Testes locais sem dependências: node --test tests/*.mjs   (V2)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(path.join(root, f), "utf8");
const exists = (f) => existsSync(path.join(root, f));
const privatePortraits = [
  "assets/hero-isabele-recorte-640.webp", "assets/hero-isabele-recorte-480.webp", "assets/hero-isabele-recorte.png",
  "assets/sobre-isabele.webp", "assets/sobre-isabele-640.webp", "assets/sobre-isabele.jpg",
];
const html = read("index.html");
const css = read("styles.css");
const vercel = JSON.parse(read("vercel.json"));
const main = createRequire(import.meta.url)(path.join(root, "main.js"));

// HTML sem comentários (instruções em comentário não contam como conteúdo/marcação).
const markup = html.replace(/<!--[\s\S]*?-->/g, "");
// HTML sem a seção oculta do comparador.
const visible = markup.replace(/<section[^>]*id="comparador"[\s\S]*?<\/section>/, "");

// ---------- JS (main.js) ----------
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
  assert.equal(main.sliderValueText(25, "Antes", "depois"), "Antes 25%, depois 75%");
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

  stage.listeners.click[0]({ target: stage, clientX: 400 }); // (400-100)/400 = 75%
  assert.equal(range.value, "75");
  assert.equal(container.props["--p"], "0.75");

  // clique sobre o próprio range não é tratado pelo palco (o input nativo cuida)
  stage.listeners.click[0]({ target: range, clientX: 100 });
  assert.equal(range.value, "75");
});

test("initSlider usa data-label-a/b nos rótulos do aria-valuetext", () => {
  const range = fakeEl({ value: "30" });
  const container = fakeEl({
    querySelector: (s) => (s === ".slider__range" ? range : null),
    getAttribute: (n) => ({ "data-label-a": "Antes", "data-label-b": "Depois" }[n] ?? null),
  });
  main.initSlider(container);
  assert.equal(range.attrs["aria-valuetext"], "Antes 30%, depois 70%");
});

test("initSlider sem bloco (null, sem range) não quebra e retorna null", () => {
  assert.equal(main.initSlider(null), null);
  assert.equal(main.initSlider(undefined), null);
  assert.equal(main.initSlider(fakeEl({ querySelector: () => null })), null);
});

test("initSlider sem palco ainda funciona com o range", () => {
  const range = fakeEl({ value: "10" });
  const container = fakeEl({ querySelector: (s) => (s === ".slider__range" ? range : null) });
  assert.doesNotThrow(() => main.initSlider(container));
  assert.equal(container.props["--p"], "0.1");
});

function heroFixture(imgProps) {
  const img = fakeEl(imgProps);
  const classes = new Set();
  const media = fakeEl({ querySelector: () => img, classList: { add: (c) => classes.add(c) } });
  return { img, classes, media };
}

test("initHeroFallback: imagem já completa e com largura -> is-loaded", () => {
  const { classes, media } = heroFixture({ complete: true, naturalWidth: 1200 });
  main.initHeroFallback(media);
  assert.deepEqual([...classes], ["is-loaded"]);
});

test("initHeroFallback: imagem completa sem largura (404) -> is-fallback", () => {
  const { classes, media } = heroFixture({ complete: true, naturalWidth: 0 });
  main.initHeroFallback(media);
  assert.deepEqual([...classes], ["is-fallback"]);
});

test("initHeroFallback: pendente; load com largura -> is-loaded; load vazio e error -> is-fallback", () => {
  const a = heroFixture({ complete: false, naturalWidth: 0 });
  main.initHeroFallback(a.media);
  assert.equal(a.classes.size, 0, "nada antes do evento");
  a.img.naturalWidth = 800;
  a.img.listeners.load[0]();
  assert.deepEqual([...a.classes], ["is-loaded"]);

  const b = heroFixture({ complete: false, naturalWidth: 0 });
  main.initHeroFallback(b.media);
  b.img.listeners.load[0](); // carregou mas sem dimensões (imagem inválida)
  assert.deepEqual([...b.classes], ["is-fallback"]);

  const c = heroFixture({ complete: false, naturalWidth: 0 });
  main.initHeroFallback(c.media);
  c.img.listeners.error[0]();
  assert.deepEqual([...c.classes], ["is-fallback"]);
});

test("initHeroFallback tolera moldura nula ou sem img", () => {
  assert.doesNotThrow(() => main.initHeroFallback(null));
  assert.doesNotThrow(() => main.initHeroFallback(fakeEl({ querySelector: () => null })));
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

test("initContactScroll usa rolagem suave sem prefers-reduced-motion e ignora alvo ausente", () => {
  const calls = {};
  const target = fakeEl({ querySelector: () => null, scrollIntoView: (o) => { calls.scroll = o; } });
  const link = fakeEl();
  main.initContactScroll([link], target, { matchMedia: () => ({ matches: false }) });
  link.listeners.click[0]({ preventDefault() {} });
  assert.equal(calls.scroll.behavior, "smooth");
  assert.doesNotThrow(() => main.initContactScroll([link], null, {}));
});

test("init não quebra quando a página não tem slider, molduras nem alvo (comparador removido)", () => {
  const classes = new Set();
  const doc = {
    documentElement: { classList: { add: (c) => classes.add(c) } },
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
  };
  assert.doesNotThrow(() => main.init(doc, {}));
  assert.ok(classes.has("js"));
});

test("main.js sem rede, armazenamento ou cookies", () => {
  assert.doesNotMatch(read("main.js"), /fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|sendBeacon|WebSocket/);
});

// ---------- HTML: arquivos e referências ----------
test("arquivos exigidos existem; V1 removido", () => {
  for (const f of ["index.html", "styles.css", "main.js", "vercel.json", "robots.txt", "README.md",
    "assets/icons.svg", "assets/monogram.svg", "assets/grain.svg"]) {
    assert.ok(exists(f), `faltando: ${f}`);
  }
  for (const f of ["assets/slide-a.svg", "assets/slide-b.svg", "assets/hero-fallback.svg", "assets/hero.webp"]) {
    assert.ok(!exists(f), `resíduo da V1: ${f}`);
  }
  assert.doesNotMatch(html + css + read("main.js"), /slide-a|slide-b|hero-fallback|assets\/hero\.webp|id="previa"/);
});

test("ids únicos, âncoras com destino e seções V3 presentes", () => {
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "ids duplicados");
  const hrefs = [...markup.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  for (const h of hrefs) assert.ok(ids.includes(h), `âncora sem destino: #${h}`);
  for (const id of ["topo", "temas", "sobre", "avaliacao", "atendimento", "faq", "contato", "conteudo", "hero-title"]) {
    assert.ok(ids.includes(id), `id ausente: ${id}`);
  }
});

test("referências locais existem; pacote privado de retratos é opcional e completo", () => {
  const inactiveComparison = /^assets\/comparador\//;
  const refs = [...markup.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  for (const r of refs) {
    if (privatePortraits.includes(r) || inactiveComparison.test(r)) continue;
    assert.ok(exists(r), `arquivo ausente: ${r}`);
  }
  for (const m of markup.matchAll(/<use href="#([\w-]+)"/g)) {
    assert.ok(markup.includes(`<symbol id="${m[1]}"`), `símbolo inline ausente: ${m[1]}`);
  }
  for (const [, url] of css.matchAll(/url\("([^"]+)"\)/g)) {
    assert.ok(url.startsWith("#") ? markup.includes(`id="${url.slice(1)}"`) : exists(url), `css url ausente: ${url}`);
  }
  if (privatePortraits.some(exists)) {
    assert.deepEqual(privatePortraits.filter((file) => !exists(file)), [], "pacote privado incompleto");
  }
});

test("slots de retrato (hero e sobre): picture com webp+fallback, width/height e data-hero", () => {
  for (const [name, extension, w, h] of [["hero-isabele-recorte", "png", 640, 662], ["sobre-isabele", "jpg", 960, 993]]) {
    const pic = markup.match(new RegExp(`<picture>(?:(?!</picture>)[\\s\\S])*?${name}(?:(?!</picture>)[\\s\\S])*</picture>`));
    assert.ok(pic, `picture de ${name} ausente`);
    assert.match(pic[0], new RegExp(`<source type="image/webp" srcset="[^"]*${name}[^"]*\\.webp`));
    const img = pic[0].match(/<img\b[^>]*>/)[0];
    assert.match(img, new RegExp(`src="assets/${name}\\.${extension}"`));
    assert.match(img, new RegExp(`width="${w}"`));
    assert.match(img, new RegExp(`height="${h}"`));
    assert.match(img, /\salt="[^"]{10,}"/);
  }
  assert.equal((markup.match(/<figure[^>]*data-hero/g) || []).length, 2);
  // composição tipográfica por baixo, decorativa
  assert.equal((markup.match(/<span class="portrait" aria-hidden="true">/g) || []).length, 2);
  // hero com prioridade; sobre lazy
  assert.match(markup.match(/<img[^>]*hero-isabele-recorte\.png[^>]*>/)[0], /fetchpriority="high"/);
  assert.match(markup.match(/<img[^>]*sobre-isabele\.jpg[^>]*>/)[0], /loading="lazy"/);
});

// ---------- HTML: head, SEO, privacidade ----------
test("head: lang, title e description próprios, noindex,follow", () => {
  assert.match(html, /<html lang="pt-BR">/);
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]*)">/)[1];
  assert.match(title, /Isabele Mariano/);
  assert.match(title, /Curitiba/);
  assert.ok(title.length >= 20 && title.length <= 70, `title com ${title.length} caracteres`);
  assert.match(desc, /Isabele Mariano/);
  assert.match(desc, /Curitiba/);
  assert.ok(desc.length >= 70 && desc.length <= 170, `description com ${desc.length} caracteres`);
  assert.notEqual(title, desc);
  assert.equal((html.match(/<title>/g) || []).length, 1);
  assert.equal((html.match(/<meta name="description"/g) || []).length, 1);
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test("sem canonical, sitemap, JSON-LD, analytics, formulário e scripts inline", () => {
  assert.doesNotMatch(markup, /rel="canonical"/i);
  assert.doesNotMatch(markup, /sitemap/i);
  assert.doesNotMatch(markup, /application\/ld\+json/i);
  assert.doesNotMatch(markup, /gtag|googletagmanager|google-analytics|analytics|fbq|pixel|hotjar|clarity|plausible/i);
  assert.doesNotMatch(markup, /<form|<textarea|<select|<input(?![^>]*type="range")/i);
  const scripts = [...markup.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(scripts, ['<script src="main.js" defer>']);
  assert.equal((markup.match(/<script\b[^>]*><\/script>/g) || []).length, 1); // sem corpo inline
  assert.doesNotMatch(markup, /<style|\sstyle="/);
  assert.doesNotMatch(markup, /\son\w+="/);
});

test("H1 único e Curitiba na abertura; h2 por seção; h3 só nos passos da avaliação", () => {
  assert.equal((markup.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(markup, /Avaliação individual em Curitiba/);
  const h3 = [...markup.matchAll(/<h3>[^<]+<\/h3>/g)];
  assert.equal(h3.length, 4);
  const steps = markup.match(/<ol class="steps__list"[\s\S]*?<\/ol>/)[0];
  assert.equal((steps.match(/<h3>/g) || []).length, 4, "todos os h3 estão em .steps__list");
  // ordem: nenhum h3 antes do primeiro h2 e nenhum h4+
  assert.doesNotMatch(markup, /<h[456]/);
  assert.ok(markup.indexOf("<h2") < markup.indexOf("<h3"));
});

test("links externos: só Instagram profissional e BYTHE, em nova aba com rel seguro", () => {
  const anchors = [...markup.matchAll(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>/g)];
  const urls = [...new Set(anchors.map((a) => a[1]))].sort();
  assert.deepEqual(urls, ["https://bythe.tech", "https://wa.me/5541999104986", "https://wa.me/5541999104986?text=Ol%C3%A1%2C%20gostaria%20de%20consultar%20uma%20avalia%C3%A7%C3%A3o.", "https://www.instagram.com/draisabelemariano/"]);
  for (const a of anchors) {
    assert.match(a[0], /target="_blank"/);
    assert.match(a[0], /rel="[^"]*\bnoopener\b[^"]*"/);
  }
  const insta = anchors.find((a) => a[1].includes("instagram"))[0];
  assert.match(insta, /rel="noopener noreferrer"/);
  assert.doesNotMatch(markup, /(?:src|href)="https?:\/\/(?!www\.instagram\.com|bythe\.tech|wa\.me\/5541999104986|www\.google\.com\/maps)/);
});

// Assinatura BYTHE: ver .claude/especialistas/assinatura/ASSINATURA-BYTHE.md. Estes dois testes refletem a referência
// e hoje divergem do HTML (marcados como todo para não mascarar a divergência nem travar a suíte).
test("assinatura BYTHE no footer: logo, nome acessível e rel corretos", () => {
  const footer = markup.match(/<footer[\s\S]*<\/footer>/)[0];
  const link = footer.match(/<a\b[^>]*href="https:\/\/bythe\.tech"[^>]*>/)[0];
  assert.match(link, /target="_blank" rel="noopener nofollow"/);
  assert.match(link, /aria-label="Desenvolvido por BYTHE — visitar bythe.tech \(abre em nova aba\)"/);
  assert.match(footer, /<img src="assets\/bythe-logo\.svg" alt=""/);
  assert.equal((markup.match(/href="https:\/\/bythe\.tech"/g) || []).length, 1);
});

test("marca oficial no cabeçalho, rodapé e favicon, com o hero preservado", () => {
  for (const file of ["simbolo-negativa.webp", "wordmark-negativa.webp", "negativa.webp", "favicon-32.png", "favicon-180.png"]) {
    assert.ok(markup.includes("assets/isabele-oficial-" + file));
  }
  assert.ok(markup.includes('id="hero-title"'));
  assert.match(markup, /id="hero-title"><img src="assets\/isabele-oficial-negativa\.webp"/);
});

test("crédito na demonstração não tem parâmetros de rastreamento", () => {
  assert.doesNotMatch(markup, /utm_source|utm_medium|utm_campaign/);
});

// ---------- HTML: estrutura e acessibilidade ----------
test("CTA leva ao contato profissional, sem agendamento no site", () => {
  assert.equal((markup.match(/href="https:\/\/wa\.me\/5541999104986\?text=[^"]*" target="_blank" rel="noopener noreferrer"/g) || []).length >= 3, true, "CTAs de avaliação vão ao WhatsApp");
  assert.match(markup, /<h2 id="contato-title" tabindex="-1">/);
  assert.match(markup, /<section[^>]*id="contato"[\s\S]*?href="https:\/\/www\.instagram\.com\/draisabelemariano\//);
  assert.match(markup, /O site não recebe agendamentos/);
});

test("menu: sem item para o comparador; âncoras principais presentes", () => {
  const nav = markup.match(/<nav class="nav" aria-label="Principal">[\s\S]*?<\/nav>/)[0];
  const hrefs = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ["#topo", "#temas", "#sobre", "#contato"]);
});

test("comparador ausente da página e disponível apenas na fixture", () => {
  const fixture = read("tests/fixtures/comparador.html");
  const componentCss = read("comparador.css");
  assert.doesNotMatch(markup, /data-slider|assets\/comparador\//);
  assert.ok(!exists("assets/comparador"));
  assert.match(fixture, /<label for="compare-range">Comparar antes e depois<\/label>/);
  assert.match(fixture, /id="compare-range" type="range" min="0" max="100"/);
  assert.match(fixture, /aria-describedby="compare-hint"/);
  assert.equal((fixture.match(/<figure class="slider__/g) || []).length, 2);
  assert.match(componentCss, /grid-template-columns: repeat\(2,/);
  assert.match(componentCss, /\.is-interactive .slider__before[^\n]*clip-path/);
});

test("toda imagem tem alt e dimensões; SVGs decorativos ocultos; seções rotuladas", () => {
  for (const m of markup.matchAll(/<img\b[^>]*>/g)) {
    assert.match(m[0], /\salt="/);
    assert.match(m[0], /\swidth="\d+"/);
    assert.match(m[0], /\sheight="\d+"/);
  }
  for (const m of markup.matchAll(/<svg\b[^>]*>/g)) assert.match(m[0], /aria-hidden="true"/);
  for (const m of markup.matchAll(/<section\b[^>]*>/g)) assert.match(m[0], /aria-labelledby="[^"]+"/);
  for (const m of markup.matchAll(/<section\b[^>]*aria-labelledby="([^"]+)"/g)) assert.match(markup, new RegExp(`id="${m[1]}"`));
});

test("landmarks, nav rotulado, skip link", () => {
  assert.match(markup, /<main id="conteudo" tabindex="-1">/);
  assert.match(markup, /<header[\s>]/);
  assert.match(markup, /<footer[\s>]/);
  assert.match(markup, /<nav class="nav" aria-label="Principal">/);
  assert.match(markup, /class="skip" href="#conteudo"/);
  assert.ok(markup.indexOf('class="skip"') < markup.indexOf("<header"), "skip link é o primeiro foco");
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*3px/);
});

test("FAQ usa <details>/<summary> nativos, com perguntas essenciais", () => {
  const n = (markup.match(/<details>/g) || []).length;
  assert.equal(n, (markup.match(/<summary>/g) || []).length);
  assert.ok(n >= 4, `FAQ com ${n} itens`);
  assert.doesNotMatch(markup, /<details[^>]*\sopen/);
  for (const q of ["Onde acontece o atendimento", "A avaliação garante algum resultado"]) {
    assert.ok(markup.includes(q), q);
  }
});

test("demonstração: aviso fixo, marcas no hero e rodapé", () => {
  assert.match(markup, /class="notice"/);
  assert.match(css, /\.top\s*\{[^}]*position:\s*sticky/);
  assert.match(markup, /demo-tag--hero">Demonstração/);
  assert.match(markup, /demo-tag--footer">Demonstração/);
});

test("css: prefers-reduced-motion respeitado e sem fontes/URLs externas", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /scroll-behavior:\s*auto/);
  assert.doesNotMatch(css, /@import|https?:\/\/(?!www\.w3\.org)|@font-face/);
});

// ---------- Conteúdo: promessas, dados, saúde/estética ----------
test("conteúdo: temas, CRF pendente, atendimento e Vale do Ribeira sob consulta sem endereço", () => {
  for (const t of ["Lábios", "Rinomodelação", "Toxina botulínica", "harmonização facial"]) assert.ok(markup.includes(t), t);
  assert.doesNotMatch(visible, /especialista|especializ|referência em|melhor/i); // ela não declarou especialidade
  assert.doesNotMatch(visible, /Região Metropolitana/); // não confirmada pela profissional
  assert.match(markup, /CRF 36998/);
  assert.match(markup, /validação pendente/i);
  assert.match(markup, /UF não informada/);
  assert.doesNotMatch(markup, /\b(PR|SP)\b.*CRF|CRF[-/ ]?(PR|SP)/); // UF do CRF não inferida
  assert.match(markup, /Consultório no Centro: Rua Ébano Pereira, 60, sala 802/);
  const vale = markup.match(/<dt>Vale do Ribeira<\/dt><dd>([^<]*)<\/dd>/);
  assert.ok(vale, "item Vale do Ribeira");
  assert.match(vale[1], /Jacupiranga, Registro e Miracatu/);
  assert.match(vale[1], /datas combinadas/);
  assert.doesNotMatch(markup.replace(/Rua Ébano Pereira, 60, sala 802/g, "").replace(/Mapa: Rua Ébano Pereira, 60, Centro, Curitiba/g, "").replace(/Rua\+%C3%89bano\+Pereira/, ""), /\b(Rua|Av\.|Avenida|Travessa|Rodovia|Estrada|Alameda|Praça)\s+[A-ZÁÉÍÓÚ]/); // só o endereço informado pelo Victor
});

test("conteúdo: avaliação, dúvidas frequentes e formação sem inventar títulos nem perfil no Google", () => {
  for (const q of ["Como é a primeira avaliação", "O procedimento causa desconforto", "aspecto artificial", "Atende no Vale do Ribeira"]) assert.ok(markup.includes(q), q);
  assert.match(markup, /pelo celular ou pessoalmente/);
  assert.match(markup, /graduação em Farmácia e pós-graduação/);
  assert.doesNotMatch(visible, /mestrado|doutorado|MBA|especialização em|certificad|Google Meu Neg|avaliações no Google|perfil no Google/i);
  assert.doesNotMatch(visible, /sem dor|indolor|natural(?:idade)? garantid|não vai doer/i);
});

test("conteúdo: sem telefone, CEP, e-mail, WhatsApp, preço, depoimento ou promessa de resultado", () => {
  assert.doesNotMatch(visible.replace(/\+55 41 99910-4986/g, "").replace(/5541999104986/g, ""), /\(?\d{2}\)?\s?9?\d{4}-?\d{4}/); // telefone (só o WhatsApp informado pelo Victor)
  assert.doesNotMatch(visible.replace(/80410-240/g, ""), /\b\d{5}-?\d{3}\b/); // CEP (só o endereço informado)
  assert.doesNotMatch(visible, /[\w.+-]+@[\w-]+\.\w{2,}/);                // e-mail
  assert.doesNotMatch(markup.replaceAll("https://wa.me/5541999104986", ""), /href="(?:tel|mailto|https?:\/\/(?:wa\.me|api\.whatsapp|web\.whatsapp))/i);
  assert.doesNotMatch(visible, /R\$\s?\d/);                               // preço
  assert.doesNotMatch(visible, /depoimento|testemunho|avaliações? de clientes|nossos pacientes|cases?\b/i);
  assert.doesNotMatch(visible, /resultado garantido|resultados? garantidos?|garantimos|garantia de resultado|milagr|100%\s*(seguro|natural|eficaz)|sem dor|definitivo|rejuvenesc/i);
  assert.doesNotMatch(visible, /promoção|desconto|vagas limitadas|última chance|só hoje/i);
});

test("conteúdo: nenhum 'antes e depois' visível fora da seção oculta; avisos de ausência de resultados", () => {
  assert.doesNotMatch(visible, /antes e depois|antes\/depois/i);
  assert.match(markup, /Resultados variam de pessoa para pessoa/);
});

test("rasters locais se limitam à textura e aos retratos privados ignorados pelo Git", () => {
  const walk = (dir) => readdirSync(dir).flatMap((n) => {
    if ([".git", "node_modules", "dist", ".preview-private"].includes(n)) return [];
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  const raster = walk(root).filter((p) => /\.(jpe?g|png|webp|avif|gif|heic|bmp|tiff?)$/i.test(p));
  const localRasters = raster.map((file) => path.relative(root, file).split(path.sep).join("/"))
    .filter((file) => !/^assets\/(?:papel-editorial|ref-(?:hero|vial|lips|profile|ambience))\.webp$/.test(file))
    .filter((file) => !file.startsWith("assets/isabele-oficial-"))
    .filter((file) => !/^assets\/isabele-favicon-(?:32|180)\.png$/.test(file));
  const legacy = ["assets/hero-isabele-pose-480.webp", "assets/hero-isabele-pose-640.webp", "assets/hero-isabele-pose.jpg", "assets/hero-isabele.webp", "assets/hero-isabele-800.webp", "assets/hero-isabele.jpg"];
  assert.deepEqual(localRasters.filter((file) => !privatePortraits.includes(file) && !legacy.includes(file)), []);
  const toIgnore = localRasters.filter((file) => !privatePortraits.includes(file)); // retratos da Isabele foram autorizados para publicação
  if (toIgnore.length) {
    const ignored = execFileSync("git", ["check-ignore", "--", ...toIgnore], { cwd: root, encoding: "utf8" });
    assert.deepEqual(ignored.trim().split(/\r?\n/).sort(), toIgnore.sort());
  }
});

// ---------- Cabeçalhos, robots, CSP ----------
test("vercel.json: X-Robots-Tag noindex e headers de segurança", () => {
  const h = Object.fromEntries(vercel.headers[0].headers.map((x) => [x.key, x.value]));
  assert.equal(h["X-Robots-Tag"], "noindex");
  for (const k of ["X-Content-Type-Options", "Referrer-Policy", "X-Frame-Options", "Permissions-Policy", "Content-Security-Policy"]) assert.ok(h[k], k);
});

test("CSP é compatível com a página: sem inline e sem origens externas", () => {
  const csp = vercel.headers[0].headers.find((x) => x.key === "Content-Security-Policy").value;
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /style-src 'self'/);
  assert.match(csp, /img-src 'self'/);
  assert.match(csp, /connect-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
});

test("robots.txt não bloqueia rastreamento e não declara sitemap", () => {
  const r = read("robots.txt");
  assert.doesNotMatch(r, /^\s*Disallow:\s*\S/m);
  assert.doesNotMatch(r, /^\s*Sitemap:/im);
});
