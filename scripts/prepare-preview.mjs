import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
if (args.some((argument) => argument !== "--private") || args.length > 1) {
  throw new Error("Uso: node scripts/prepare-preview.mjs [--private]");
}
const privatePreview = args.includes("--private");
const project = new URL("../", import.meta.url);
const output = new URL(privatePreview ? ".preview-private/" : "dist/", project);
const siteFiles = [
  "styles.css", "main.js", "comparador.css", "robots.txt", "assets/icons.svg", "assets/grain.svg", "assets/monogram.svg", "assets/bythe-logo.svg", "assets/papel-editorial.webp",
  "assets/ref-hero.webp", "assets/ref-vial.webp", "assets/ref-lips.webp", "assets/ref-profile.webp", "assets/ref-ambience.webp",
  "assets/isabele-assinatura.svg", "assets/isabele-logotipo-vertical.svg", "assets/isabele-simbolo.svg",
  "assets/isabele-favicon.svg", "assets/isabele-favicon-32.png", "assets/isabele-favicon-180.png",
];
siteFiles.push(...["positiva", "negativa", "wordmark", "wordmark-negativa", "simbolo", "simbolo-negativa"].map((variant) => "assets/isabele-oficial-" + variant + ".webp"));
siteFiles.push("assets/isabele-oficial-favicon-32.png", "assets/isabele-oficial-favicon-180.png");
const portraits = [
  "assets/hero-isabele-recorte-480.webp", "assets/hero-isabele-recorte-640.webp", "assets/hero-isabele-recorte.png",
  "assets/sobre-isabele-640.webp", "assets/sobre-isabele.webp", "assets/sobre-isabele.jpg",
];
const files = [...siteFiles, ...portraits]; // retratos autorizados para publicação
if (existsSync(output)) {
  const allowed = ["index.html", "assets", ...files];
  const unexpected = readdirSync(output, { recursive: true })
    .map((entry) => entry.replaceAll("\\", "/"))
    .filter((entry) => !allowed.includes(entry));
  if (unexpected.length) throw new Error("Saída contém arquivos fora do pacote: " + unexpected.join(", "));
}
for (const file of files) {
  if (!existsSync(new URL(file, project))) throw new Error("Arquivo ausente: " + file);
}

let html = readFileSync(new URL("index.html", project), "utf8");

mkdirSync(new URL("assets/", output), { recursive: true });
for (const file of files) copyFileSync(new URL(file, project), new URL(file, output));
writeFileSync(new URL("index.html", output), html);
console.log(fileURLToPath(output));
