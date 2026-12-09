# SEO: recomendações de texto

Textos são sugestões para aprovação da Isabele e revisão das regras do conselho (CRF/CFF). Sem promessa de resultado, sem termos de serviço como oferta, sem dados inventados (endereço, telefone, horário, CNPJ, avaliações). Editorial e calendário são do Marketing; o que for além disso, encaminhar via Engenharia/Victor. Contagens de caracteres abaixo são aproximadas (conferir na colagem).

## 1. Crítica do title atual

Atual no Frontend: `Isabele Mariano | Farmacêutica esteta em Curitiba — Estética Avançada (demonstração)` (cerca de 92 caracteres).

- Passa de 60 caracteres: o Google costuma truncar por largura em pixels (por volta de 580 px), cortando "Estética Avançada (demonstração)". A parte importante fica na frente, o que é bom, mas o corte pode expor um título incompleto.
- O travessão longo e "(demonstração)" só fazem sentido na demo. Na produção, "(demonstração)" sai.
- "Estética Avançada" repete o nome do negócio e disputa espaço com a palavra-chave local.
- Para a **demo** (noindex, sem efeito em busca), o atual é aceitável como sinal visual. Para a **produção**, usar uma das opções abaixo.

## 2. Title (até 60 caracteres)

Produção, recomendado (aprox. 55):
`Isabele Mariano | Farmacêutica esteta em Curitiba`

Alternativas:
- `Farmacêutica esteta em Curitiba | Isabele Mariano` (50)
- `Isabele Mariano Estética Avançada | Curitiba` (44)

Demo (se quiser manter o aviso curto, aprox. 59): `Isabele Mariano | Farmacêutica esteta Curitiba (demo)`.

## 3. Meta description (até 155 caracteres)

Produção, recomendada (aprox. 150):
`Isabele Mariano, farmacêutica esteta em Curitiba. Conheça a profissional e consulte uma avaliação individual pelo Instagram. Região sob consulta.`

Alternativa (aprox. 145):
`Estética avançada em Curitiba com Isabele Mariano, farmacêutica esteta. Avaliação individual e contato pelo Instagram profissional.`

Notas: sem "Botox", sem "harmonização" prometida, sem preço, sem "melhor". Se o endereço público for confirmado, pode-se citar o bairro/Centro; hoje só há "Centro, Curitiba" como referência do perfil, sem rua. Se o agendamento pelo site passar a existir, trocar "pelo Instagram" por texto verdadeiro.

Demo atual (já existente): `Demonstração de site para Isabele Mariano Estética Avançada, farmacêutica esteta em Curitiba. Conteúdo provisório, sem resultados clínicos.` (aprox. 137, dentro do limite).

## 4. Estrutura de headings recomendada

Um único H1. H2 por seção, na ordem visual, e H3 apenas se houver subitem real.

- **H1:** `Farmacêutica esteta em Curitiba, com avaliação individual` (palavra-chave local + posicionamento sem promessa). O H1 atual ("Estética avançada em Curitiba, com escuta e critério.") é bom em tom; sugestão: manter se a Isabele preferir, incluindo "farmacêutica esteta" no eyebrow (já existe: "Farmacêutica esteta · Curitiba"), o que cobre a intenção principal. Não duplicar title e H1 literalmente.
- **H2 Sobre:** `Sobre Isabele Mariano`
- **H2 Atendimento:** `Atendimento em Curitiba` (secundário: região e Vale do Ribeira sob consulta, no parágrafo, não no heading)
- **H2 Avaliação:** `Como funciona a avaliação` (conteúdo geral: conversa inicial, escuta, sem indicar conduta)
- **H2 FAQ:** `Perguntas frequentes`
- **H2 Contato:** `Consultar avaliação`
- Recurso comparador: mantido oculto (`#comparador`, atributo `hidden`) até ativação (ver `ASSETS-CODEX.md`). O H2 oculto atual diz "Antes e depois": trocar por título neutro ao ativar, com aval do conselho.
- Evitar H2/H3 com nomes de procedimento ou produto até validação do conselho e da Isabele.

## 5. FAQ de produção (8 perguntas, respostas curtas)

Texto pensado para ficar visível na página (sem FAQPage em JSON-LD, ver `SEO-ATIVACAO.md`). Onde há `[CONFIRMAR]`, só publicar com resposta da Isabele.

1. **Onde acontece o atendimento?**
   Em Curitiba, PR, com o Centro como referência indicada no perfil profissional. Para outras cidades da região, consulte a disponibilidade. `[CONFIRMAR endereço público]`

2. **Atende no Vale do Ribeira?**
   Consulte a disponibilidade pelo Instagram profissional. Não há endereço definido na região. `[CONFIRMAR]`

3. **Como solicito uma avaliação?**
   Pelo Instagram profissional, no botão "Consultar avaliação". Hoje não há agendamento pelo site.

4. **Como é a avaliação?**
   É uma conversa individual para entender o que a pessoa busca e o que faz sentido considerar. Nada é definido antes disso. `[CONFIRMAR descrição com a Isabele]`

5. **A avaliação garante algum resultado?**
   Não. Resultados variam de pessoa para pessoa, e qualquer conduta depende de avaliação individual.

6. **Os temas citados no site são ofertas de procedimentos?**
   Não. São assuntos do perfil público, apresentados como conteúdo. Indicação e conduta dependem de avaliação individual e das normas da profissão.

7. **O site mostra resultados de pacientes?**
   Não. Imagens de pacientes só seriam usadas com consentimento escrito específico, e hoje não há nenhuma.

8. **O site coleta meus dados?**
   Não coleta dados pessoais nem usa cookies de rastreamento. O contato acontece no Instagram, que tem sua própria política. `[ajustar se analytics for ativado]`

Pergunta opcional a avaliar com o conselho: "Qual é o registro profissional?" com resposta "CRF-`[UF]` `[número]`" somente após validação do número e da UF (hoje o número 36998 consta como validação pendente e a UF não foi informada).

## 6. Textos auxiliares

- **Alt do hero/sobre:** ver `ASSETS-CODEX.md` (descritivo, sem idade/condição).
- **Texto do botão/CTA:** manter "Consultar avaliação" (clara, sem pressão). Link do Instagram com texto "Abrir o Instagram profissional" (abre em nova aba, mantido).
- **Âncoras internas:** usar texto descritivo ("Conhecer a profissional", "Perguntas frequentes"); evitar "clique aqui".
- **Densidade de palavra-chave:** "Curitiba" e "farmacêutica esteta" aparecem naturalmente no title, H1/eyebrow, sobre e atendimento; sem repetição forçada.

## 7. Pendências para decisão

- Victor e Isabele escolhem o title e a meta description finais.
- Isabele confirma os `[CONFIRMAR]` acima e aprova a descrição da avaliação.
- Conselho: validar CRF/UF e o uso de qualquer termo de procedimento ou produto antes de entrar em heading, title ou meta.
