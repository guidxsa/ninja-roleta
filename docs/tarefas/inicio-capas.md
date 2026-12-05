---
objetivo: No Início, a capa da História deixa de puxar o olhar antes das outras, as placas das capas vão para o pé esquerdo, como nos outros menus (issue #201), e as três capas ganham um estado de foco e hover comum que destaca a capa inteira. Cada mudança traz variantes para o usuário comparar.
escopo: ["prototype/styles/**", "docs/visual/menus.md", "docs/tarefas/inicio-capas.md", "changelog.d/inicio-capas.md"]
fora: ["prototype/jornada/**", "prototype/roleta/**", "prototype/modeCard.ts", "prototype/gate.ts", "prototype/gateCover.ts", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "a variante A de cada item aplicada no código (a recomendada) e as variantes B e C em dist-lab/estudo-inicio/ (fora do git), com um LEIAME de uma linha por variante", "placas das capas do Início no pé esquerdo, com a mesma placa dos outros menus", "a imagem das capas não muda de arquivo", "texto com contraste AA sobre a arte", "fotos do UI Lab (scripts/revisar-visual.ts) de gate.home e gate.home em hover ou foco, em 360, 390, 768, 1024, 1280, 1440 e 1920 px, com e sem movimento, sem rolagem horizontal nem erro no console", "Arcade, História e Campanha sem regressão", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-05
---

# Capas do Início mais equilibradas (arte)

## Pedido
"Agora os itens 2 a 5 da avaliação dos menus." Item 3, a avaliação do Início (PR #200): no PC, a capa clara da História atrai o olhar antes do par mais escuro, e os títulos centrados parecem legendas. A sugestão é testar um recorte menos fechado da História e um estado de foco comum que destaque a capa inteira. A issue #201 pede a placa no pé esquerdo.

## Contexto
- A tela é `gate.home`. No PC aparecem as três capas (Arcade, História e Campanha) lado a lado; no celular, um carrossel.
- A tela de modo da História acabou de ganhar uma sombra uniforme de chumbo a 25% no painel e uma vinheta nas capas (PR #203). A capa do Início pode seguir a mesma família.

## Briefing visual
1. **Capa da História**, sem trocar o arquivo da imagem:
   - A: sombra de chumbo uniforme (como o painel da História) e foco que abre o recorte;
   - B: só o recorte menos fechado, sem sombra;
   - C: vinheta nas bordas, como as capas da tela da História.
2. **Placas no pé esquerdo** nas três capas, com a placa de chumbo e o carimbo dos outros menus. Uma variante só (é regra do contrato visual).
3. **Foco e hover comuns** às três capas:
   - A: filete dourado na volta da capa inteira e a arte clareando um pouco;
   - B: só o filete dourado;
   - C: a capa sobe alguns pixels com sombra, sem filete (com menos movimento, só o filete).

A variante A de cada item entra no código. B e C ficam em `dist-lab/estudo-inicio/<item>-<b|c>.css`, cada uma aplicável sozinha por cima do código, mais o `LEIAME.md`. **Não rode `npm run lab`**, porque ele apaga a pasta dist-lab.

Não mudam: `data-choice`, `data-cover`, `.mode-cover-hit`, `.game-carousel__indicators`, `.sticky-cta`, `.primary`.

## Fora do escopo
- As telas de modo (Arcade, História e Campanha).
- Texto e estrutura do Portão.

## Escolha
Depois das folhas de comparação: "A (recorte atual) e A". No código: a capa da História com a sombra de 25% e o recorte de antes, placas no pé esquerdo e o foco com filete dourado e a arte clareando.

## Achados
- O filete dourado dos cards das telas de modo termina antes do chanfro (`entradas.css:110`): issue #205.
