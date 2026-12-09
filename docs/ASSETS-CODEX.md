# Especificação de assets (Codex)

Destino: o Codex coleta do Instagram profissional (@draisabelemariano) e trata os arquivos localmente. Victor autorizou o uso dos retratos profissionais e da identidade da Isabele. **Nenhum consentimento de paciente é inferido**: não coletar imagem de paciente para este site.

Princípios: arquivos finais leves, nomes exatos abaixo, sem metadados (EXIF/GPS), sem texto embutido na imagem, sem filtros que alterem a aparência da pessoa de forma enganosa. Peso e dimensões são metas de partida, a validar visualmente.

## 1. Tabela de slots

| Arquivo | Proporção | Dimensões | Peso-alvo | Uso |
| --- | --- | --- | --- | --- |
| `assets/hero-isabele.webp` | 4:5 | 1200x1500 | ≤ 140 KB | Hero, versão grande |
| `assets/hero-isabele-800.webp` | 4:5 | 800x1000 | ≤ 80 KB | Hero, mobile (srcset) |
| `assets/hero-isabele.jpg` | 4:5 | 1200x1500 | ≤ 200 KB | Fallback (opcional) |
| `assets/sobre-isabele.webp` | 4:5 | 960x1200 | ≤ 110 KB | Seção Sobre |
| `assets/sobre-isabele-640.webp` | 4:5 | 640x800 | ≤ 60 KB | Sobre, mobile |
| `assets/logo-isabele.svg` | livre (horizontal) | vetor | ≤ 8 KB | Logo parcial |
| `assets/og-image.webp` | 1.91:1 | 1200x630 | ≤ 90 KB | Open Graph/Twitter |
| `assets/og-image.jpg` | 1.91:1 | 1200x630 | ≤ 120 KB | Fallback para WhatsApp etc. |
| `assets/comparador/antes.webp` | definido pelo par | ver seção 5 | ≤ 90 KB | Somente após critérios da seção 5 |
| `assets/comparador/depois.webp` | idêntico ao antes | idem | ≤ 90 KB | idem |

Os slots acima já estão referenciados em `index.html` (`<picture>` com `srcset`/`sizes`, `width`/`height` e, no hero, `fetchpriority="high"`). Enquanto os arquivos não existirem, `main.js` mantém a composição tipográfica (monograma IM) no lugar da foto; as ilustrações e o fallback SVG antigos foram removidos. Não há ainda `og-image` nem `logo-isabele.svg` no HTML (entram na ativação de SEO).

## 2. Hero

- Crop: retrato 4:5, rosto e ombros. Ponto focal: olhos no terço superior (cerca de 33% da altura), rosto centralizado ou levemente à direita do eixo para equilibrar o texto à esquerda. Sugestão de `object-position: 50% 30%`.
- Margem de respiro acima da cabeça (mínimo ~8% da altura) para o crop mobile não cortar o cabelo.
- Cor/fundo: tons quentes, alinhados à paleta marrom do site (`theme-color #2A1D17`). Evitar fundo com texto, logotipos de terceiros ou pessoas ao fundo.
- **Prioridade/preload:** é o LCP. Manter no `<img>`: `fetchpriority="high"`, `decoding="async"`, sem `loading="lazy"`, com `width`/`height` coerentes (1200x1500 ou 800x1000) para evitar CLS. Sugestão de markup para o Frontend:

```html
<img class="hero__img" src="assets/hero-isabele-800.webp"
     srcset="assets/hero-isabele-800.webp 800w, assets/hero-isabele.webp 1200w"
     sizes="(min-width: 900px) 40vw, 100vw"
     width="1200" height="1500" fetchpriority="high" decoding="async"
     alt="...">
```

  `<link rel="preload" as="image" href="..." imagesrcset="..." imagesizes="..." fetchpriority="high">` só se a medição mostrar ganho de LCP (o `fetchpriority` no `<img>` costuma bastar com HTML estático); CSP atual (`img-src 'self'`) já permite.
- Alt sugerido (descritivo, sem idade, condição, beleza ou resultado): "Retrato profissional de Isabele Mariano, farmacêutica esteta." (ajustar a roupa/cenário só se visível e relevante, p. ex. "em consultório" só se de fato for consultório).

## 3. Sobre

- 4:5, 960x1200, plano diferente do hero (outra foto, ou meio-corpo/ambiente de trabalho com a Isabele). Não reutilizar a mesma imagem do hero.
- Ponto focal: rosto no terço superior; `object-position: 50% 25%`.
- Alt sugerido: "Isabele Mariano em retrato profissional." Sem inferência de idade ou condição.
- `loading="lazy"` e `decoding="async"` (abaixo da dobra), com `width="960" height="1200"`.

## 4. Logo parcial, favicon e OG

