# Isabele Mariano Estética Avançada — demonstração

Site estático (HTML/CSS/JS puros, sem dependências npm) para demonstração. **Não é o site oficial.** Indexação desativada (`noindex,follow` + `X-Robots-Tag: noindex`).

## Estrutura

```
index.html  styles.css  main.js  vercel.json  robots.txt
assets/     icons.svg  monogram.svg (provisório IM)  slide-a.svg  slide-b.svg
            hero-fallback.svg  grain.svg  hero.webp  <- adicionar (ver abaixo)
tests/      site.test.mjs
```

## Como rodar

```sh
# qualquer servidor estático local, por exemplo:
python -m http.server 8080      # http://localhost:8080
# testes (Node 20+, sem instalar nada):
node --test tests/site.test.mjs
```

**Imagem do hero:** coloque `assets/hero.webp` (proporção 4:5, ex.: 1200×1500). Enquanto o arquivo não existir, aparece um fallback ilustrado automaticamente. Só use imagem com permissão de uso documentada e sem imagem de paciente.

Fontes: pilhas locais (serifada: Cormorant Garamond/Palatino/Georgia; sans: Avenir/Segoe UI/system-ui), sem serviço externo. Se for adotar fonte própria, hospede em `assets/` (a CSP só permite `'self'`).

## Pendências conhecidas da demo

- Monograma IM e logo/selo BYTHE do rodapé são provisórios (selo em texto): trocar pelos arquivos oficiais (regra BYTHE: `BytheFooterCredit`).
- CRF 36998 aparece como **validação pendente**; UF não informada.
- "Botox" consta como tema do perfil público; revisar com a profissional e as regras do conselho antes de manter o termo (marca).
- Agenda pelo site inativa; contato apenas pelo Instagram profissional.

## Checklist de go-live

- [ ] **Imagens:** permissão de uso por escrito para `hero.webp`; nenhuma imagem de paciente/resultado; alt revisado.
- [ ] **Conselho (CRF/CFF):** revisar textos e termos com as regras de publicidade em saúde; validar número e UF do CRF; remover/ajustar "Botox" e demais temas se necessário; manter sem promessas, sem antes/depois.
- [ ] **Remover modo demo:** retirar aviso fixo e marcas "Demonstração"; trocar `noindex` (meta, `X-Robots-Tag` no `vercel.json`) por indexação; manter `robots.txt` sem bloqueio.
- [ ] **SEO/domínio:** definir domínio final e convenção (www ou apex, HTTPS, redirecionamento único); adicionar `canonical`, `sitemap.xml`, Open Graph e dados estruturados `LocalBusiness`/`Person` só com dados confirmados.
- [ ] **Google Search Console:** verificar a propriedade do domínio, enviar sitemap, conferir cobertura após remover o noindex.
- [ ] **Consentimento/LGPD:** nenhum cookie ou coleta hoje; se adicionar analytics, formulário ou pixel, incluir política de privacidade, base legal e aviso de consentimento, e ajustar a CSP.
- [ ] **Contato:** confirmar com a profissional o canal oficial (endereço, WhatsApp, e-mail) e a área de atendimento (Vale do Ribeira); só publicar o que ela autorizar.
- [ ] **Medição sem dados sensíveis:** preferir analytics sem cookies e agregado; não registrar IDs, saúde, mensagens nem dados pessoais; eventos só para cliques em "Consultar avaliação".
- [ ] **Deploy:** revisar `vercel.json` (CSP, HSTS) no ambiente final.
