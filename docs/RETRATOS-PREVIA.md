# Retratos da prévia privada

Victor confirmou o uso de retratos profissionais de Isabele na prévia. A fonte da capa foi baixada por Jarvis e a publicação foi verificada no perfil profissional.

| Uso | Fonte | Arquivos privados |
| --- | --- | --- |
| Capa | [Publicação profissional fixada](https://www.instagram.com/p/Dd6SOmUkYFY/) | `assets/hero-isabele-recorte-640.webp`, `assets/hero-isabele-recorte-480.webp`, `assets/hero-isabele-recorte.png` |
| Sobre | [Retrato sentado](https://www.instagram.com/p/Dd4pUrlJy3v/) | `assets/sobre-isabele.webp`, `assets/sobre-isabele-640.webp`, `assets/sobre-isabele.jpg` |

O JPEG recebido para a capa tem 640 × 800 px. As saídas são um recorte nativo de 640 × 640 e uma redução de 480 × 480. A transparência do ImageGen serviu de guia para separar o fundo da fotografia original. O arquivo final mantém os pixels do retrato original, com transparência embutida. O PNG é o fallback com transparência. Não foi possível verificar se o Instagram oferece uma variante maior. O Sobre usa os arquivos existentes da V2, cujo recorte tem detalhe original de 320 × 400 px.

O checkout e o pacote privado mantêm os retratos ignorados pelo Git. Execute `node scripts/prepare-preview.mjs --private` para montar `.preview-private/`. Para distribuição sem retratos, execute o comando sem a opção. O comparador continua na fixture, pois nenhuma ordem clínica foi confirmada.