- **Logo:** o Codex vetoriza em SVG a partir do que estiver visível na identidade pública (perfil/retratos). **Não inventar** partes cobertas, cortadas ou ilegíveis; se um trecho não estiver visível, entregar apenas o que se vê (marca parcial) e sinalizar. Vetorização limpa: poucos nós, sem rasterização embutida (`<image>`), `viewBox` definido, `<title>` com "Isabele Mariano". Variante monocromática (`currentColor`) preferida para tema claro/escuro. Peso ≤ 8 KB. O monograma "IM" atual (`assets/monogram.svg`) é **provisório** e fica até a logo oficial ser aprovada por Victor/Isabele.
- **Favicon:** derivar da logo aprovada (SVG + 32x32 PNG + 180x180 `apple-touch-icon`); enquanto isso, mantém o monograma provisório.
- **og-image.webp (1200x630):** composição de retrato + nome "Isabele Mariano | Farmacêutica esteta, Curitiba" com margem segura de 60 px; texto grande o bastante para miniatura de 300 px de largura. Sem selo "demonstração" na versão de produção. Alt para `og:image:alt`: "Isabele Mariano, farmacêutica esteta em Curitiba". Gerar também JPG se o WhatsApp não exibir o WebP.
- Mantém o selo BYTHE do footer como está nas regras de assinatura (não trocar por este tratamento).

## 5. Comparador antes/depois (ativar só se TODAS as condições forem verdadeiras)

Por padrão fica **oculto** (`<section id="comparador" hidden>`, sem item no menu e sem imagens no repositório). Só ativar com:

1. Par autorizado **explicitamente para esse uso** (site público + comparador), pela Isabele.
2. **Consentimento escrito do paciente**, separado e específico para exposição pública da imagem. Consentimento do Instagram não vale para o site; não presumir.
3. Mesmo caso, mesma pessoa, **mesma luz, mesmo ângulo, mesma distância, mesma expressão e enquadramento**, sem filtro nem retoque de resultado (nenhum alisamento, ajuste de cor/brilho que favoreça o "depois").
4. Revisão do conselho (CRF/CFF) das regras de publicidade de resultados; aprovação final de Victor.
5. Legenda neutra e verdadeira, sem promessa ("resultados variam; depende de avaliação individual"), sem inferir idade ou condição no alt.
6. Rosto reconhecível implica dado pessoal sensível (saúde): base legal e possibilidade de retirada (remover em prazo curto).

**Armazenamento:** as imagens de pacientes **nunca vão para o repositório GitHub público** sem o consentimento dos itens 1 e 2. Preferir hospedar fora do repositório público (bucket privado/CDN do cliente com URL assinada ou repositório privado), referenciando por URL no HTML e ajustando `img-src` na CSP somente para esse host, se necessário. Se o repositório for privado e o consentimento estiver arquivado, ainda assim registrar a decisão. Quando ativo, os arquivos locais seriam `assets/comparador/antes.webp` e `assets/comparador/depois.webp`: mesma dimensão (sugestão 1200x900, 4:3, ≤ 90 KB cada), e `alt` descrevendo apenas o enquadramento ("Região facial, antes do procedimento.") sem afirmar tratamento específico até validação.

Enquanto isso, não colocar nenhum arquivo nessa pasta e não adicionar `assets/comparador/` ao Git.

## 6. Comandos de conversão (rodar localmente)

Origens ficam fora do repositório (ex. `C:\Users\victo\Desktop\assets-isabele\origem\`). Não instalar ferramenta sem alinhar com Victor; `sharp` e `cwebp` são opções, escolha uma.

Opção A, `sharp-cli` via npx (descarta metadados por padrão no sharp, a confirmar na versão instalada):

```sh
# hero
npx sharp-cli -i origem/hero.jpg -o assets/hero-isabele.webp resize 1200 1500 --fit cover --position attention -f webp -q 78
npx sharp-cli -i origem/hero.jpg -o assets/hero-isabele-800.webp resize 800 1000 --fit cover -f webp -q 76
# sobre
npx sharp-cli -i origem/sobre.jpg -o assets/sobre-isabele.webp resize 960 1200 --fit cover -f webp -q 78
# og
npx sharp-cli -i origem/og.png -o assets/og-image.webp resize 1200 630 --fit cover -f webp -q 80
```

Opção B, `cwebp` (libwebp), com crop manual definido (ex. via `-crop x y w h`):

```sh
cwebp -q 78 -m 6 -metadata none -resize 1200 1500 origem/hero-4x5.jpg -o assets/hero-isabele.webp
cwebp -q 76 -m 6 -metadata none -resize 800 1000 origem/hero-4x5.jpg -o assets/hero-isabele-800.webp
```

Fallback JPG (ImageMagick): `magick origem/hero-4x5.jpg -resize 1200x1500 -strip -quality 82 -sampling-factor 4:2:0 -interlace Plane assets/hero-isabele.jpg`

Validação: conferir peso (`Get-ChildItem assets | Select Name,Length`), abrir no navegador em 360 px e 1440 px, conferir o ponto focal, checar que não há EXIF (`exiftool arquivo` se disponível). Se passar do peso-alvo, reduzir `-q` em 4 a 6 pontos até a qualidade visual ainda ser aceitável. Sem medição, relatar "não medido".

## 7. Antes de colocar no repositório

- [ ] Direito de uso dos retratos documentado por Victor (autorizado) e registrado onde ele indicar.
- [ ] Nenhuma imagem de paciente no repositório.
- [ ] Alt revisado pela Isabele; sem idade, condição, beleza ou resultado.
- [ ] Peso final dentro da meta e CLS conferido (`width`/`height` corretos).
- [ ] Origem, data e autor/fotógrafo de cada retrato anotados (se terceiros, confirmar permissão do fotógrafo).
