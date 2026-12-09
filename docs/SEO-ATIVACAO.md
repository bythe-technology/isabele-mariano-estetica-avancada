# SEO: checklist de ativação do domínio

Estado atual verificado nos arquivos: `noindex,follow` na meta, `X-Robots-Tag: noindex` em `vercel.json`, `robots.txt` sem bloqueio e sem sitemap, sem canonical/OG/JSON-LD, CSP restritiva (`connect-src 'none'`), sem analytics. Nada abaixo foi aplicado; é roteiro para depois da aprovação de Victor e da Isabele.

Regra geral: só publicar o que estiver confirmado por escrito. Campos `[CONFIRMAR]` ficam fora do HTML até haver resposta. Não prometemos posição no Google nem ganho de tráfego.

## 0. Pré-requisitos (bloqueadores)

- [ ] Domínio final escolhido e registrado (decisão de Victor/Isabele).
- [ ] Hospedagem comercial resolvida: o Vercel BYTHE é Hobby e a hospedagem comercial está pendente de time elegível. Não assinar nada sem Victor. Sem isso, não remover o noindex.
- [ ] Conselho (CRF/CFF): revisão dos textos (seção 7) e validação de número e UF do CRF (hoje "36998" sem UF, marcado como pendente).
- [ ] Imagens finais tratadas (ver `docs/ASSETS-CODEX.md`).
- [ ] Texto final aprovado pela Isabele (ver `docs/SEO-COPY.md`).

## 1. Remover o modo demonstração e o noindex (tudo junto, na mesma entrega)

1. `index.html`: trocar `<meta name="robots" content="noindex,follow">` por `<meta name="robots" content="index,follow,max-image-preview:large">` (ou remover a tag; o padrão já é indexar).
2. `vercel.json`: apagar a linha `{ "key": "X-Robots-Tag", "value": "noindex" }`. Esquecer o cabeçalho mantém a página fora do Google mesmo com a meta correta.
3. Remover aviso fixo `.notice`, `.demo-tag` (hero e footer), "(demonstração)" do `<title>` e da meta description, e o texto "Site não oficial" do footer.
4. Rodar `node --test tests/site.test.mjs` depois; os testes atuais provavelmente verificam o noindex e deverão ser atualizados pelo QA.
5. Manter o crédito BYTHE discreto (`rel="noopener nofollow"`, UTM de origem, sem repetição). Hoje o link usa `rel="noopener noreferrer"` e sem UTM: ajustar na ativação conforme `ASSINATURA-BYTHE.md` (desvio a relatar, não a "otimizar").
6. Ordem segura: publicar no domínio final já sem noindex somente quando os itens 0 estiverem marcados. Não remova o noindex de previews `*.vercel.app` (ver seção 2).

## 2. Domínio, www/apex e redirecionamentos

- Escolher uma versão canônica. Sugestão: apex (`https://dominio.com.br`) ou www, tanto faz, desde que única e consistente em canonical, sitemap, OG e JSON-LD. Decisão de Victor: `[CONFIRMAR]`.
- A outra versão faz redirect 301 para a canônica (configurar no painel de domínios do Vercel, não em código). HTTP para HTTPS já é automático no Vercel; HSTS já está em `vercel.json`.
- `*.vercel.app` (previews e URL de produção do projeto): manter `noindex` neles. Como o `vercel.json` é compartilhado, a opção simples é um middleware/`headers` condicional por host. Em site estático, a alternativa é adicionar no `vercel.json`:

```json
{ "source": "/(.*)", "has": [{ "type": "host", "value": ".*\\.vercel\\.app" }],
  "headers": [{ "key": "X-Robots-Tag", "value": "noindex" }] }
```

  Validar a sintaxe `has`/`host` com a documentação vigente do Vercel antes de usar (não testado aqui).
- Sem mudança de URLs existentes: a demo é de página única com âncoras, então não há 301 interno a fazer. Se o site ganhar páginas (ex. `/sobre`), cada nova URL entra no sitemap; URLs trocadas exigem 301 com aprovação.
- `cleanUrls: true` e `trailingSlash: false` já estão corretos.

## 3. Canonical, sitemap, robots

`index.html`, dentro do `<head>`:

```html
<link rel="canonical" href="https://DOMINIO-FINAL/">
```

`sitemap.xml` (novo, na raiz):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://DOMINIO-FINAL/</loc>
    <lastmod>AAAA-MM-DD</lastmod>
  </url>
