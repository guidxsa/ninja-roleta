---
objetivo: Run do Arcade mais clara - trilha sem rótulos repetidos, vilão em destaque no mapa, Ficha resumida, resultado do evento ao lado da roda, fim da run como relatório em papel e celular com menos rolagem.
escopo: ["prototype/styles/shinobi/arcade-run.css", "prototype/styles/index.css", "docs/visual/run-arcade.md", "docs/tarefas/arcade-run.md", "changelog.d/arcade-run.md"]
fora: ["src/**", "prototype/**/*.ts", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.map, roleta.event.summon, roleta.event.*, roleta.end:victory, roleta.end:defeat, roleta.end:infinite) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "a trilha continua anunciando ao leitor de tela o tipo de cada linha", "nenhuma informação some: o que sai da vista fica na Ficha ou na dica"]
agente: claude
aprovado: 2026-11-30
superficie: ["run-arcade", "componentes/roleta"]
---

# Run do Arcade: mapa, evento e fim

## Pedido
O usuário aprovou o piloto da run do Arcade (CSS injetado no UI Lab) e pediu para implementar essa parte. A trilha, o descanso e a loja da História e da Campanha ficam para outro contrato, com um piloto próprio.

## Plano
1. **`prototype/styles/shinobi/arcade-run.css`** (novo, importado no fim do `index.css`):
   - **Trilha** (`.rtrail`): os rótulos "Evento" e "Confronto" saem da vista, mas continuam para o leitor de tela (técnica `sr-only`). O nome do vilão ganha peso.
   - **Mapa** (desktop): o vilão fica grande no centro da cena da categoria. A coluna da Ficha mostra só o primeiro painel (ficha e atributos); os outros (relíquias e bolsa, técnicas, passivas) seguem no botão Ficha da barra.
   - **Evento** (desktop): com o resultado pronto, a roda fica à esquerda e o resultado num cartão de papel à direita, sem escurecer o palco, como na roleta de relíquia.
   - **Fim** (desktop): o bloco da esquerda vira um pergaminho, com o carimbo 勝/敗/報 grande e o título em letreiro.
   - **Celular**: no mapa do Arcade, os atributos e a passiva saem da vista (ficam na Ficha), para a próxima luta aparecer mais cedo.
   - Tudo por token, sem cor solta.
2. **`docs/visual/run-arcade.md`:** a composição nova.
3. **Changelog:** um fragmento.

## Fora do escopo
- A lógica e o HTML das telas.
- A luta.
- A História e a Campanha.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa, como nas tarefas visuais anteriores.

## Achados
