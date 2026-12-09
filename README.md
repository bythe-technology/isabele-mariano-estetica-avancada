# Isabele Mariano Estética Avançada — demonstração

Site estático (HTML/CSS/JS puros, sem dependências npm) para demonstração. **Não é o site oficial.** Indexação desativada (`noindex,follow` + `X-Robots-Tag: noindex`). Sem JSON-LD, canonical, sitemap, analytics, formulário ou script inline.

## Estrutura

```
index.html  styles.css  main.js  vercel.json  robots.txt
assets/     icons.svg  monogram.svg (provisório IM)  grain.svg
tests/      *.mjs (testes Node, sem dependências)
docs/       ASSETS-CODEX.md  SEO-COPY.md  SEO-ATIVACAO.md
```

Esta versão não usa ilustrações de slider, fallback SVG do hero nem imagem única de hero (removidos; não referenciar). O comparador antes/depois ficou oculto (`<section id="comparador" hidden>`), sem imagens no repositório.

## Slots de imagem (adicionar quando houver arquivo autorizado)

Enquanto o arquivo não existir, `main.js` mantém a composição tipográfica (monograma IM) sem salto de layout.

| Arquivo | Dimensões | Uso |
| --- | --- | --- |
| `assets/hero-isabele.webp` / `hero-isabele-800.webp` / `hero-isabele.jpg` | 1200x1500 / 800x1000 / 1200x1500 | Hero (LCP, `fetchpriority="high"`) |
| `assets/sobre-isabele.webp` / `sobre-isabele-640.webp` / `sobre-isabele.jpg` | 960x1200 / 640x800 / 960x1200 | Seção Sobre (lazy) |
| `assets/comparador/antes.webp` e `depois.webp` | 800x1000 | Só após critérios do conselho e consentimento (ver `docs/ASSETS-CODEX.md`, seção 5) |

Pesos-alvo, crop, alt e comandos de conversão: `docs/ASSETS-CODEX.md`. Só use imagem com permissão de uso documentada e nunca imagem de paciente sem consentimento escrito específico.

## Como rodar

```sh
# qualquer servidor estático local, por exemplo:
python -m http.server 8080      # http://localhost:8080
# testes (Node 20+, sem instalar nada):
node --test tests/*.mjs
```

Fontes: pilhas locais (serifada: Cormorant Garamond/Palatino/Georgia; sans: Avenir/Segoe UI/system-ui), sem serviço externo. Se for adotar fonte própria, hospede em `assets/` (a CSP só permite `'self'`).

## Documentação (`docs/`)

- [`docs/SEO-COPY.md`](docs/SEO-COPY.md): title, meta description, headings e FAQ (versão demo aplicada; versão de produção como recomendação).
- [`docs/SEO-ATIVACAO.md`](docs/SEO-ATIVACAO.md): passos e dados necessários para sair do modo demo (canonical, sitemap, OG, dados estruturados, Search Console).
- [`docs/ASSETS-CODEX.md`](docs/ASSETS-CODEX.md): especificação dos slots de imagem, regras do comparador e conversão.

## Pendências conhecidas da demo

- Monograma IM e logo/selo BYTHE do rodapé são provisórios (selo em texto): trocar pelos arquivos oficiais (regra BYTHE: `BytheFooterCredit`).
- CRF 36998 aparece como **validação pendente**; UF não informada.
- "Botox" consta como tema do perfil público; revisar com a profissional e as regras do conselho antes de manter o termo (marca).
- Agenda pelo site inativa; contato apenas pelo Instagram profissional.
- Retratos ainda não adicionados (slots acima).

## Checklist de go-live

- [ ] **Imagens:** permissão de uso por escrito para os retratos; nenhuma imagem de paciente/resultado; alt revisado.
- [ ] **Conselho (CRF/CFF):** revisar textos e termos com as regras de publicidade em saúde; validar número e UF do CRF; remover/ajustar "Botox" e demais temas se necessário; manter sem promessas e sem antes/depois (comparador permanece oculto).
- [ ] **Remover modo demo:** retirar aviso fixo e marcas "Demonstração"; título e description de produção (`docs/SEO-COPY.md`); trocar `noindex` (meta, `X-Robots-Tag` no `vercel.json`) por indexação; manter `robots.txt` sem bloqueio.
- [ ] **SEO/domínio:** definir domínio final e convenção (www ou apex, HTTPS, redirecionamento único); adicionar `canonical`, `sitemap.xml`, Open Graph e dados estruturados `LocalBusiness`/`Person` só com dados confirmados (`docs/SEO-ATIVACAO.md`).
- [ ] **Google Search Console:** verificar a propriedade do domínio, enviar sitemap, conferir cobertura após remover o noindex.
- [ ] **Consentimento/LGPD:** nenhum cookie ou coleta hoje; se adicionar analytics, formulário ou pixel, incluir política de privacidade, base legal e aviso de consentimento, e ajustar a CSP e a resposta do FAQ "O site coleta meus dados?".
- [ ] **Contato:** confirmar com a profissional o canal oficial (endereço, WhatsApp, e-mail) e a área de atendimento (Vale do Ribeira); só publicar o que ela autorizar.
- [ ] **Medição sem dados sensíveis:** preferir analytics sem cookies e agregado; não registrar IDs, saúde, mensagens nem dados pessoais; eventos só para cliques em "Consultar avaliação".
- [ ] **Deploy:** revisar `vercel.json` (CSP, HSTS) no ambiente final.