</urlset>
```

`robots.txt` (substituir o conteúdo atual, que fala em demo):

```
User-agent: *
Allow: /

Sitemap: https://DOMINIO-FINAL/sitemap.xml
```

Observações: `changefreq`/`priority` são ignorados pelo Google, omitir. Atualizar `lastmod` só quando o conteúdo mudar de fato. Não colocar `Disallow` em `/assets/` (o Google precisa ler CSS/imagens).

## 4. Open Graph e Twitter

No `<head>`, com URLs absolutas (OG não resolve caminho relativo):

```html
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Isabele Mariano Estética Avançada">
<meta property="og:title" content="[title curto, ver SEO-COPY.md]">
<meta property="og:description" content="[meta description]">
<meta property="og:url" content="https://DOMINIO-FINAL/">
<meta property="og:image" content="https://DOMINIO-FINAL/assets/og-image.webp">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="[alt de og-image, ver ASSETS-CODEX.md]">
<meta name="twitter:card" content="summary_large_image">
```

Atenção: alguns clientes (WhatsApp, parte do X/LinkedIn) não renderizam WebP em preview. Se o teste real falhar, gerar `og-image.jpg` (qualidade 82) e apontar o OG para ele. Verificar com o depurador de compartilhamento depois de publicar; não medido.

## 5. Dados estruturados (JSON-LD)

Princípios: só dados visíveis na página e confirmados; sem `AggregateRating`, `Review`, `priceRange`, `openingHours`, `telephone` ou `geo` sem fonte confirmada; sem `hasOfferCatalog`/`makesOffer` (seria apresentar serviço como oferta). Validar no Rich Results Test e no validador schema.org antes de publicar.

Qual tipo usar depende do endereço:
- **Sem endereço público confirmado**: usar apenas `Person` (+ `WebSite` opcional). Não criar `LocalBusiness` com endereço inventado.
- **Com endereço público confirmado**: `LocalBusiness` (ou `MedicalBusiness`, subtipo de `LocalBusiness`) com `PostalAddress` real. Escolher `MedicalBusiness` somente se a Isabele e o conselho concordarem com a classificação; na dúvida, `LocalBusiness`.

Modelo A (mínimo seguro, sem endereço):

```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://DOMINIO-FINAL/#isabele",
  "name": "Isabele Mariano",
  "jobTitle": "Farmacêutica esteta",
  "url": "https://DOMINIO-FINAL/",
  "sameAs": ["https://www.instagram.com/draisabelemariano/"],
  "image": "https://DOMINIO-FINAL/assets/sobre-isabele.webp",
  "areaServed": "[CONFIRMAR: ex. Curitiba, PR]"
}
```

Modelo B (somente após confirmar endereço público):

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://DOMINIO-FINAL/#negocio",
  "name": "Isabele Mariano Estética Avançada",
  "url": "https://DOMINIO-FINAL/",
  "image": "https://DOMINIO-FINAL/assets/og-image.webp",
  "founder": { "@id": "https://DOMINIO-FINAL/#isabele" },
  "sameAs": ["https://www.instagram.com/draisabelemariano/"],
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "[CONFIRMAR]",
    "addressLocality": "Curitiba",
    "addressRegion": "PR",
    "postalCode": "[CONFIRMAR]",
    "addressCountry": "BR"
  },
  "telephone": "[CONFIRMAR - omitir se não for público]",
  "openingHoursSpecification": "[CONFIRMAR - omitir se não houver horário oficial]",
  "areaServed": ["Curitiba", "[CONFIRMAR: Vale do Ribeira apenas se ela atender e autorizar]"]
}
```

`[CONFIRMAR]`: nome jurídico/fantasia, CNPJ (não vai no JSON-LD de qualquer forma), endereço (hoje só "Centro, Curitiba" como referência do perfil, sem rua), telefone/WhatsApp público, horários, se o atendimento é com hora marcada, se a região Vale do Ribeira é de fato atendida (hoje consta "sob consulta"). NAP (nome, endereço, telefone) deve ser idêntico no site, no Google Business Profile e no Instagram.

A FAQ em JSON-LD (`FAQPage`) não gera mais rich result para sites de saúde no Google; não é necessária. Se usar, o texto deve ser idêntico ao visível. Recomendação: não incluir.

## 6. Search Console e Google Business Profile

