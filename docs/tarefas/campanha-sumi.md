---
objetivo: Paradas, vitória e fim da run da Campanha na composição do Arcade (equipe fixa à esquerda, conteúdo solto no grafite), com uma pintura discreta em tinta sumi por tipo de tela.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/campaignPlate.ts", "prototype/jornada/mapTable.ts", "prototype/styles/jornada-run.css", "prototype/lab/scenarios/jornadaRun.ts", "public/img/shinobi/sumi-*.webp", "public/img/LEIAME.md", "tests/**", "docs/visual.md", "docs/visual/run-campanha.md", "docs/registro.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/tarefas/campanha-sumi.md", "changelog.d/**"]
fora: ["src/core/**", "src/state/**", "src/data/**", "prototype/jornada/battle.ts", "prototype/roleta/**"]
pronto: ["npm run check verde", "PC: equipe à esquerda, como no mapa, e o conteúdo solto, sem quadro nem placa, em todas as paradas, na vitória, nos avisos e no fim da run", "celular: conteúdo, barra da equipe e a pintura no rodapé", "uma pintura sumi por tipo de tela (descanso, vitória, derrota e nova tentativa, evento e desconhecido, relíquia e tesouro, estágio e ciclo)", "no descanso, Árvore, Moveset e Loja funcionam; nas outras, a equipe abre a Ficha só para consulta", "História sem mudança", "conferido no UI Lab a 360, 390, 1280 e 1440 px"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-10
---

# Paradas da Campanha com fundo em tinta sumi

## Pedido
Segundo PR da direção D, aprovada pelo usuário no estudo: "Gosto da ideia do D [...]. Uma personalização menos agressiva em cada tipo de tela seria uma boa também. Como artes simples compondo o fundo."

## Plano
1. `plateScreen` troca a arte do estágio e a placa pelo quadro com a equipe, o conteúdo e a pintura.
2. `campaignSidebar` e `runBar` ganham o modo só de consulta.
3. Tesouro e relíquia do chefe entram na mesma composição (só na Campanha).
4. CSS, fotos, contrato visual e fragmento.

## Fora do escopo
- Comprar e gastar pontos fora do descanso e do mapa: mudaria quando a run pode ser alterada.

## Achados
