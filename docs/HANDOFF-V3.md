# Revisão local e empacotamento V3

Base Git `c31dff0`, branch `review/isabele-v3`. As alterações locais da V2 e os seis retratos ignorados continuam no checkout.

- Pacote estático para o GitHub/Vercel com `node scripts/prepare-preview.mjs`. O comando produz `dist/`, retira os dois elementos de foto e não copia mídia privada, fixture ou arquivos Git. O `vercel.json` usa esse diretório e mantém `X-Robots-Tag: noindex`. Nenhuma variável de ambiente é necessária.
- Prévia com retratos com `node scripts/prepare-preview.mjs --private`. A saída `.preview-private/` é ignorada e deve ser aberta somente localmente ou em ambiente restrito. O comando exige os seis arquivos listados em [RETRATOS-PREVIA.md](RETRATOS-PREVIA.md); não usar o diretório público para esta versão.
- Comparador isolado em [tests/fixtures/comparador.html](../tests/fixtures/comparador.html). As formas o testam sem mídia clínica. Sem JS, as duas figuras ficam lado a lado. Para um par futuro, usar o mesmo enquadramento, posição e escala nas duas imagens e aviso de que resultados variam. Registrar consentimento específico e verificar a equivalência antes de ativar em prévia restrita. Nenhum par clínico integra esta entrega.
- Perfil profissional usado no CTA e no rodapé: [@draisabelemariano](https://www.instagram.com/draisabelemariano/). A consulta ao perfil não encontrou link público verificável de WhatsApp.
- Selo BYTHE usa o SVG oficial e link sem parâmetros nesta demonstração. O domínio definitivo e a atribuição da assinatura ficam para a ativação.