Search Console:
1. Criar propriedade de **domínio** (DNS TXT). A verificação por DNS é feita por quem controla o domínio; não inserir tokens em arquivos sem alinhar.
2. Enviar `https://DOMINIO-FINAL/sitemap.xml`.
3. Inspeção de URL na home, "Solicitar indexação" depois de remover o noindex.
4. Acompanhar após 1 a 4 semanas: cobertura, desempenho por consulta, Core Web Vitals (dados de campo só aparecem com volume). Não medido ainda.

Google Business Profile:
- Só criar se a Isabele tiver **endereço público confirmado** de atendimento ao público. O Google não aceita perfil só de caixa postal nem endereço inventado; consultórios com atendimento restrito (sem porta aberta) têm regras próprias de "área de atuação". Não criar perfil por conta de "Centro, Curitiba" sem rua.
- Categoria principal e serviços: `[CONFIRMAR]` com a Isabele e conforme as regras do conselho (seção 7). Sem avaliações compradas ou incentivadas; não pedir avaliação em troca de benefício.
- Link do site: usar a URL canônica; link UTM só se medirmos (seção 8).
- Se não houver endereço público, ficar sem GBP e usar somente o site e o Instagram.

## 7. Regras do conselho (CRF/CFF) sobre publicidade em saúde

Não sou fonte jurídica; a lista abaixo é checklist de pontos a validar com a Isabele e, se possível, com o CRF-PR, citando a norma vigente antes de publicar. Não verifiquei o texto atual das resoluções nesta rodada (não medido).

- Exibir o registro **CRF e UF** na identificação (hoje número pendente e UF ausente).
- Evitar promessa de resultado, garantia, "melhor", "o mais", comparação com colegas, sensacionalismo e preço/promoção como chamariz.
- Antes e depois: tratado como ponto sensível pelos conselhos de saúde; só com critérios da seção 5 do `ASSETS-CODEX.md` e validação do conselho. Por padrão, não usar.
- Termos de produto/procedimento (ex. "Botox" é nome comercial de toxina botulínica): revisar com a Isabele quanto à marca e à competência profissional na área. Manter fora de títulos, meta description, headings e dados estruturados até validação.
- Nada de diagnóstico ou indicação individual em conteúdo público; sempre "depende de avaliação individual".
- Depoimentos e avaliações: não inventar, não republicar sem consentimento e sem conferir a norma.
- Retratos da Isabele: uso autorizado por Victor. Imagens de pacientes: nenhum consentimento é presumido (ver `ASSETS-CODEX.md`).

## 8. Métricas sem dados clínicos e LGPD

Estado atual: sem analytics, sem cookies, sem coleta. Manter assim até decisão.

Se Victor quiser medir:
- Opção preferida: analytics **sem cookies e agregado** (por exemplo Plausible, Umami ou Cloudflare Web Analytics sem cookies; Vercel Web Analytics também é opção, mas o plano Hobby e a hospedagem comercial pendente precisam ser checados). Ferramenta e custo: `[CONFIRMAR]` com Victor; não instalar sem autorização.
- Eventos permitidos: visualização de página e **clique no CTA** "Consultar avaliação" / "Abrir o Instagram profissional". Nada de IDs de pessoa, texto livre, saúde, dados de dispositivo além do agregado do fornecedor.
- Sem pixel de anúncio, sem remarketing, sem Google Analytics com cookies. Se isso for necessário um dia, só após opt-in (banner de consentimento) e política de privacidade.
- Ajuste de CSP, exemplo para um script de analytics em domínio `ANALYTICS-HOST` (substituir pelo real): `script-src 'self' https://ANALYTICS-HOST; connect-src https://ANALYTICS-HOST;`. Manter `default-src 'self'` e demais diretivas. Nunca usar `'unsafe-inline'`/`'unsafe-eval'`. Se o script exigir inline, usar hash/nonce.
- LGPD: mesmo sem cookies, informar em uma página/seção de privacidade qual ferramenta, qual dado agregado, base legal (legítimo interesse, com avaliação de balanceamento) e canal de contato do controlador (a Isabele ou a empresa dela, `[CONFIRMAR]`). Dados de saúde são dados sensíveis (art. 11): o site não deve coletá-los em nenhuma etapa. Instagram é externo e tem política própria.
- Alternativa sem ferramenta: contar apenas pelos insights nativos do Instagram e do Search Console.

## 9. Core Web Vitals alvo e como medir

Alvos (limiares "bom" do Google, percentil 75 em campo): LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Metas internas de laboratório (mobile, throttling padrão do Lighthouse): Performance ≥ 90, peso total da home ≤ 500 KB sem fontes de terceiros, hero ≤ 120 KB.

