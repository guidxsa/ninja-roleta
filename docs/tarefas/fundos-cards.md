---
objetivo: Os quatro cards de caminho ganham os fundos ilustrados da opção B do estudo; a placa do título da Campanha segue o padrão do Arcade; os cards sem leque e a janela Classe aleatória ficam com composição acabada; e uma avaliação dos menus principais (harmonia, excesso de imagens, confusão visual) volta para o usuário decidir.
escopo: ["prototype/styles/**", "prototype/art.ts", "public/img/cenas/**", "docs/visual/menus.md", "docs/visual.md", "docs/tarefas/fundos-cards.md", "changelog.d/fundos-cards.md"]
fora: ["prototype/roleta/**", "prototype/jornada/**", "prototype/modeCard.ts", "prototype/gate.ts", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/img/ninja/**", "public/img/viloes/**", "public/img/jornada/**", "public/img/shinobi/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "os quatro cards com a arte B do par certo (Aventureiro e Ninja Experiente de cada modo), em WebP até 400 KB cada, com o assunto visível do celular ao widescreen", "placa da Campanha no mesmo lugar e no mesmo desenho da do Arcade (canto inferior esquerdo, ação à direita), nas duas lâminas", "cards sem miolo vazio depois da saída do leque, com o texto legível sobre a arte (contraste AA)", "janela Classe aleatória com o emblema do sorteio acabado", "card Bloqueado e lâmina de partida salva sem regressão", "fotos do UI Lab (scripts/revisar-visual.ts) de gate.home, jornada.story.pick, roleta.lobby, roleta.lobby:full, jornada.path.setup, jornada.path.setup:full, jornada.path.setup:saved, jornada.path.menu:locked e jornada.path.random em 360, 390, 768, 1024, 1280, 1440 e 1920 px, com e sem movimento, sem rolagem horizontal nem erro no console", "seção Avaliação neste contrato preenchida", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-04
---

# Fundos ilustrados dos cards e avaliação dos menus (arte)

## Pedido
Depois do estudo de fundos (opções A, B e C por card): "Arcade: gostei da arte B nos dois cards. Campanha: gostei de B nos dois cards; realocação do título para o mesmo padrão dos outros cards." E: "Queria uma avaliação de todos esses menus principais, se está harmônico, se não tem excesso de imagens, se tem alguma confusão visual. Utilize as skills necessárias."

## Contexto
- A estrutura entra antes, na tarefa [cards-sem-leque](cards-sem-leque.md) (Claude): os cards não têm mais o leque de retratos, o Ninja Experiente da Campanha perdeu o "+1 relíquia" e a janela Classe aleatória tem o emblema do sorteio com CSS mínimo.
- As artes escolhidas estão em `C:\Users\guird\worktrees\ninja-roleta\fundos-cards-estudo\dist-lab\estudo-fundos\` (1600 × 900): `arcade-aventureiro-b.webp` (mesa de sorteio), `arcade-experiente-b.webp` (sorteio proibido), `campanha-aventureiro-b.webp` (estrada das lanternas) e `campanha-experiente-b.webp` (desfiladeiro em tempestade).
- Hoje os fundos são gravuras em CSS: `.mode-cover-background[data-cover-mode='arcade'|'campaign']` (com `[data-expert]`) em `prototype/styles/shinobi/jornada-modos.css`.

## Briefing visual
1. **Fundos**: copiar as quatro artes B para `public/img/cenas/` (nome próprio, por exemplo `card-arcade.webp`, `card-arcade-experiente.webp`, `card-campanha.webp`, `card-campanha-experiente.webp`), otimizadas, e usá-las no lugar das gravuras, com foco por card para o celular. As gravuras em CSS saem. A lâmina de partida salva da Campanha usa o mesmo fundo do seu card.
2. **Placa da Campanha**: hoje a placa do Aventureiro fica centrada com a ação ao lado; levar ao padrão do Arcade (placa no canto inferior esquerdo, ação no inferior direito), nos dois cards e na lâmina de partida salva.
3. **Composição sem leque**: o card agora é arte + placa + ação (+ desempenho no Arcade). Garantir hierarquia, véu de leitura onde o texto pousa e a mesma altura nos quatro menus (regra da proporção áurea).
4. **Janela Classe aleatória**: acabar o emblema do sorteio (silhuetas com a interrogação) no alto da janela.
5. **Avaliação dos menus** (Início, Arcade, História e Campanha, celular e PC): usar o `impeccable` (crítica) e a `revisar-visual`, e responder: a composição está harmônica entre as quatro telas? Há excesso de imagens (painel, cards, retratos, ornamentos) disputando atenção? Há confusão visual (hierarquia, o que é clicável, textos repetidos, ornamentos sem função)? Escrever na seção **Avaliação** abaixo, com a tela, o problema, a foto e a sugestão. **Não implementar** o que a avaliação achar fora dos itens 1 a 4: o usuário decide depois.

Não mudam: `data-choice`, `data-cover`, `data-history`, `aria-disabled`, `data-campaign-cover`, `.mode-card--locked`, `.mode-cover-hit`, `.mode-cover-history`, `.mode-card--split`, `.campaign-continue-action`, `.sticky-cta`, `.primary`.

## Fora do escopo
- Texto, regras e a estrutura dos cards (tarefa cards-sem-leque).
- Os painéis das telas e os retratos dos personagens.

## Avaliação

## Achados
