---
objetivo: No PC, o perfil vira um selo de laca no pé da barra lateral, em todas as telas, que abre a janela da Ficha; a Ficha sai do painel do Portão.
escopo: ["prototype/gate.ts", "prototype/styles/shinobi/perfil-selo.css", "prototype/styles/shinobi/portao-home.css", "prototype/styles/index.css", "src/data/strings/ptBR.ts", "prototype/lab/scenarios/gate.ts", "docs/visual.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/tarefas/perfil-lateral.md", "changelog.d/perfil-lateral.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "prototype/jornada/**", "prototype/roleta/**", "prototype/registry.ts", "prototype/styles/tokens.css", "public/**", "scripts/**", "AGENTS.md", "DESIGN.md"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home, gate.home:full, gate.profile, roleta.lobby:full, jornada.story.pick:full) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "no PC, os cinco rostos do Monte Hokage livres no Portão", "o selo abre a janela da Ficha também com a partida em andamento, sem sair dela"]
agente: claude
aprovado: 2026-11-30
---

# Perfil no pé da barra lateral (PC)

## Pedido
O usuário perguntou se a Ficha estava num bom lugar, porque tampar o rosto da Hokage o incomodava. Pediu um piloto da recomendação e escolheu:
- no PC, o perfil no pé da barra lateral;
- o selo de laca, com o fundo chumbo da própria barra, filete dourado e topo vermelho, e o avatar num medalhão redondo (variante 3);
- no celular, a aba no alto continua como está.

A ideia de deixar o design mais moderno virou um estudo separado, que vem depois desta tarefa.

## Contexto
- **Hoje no PC:** a Ficha horizontal fica sobre o painel do Portão, no canto superior direito, e cobre o Minato e a Tsunade. Ela só existe no Portão (tarefa [portao-carrossel](portao-carrossel.md)).
- **No celular:** a aba do perfil abre a janela da Ficha (`openProfileDialog`), que é uma folha presa no pé da tela.
- **Na UI de jogo:** o perfil é moldura, não conteúdo. A barra lateral é a moldura comum a todas as telas do PC, e o pé dela está vazio.
- **Piloto no UI Lab** (CSS e JS injetados): com o selo, o painel fica livre em 1024 e 1440 px, e o selo segue no Arcade.

## Plano
1. **`gate.ts`, em `installSideNav`:** o selo entra no fim da `#side-nav`, com o avatar (`data-avatar-preview`, que a escolha do avatar já atualiza), o nome (`data-tab-name`, que a janela já sincroniza ao fechar) e o rótulo "Ficha".
   - O toque abre `openProfileDialog`, também durante a partida. A janela abre por cima e fecha voltando à tela, como as outras.
   - O selo atualiza o avatar e o nome sempre que a Ficha muda.
2. **Portão:** sai a `.ghome-ficha` (HTML e CSS). No celular nada muda: a aba continua no alto.
3. **`perfil-selo.css`** (novo):
   - placa reta em chumbo da barra, com filete dourado, topo vermelho e grão;
   - avatar em medalhão redondo, com aro dourado e anel vermelho;
   - nome em manuscrita, em até duas linhas, e o rótulo "Ficha" em `--font-hud`;
   - foco e hover com o dourado da navegação.
   - No PC, a janela da Ficha abre centralizada.
4. **Fechamento:** fotos nas seis larguras, com o Portão, o Arcade e a História no PC, a janela aberta e o celular sem mudança. Atualizar `docs/visual.md` (Portão, Ficha, Navegação compartilhada, Cena do Portão e monitor grande), `SCREEN_INVENTORY.md` e o fragmento do changelog.

## Fora do escopo
- A aba do celular.
- O conteúdo da Ficha e do Registro.
- As regras gerais de estilo (`AGENTS.md`, `DESIGN.md`) e o estudo de uma direção mais moderna.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa como nas tarefas anteriores.

## Achados