Pontos que já ajudam (verificados no HTML): sem JS de terceiros, sem fontes externas, `fetchpriority="high"` e `width/height` no hero, scripts `defer`, CSP restritiva. A confirmar: `loading="lazy"` nas demais imagens, tamanho real de `assets/hero-isabele.webp` e `-800.webp` (arquivos ainda não adicionados; não medido), cache de 1 h em `/assets/` (curto; ver abaixo).

Cache: depois de trocar para assets com nome versionado (ex. `hero-isabele.webp`), usar `Cache-Control: public, max-age=31536000, immutable` só se o nome mudar a cada alteração de conteúdo (hash no nome). Caso contrário, manter `max-age` curto com `must-revalidate`.

Como medir (baseline antes, repetir depois, registrar em tabela com data/dispositivo):
1. Lighthouse no Chrome DevTools (modo mobile, aba anônima) ou PageSpeed Insights na URL final: LCP, CLS, TBT (proxy de INP), peso, nº de requisições.
2. Aba Network do navegador: peso e requisições reais, para confirmar que nada externo carrega.
3. Search Console, relatório Core Web Vitals e CrUX, para dados de campo (exigem volume de visitas).
4. Sem medição, relatar "não medido". Lighthouse/ferramentas pagas só com autorização.

## 10. Mapa de palavras-chave e intenções

Observações: nenhum volume de busca foi medido (sem ferramenta paga/autorizada); a lista é hipótese de intenção, a validar no Search Console depois de indexado e, se Victor autorizar, no Planejador de Palavras-chave. Termos de serviço aparecem como **tema do perfil público ou intenção do usuário**, nunca como oferta confirmada; só entram em heading/título após validação do conselho e da Isabele.

| Prioridade | Intenção | Consulta-alvo (hipótese) | Onde usar | Cuidado |
| --- | --- | --- | --- | --- |
| 1 | Navegacional/local | "isabele mariano" / "isabele mariano estética" | title, H1, sobre, JSON-LD | marca; nome completo consistente |
| 1 | Profissional + local | "farmacêutica esteta Curitiba" | H1, title, meta description, sobre | confirmar nomenclatura do conselho para o título profissional |
| 1 | Informacional/avaliação | "avaliação harmonização facial Curitiba" | H2 (atendimento), FAQ, CTA | "avaliação" como conversa inicial, sem prometer procedimento; sem afirmação clínica |
| 2 | Informacional | "como funciona a avaliação de harmonização facial" | FAQ | texto geral, sem indicar conduta |
| 2 | Informacional | "farmacêutico esteta pode fazer harmonização facial" | FAQ ou página futura | tema regulatório; só com revisão do conselho, sem afirmar permissões |
| 3 | Região | "estética avançada Vale do Ribeira", "harmonização facial Vale do Ribeira" | seção atendimento (secundário) | só "sob consulta"; não afirmar atendimento fixo na região |
| 3 | Região | "estética Registro/Pariquera-Açu/Iguape" | não usar até confirmação | não inventar cidade/filial |
| 4 | Temas do perfil | "lábios", "rinomodelação", "pele acneica", "hidratação" | páginas futuras de conteúdo, não na home | sem promessa; "Botox"/toxina só após validação |

Estrutura recomendada: manter a home focada em Curitiba; região e Vale do Ribeira como parágrafo secundário na seção de atendimento. Páginas dedicadas por tema só quando houver conteúdo validado (texto editorial é do Marketing; encaminhar via Engenharia/Victor).

## 11. Ordem de execução sugerida (impacto x esforço)

1. Decisões pendentes (seção 12) e hospedagem.
2. Assets finais (WebP leves) e textos aprovados.
3. Remoção do modo demo + noindex (seção 1) + canonical + sitemap + robots.
4. OG/Twitter + JSON-LD mínimo (Modelo A, ou B com endereço confirmado).
5. Search Console + envio do sitemap.
6. Medição de baseline (seção 9); analytics só com autorização.
7. GBP somente com endereço público.

## 12. Decisões de Victor

- Domínio final e www ou apex.
- Hospedagem comercial (time elegível) antes de remover o noindex.
- Analytics: usar ou não, e qual (custo).
- Endereço público da Isabele existe? (define LocalBusiness e GBP.)
- Quais termos de serviço podem aparecer nos títulos/headings (após conselho).
- Titular/contato LGPD e política de privacidade.
