---
objetivo: Telas da run da História e da Campanha mais claras - arte do arco no fundo das paradas, descanso com escolhas em papel, trilha com mais espaço para a arte e loja com o preço à vista sem repetir "Comprar" em cada linha.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/fold.ts", "prototype/styles/shinobi/jornada-run.css", "prototype/styles/index.css", "docs/visual/run-historia.md", "docs/visual/run-campanha.md", "docs/visual.md", "docs/tarefas/jornada-run.md", "changelog.d/jornada-run.md"]
fora: ["src/**", "prototype/roleta/**", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.trail, jornada.map, jornada.rest, jornada.treasure, jornada.story-relic, jornada.shop) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "a loja segue mostrando o preço de cada item e o motivo quando não dá para comprar", "o tipo de cada parada da trilha continua para o leitor de tela"]
agente: claude
aprovado: 2026-11-30
superficie: ["run-historia", "run-campanha"]
---

# Run da História e da Campanha: trilha, paradas e loja

## Pedido
Segunda parte do levantamento das telas da run, a que o CSS sozinho não resolvia. O usuário pediu para continuar ("Continue. Vou fazer uma revisão geral depois"): a aprovação vale pela mensagem dele, e a revisão é a dele, no fim.

## Plano
1. **Fundo das paradas** (`stageBg` em `prototype/jornada/index.ts`): descanso, tesouro, relíquia de história e escolha do chefe usam a arte do arco atual (`arcMedia`), como a trilha. Sem arte, fica o cenário desenhado de hoje. No desktop, o fundo fica mais visível (vinheta mais leve).
2. **Descanso** (`restStop`): as duas escolhas, Descansar e Treinar, vêm primeiro, como tiras de papel no estilo das opções da cena. O HUD da equipe fica embaixo, mais estreito.
3. **Trilha** (desktop): a lista fica mais estreita e a arte do arco ganha a largura. O tipo da parada ("Evento", "Elite") sai da vista e fica para o leitor de tela. A loja da coluna da esquerda começa minimizada na primeira visita (`fold.ts`); depois vale a escolha de quem joga, como já acontece.
4. **Loja** (`shopPanel`): o preço vai num chip ao lado do item, e o botão diz só "Comprar". "Esgotado" e "Já tem" continuam no botão.
5. **Docs:** `docs/visual/run-historia.md`, `docs/visual/run-campanha.md` e a Base, na parte da loja. Mais o fragmento do changelog.

## Fora do escopo
- O mapa da Campanha, que já está bom.
- A cena de evento.
- O combate.
- O fim da run.
- O Arcade.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa, como nas tarefas visuais anteriores.
- **Loja minimizada:** começa minimizada só na primeira visita, e a escolha de quem joga continua valendo.

## Achados
