---
objetivo: Terceira rodada do piloto do Arcade - a roda só com ícones e sem números de chance, uma roda por vez (a nova substitui a anterior, depois de mostrar o que saiu), sem peças batendo na roda, animações que só pulam no modo Instantâneo e a identidade circular no celular e a composição de duelo no PC.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/roleta/screens/rewards.ts", "prototype/wheel.ts", "prototype/wheelLabel.ts", "prototype/tooltip.ts", "prototype/art.ts", "prototype/styles/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/tarefas/arcade-circular.md", "changelog.d/arcade-circular.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "docs/visual.md", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.map, roleta.map:boss, roleta.event.akatsuki, roleta.event.training, roleta.event.item, roleta.event.summon, roleta.event.jokenpo, roleta.origin, roleta.origin:expert, roleta.levelup, roleta.upgrade, roleta.notice) em 360, 390, 768, 1024, 1280 e 1440 px, antes, durante e depois do giro, sem rolagem horizontal nem erro no console", "nenhum texto dentro da roda", "nenhum número de chance na tela (nem na legenda nem na dica)", "nunca duas rodas na tela ao mesmo tempo; entre a roda e a sub-roda aparece o que saiu", "o ponteiro, o botão Girar e as estações do anel não se sobrepõem em nenhuma largura", "com o Instantâneo desligado, a roda gira e as trocas animam mesmo com reduzir movimento do sistema ligado", "no PC (1024 px ou mais), o ninja e o vilão frente a frente com a roda no meio, sem rolagem a 1280×720", "a luta do Arcade não muda"]
agente: codex
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-01
---

# Piloto do Arcade, 3ª rodada: a roda só de ícones, a identidade circular no celular e o duelo no PC

## Pedido
Depois da 2ª rodada (#161), o usuário disse:
- "não coloque texto na roleta";
- "não coloque as roletas sobrepostas, substitua a roleta quando for necessário";
- "a identidade visual do modo mobile ser em torno dessa roleta com fundo temático parece interessante. Mas para o PC não parece muito bom, explora outras opções";
- "toda a identidade visual para o mobile deve passar por esse sentido de formato circular";
- "alguns elementos parecem estar dando algum problema visual ao interagir na roleta";
- "não skip animações automaticamente sem o modo instantâneo estar ligado";
- "não demonstrar os números de probabilidade".

Do [estudo do PC](https://claude.ai/artifact/BumvJ6wWpDo6888jd9W1TZ), ele escolheu a **opção A, Duelo**: "a escolha A vale a tentativa".

## Contexto (reproduzido pelo Claude no UI Lab, 01/12/2026)
- A roda tem o nome escrito nas fatias, que gira junto e fica de ponta-cabeça durante o giro.
- A legenda e a dica mostram a chance em porcentagem.
- Entre a roda do evento e a sub-roda (por exemplo, Treino → Destaque do treino), a segunda entra direto, sem mostrar o que saiu na primeira.
- O ponteiro (kunai) fica em cima da estação 1 do anel, e o botão Girar cobre a estação de baixo.
- Com "reduzir movimento" ligado no sistema, a roda para direto no resultado mesmo sem o Instantâneo (`pace.wheel()` e `prefersStill()` em `prototype/roleta/common.ts`; `spinTo` em `prototype/wheel.ts`).
- No PC, a identidade circular em volta da roda não funcionou para o usuário; a composição nova é o duelo (item 6 do plano). Os retratos do jogo são bustos quadrados de 256 px (`public/img/ninja`, `public/img/viloes`).

## Plano
1. **Roda só de ícones** (todas as larguras):
   - nenhum texto dentro da roda: cada fatia mostra só o ícone, grande e centrado na fatia, em pé (o ícone não fica de ponta-cabeça depois que a roda para);
   - a legenda mostra ícone e nome, na ordem e na cor das fatias; ela é o único lugar do nome;
   - **sem números de chance** em lugar nenhum (legenda, dica, ramificação). O tamanho da fatia continua proporcional à chance, que é o que mostra quem tem mais chance;
   - a fatia que saiu se destaca (contorno dourado e a legenda marcada); as outras escurecem um pouco, sem sumir.
2. **Uma roda por vez**:
   - nunca duas rodas na tela; a sub-roda substitui a roda anterior no mesmo lugar;
   - entre as duas, o que saiu aparece por um momento no centro (ícone grande e o nome da fatia), e depois a próxima roda entra;
   - o resultado final substitui a última roda (como na 2ª rodada).
3. **Animações só pulam no Instantâneo**:
   - com o Instantâneo desligado, a roda sempre gira, e as trocas (roda sai, resultado entra, próxima roda entra) sempre animam, mesmo com "reduzir movimento" ligado no sistema;
   - com "reduzir movimento", o giro fica mais curto e sem o balanço do fim, e as trocas viram um esmaecer simples, sem deslocamento; nada pisca e nada essencial depende do movimento;
   - com o Instantâneo ligado, tudo continua direto, como hoje.
4. **Nada bate na roda**: o ponteiro, o botão Girar, a legenda e as estações do anel ficam cada um no seu espaço, sem sobreposição, em todas as larguras. Revise os estados de hover, toque e foco na roda e na legenda (a ramificação não pode abrir por cima da roda nem do Girar).
5. **Identidade circular no celular e no tablet** (abaixo de 1024 px):
   - a composição gira em torno do círculo: a roda com o fundo temático do tipo de roleta, o anel do ciclo, e as outras peças da tela seguindo a forma circular (botões de ação em forma de selo redondo ou pílula ligada ao círculo, a legenda num arco ou em fichas redondas, o resultado num medalhão, os avisos com o carimbo em círculo, a barra de run com o retrato em círculo e as barras de vida e chakra em arco ou anel);
   - o mapa do ciclo no celular segue o anel com o vilão no centro, como hoje, com as peças da tela no mesmo sentido circular;
   - a ramificação no celular desce do item como hoje, sem cobrir a ação principal.
6. **Duelo no PC** (1024 px ou mais; evento pré-luta, mapa do ciclo, origem e os avisos de nível, melhoria e ciclo):
   - o **ninja à esquerda** e o **vilão da próxima luta à direita**, grandes, frente a frente, cada um numa moldura alta estilizada (chumbo com filete dourado do lado do ninja e vermelho do lado do vilão). Para esta tentativa, sem arte nova: o retrato atual (busto) vai no alto da moldura, e embaixo dele entram o nome, a vida e o chakra, a passiva e as técnicas (no ninja) e o elemento, os números principais e as técnicas (no vilão), com a ramificação nos itens;
   - **no meio, entre os dois**, a roda, sozinha, com a legenda embaixo; quando sai o resultado, ele toma o lugar da roda no meio, e o que mudou aponta para o lado de quem mudou (por exemplo, "+3 de taijutsu" com um traço até o ninja);
   - o **ciclo de seis lutas** numa faixa no alto, de ponta a ponta, com as estações do anel do celular em linha (a vencida em dourado, a atual em vermelho, o chefe maior); no PC, a barra de run vira essa faixa mais o painel do ninja;
   - **mapa do ciclo**: o mesmo duelo, e no meio, no lugar da roda, a próxima luta (categoria, o que se ganha) e o botão Seguir ou Lutar; o Abandonar embaixo;
   - **origem**: à esquerda, o ninja que está sendo sorteado (a silhueta até o clã sair, depois o retrato); à direita, no lugar do vilão, o clã sorteado (símbolo e passiva); a roda no meio;
   - **avisos**: o duelo continua, e o aviso (carimbo, título, o que mudou) toma o meio;
   - nada de painel de conteúdo dividindo o meio com a roda; a tela usa a largura toda, sem rolagem a 1280×720.
7. **Docs**: `docs/visual/run-arcade.md` (identidade circular no celular, uma roda por vez, avisos) e `docs/visual/componentes/roleta.md` (roda só de ícones, sem números de chance, animação só pula no Instantâneo, o que vale com reduzir movimento). Fragmento `changelog.d/arcade-circular.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga** este contrato e o item 56 de `docs/decisoes.md` (chumbo, dourado e vermelho, sem papel claro). Do resto da Base valem tokens, foco visível, alvos de toque de 44 px, "Cada peça no seu espaço" e contraste AA. Este contrato muda duas regras do contrato da roda (`componentes/roleta.md`): as chances deixam de aparecer em número, e "menos movimento" deixa de pular o giro.
- **Celular e PC são pares**: abaixo de 1024 px vale a identidade circular (item 5); a partir de 1024 px, o duelo (item 6). As regras da roda (itens 1 a 4) valem nos dois.
- **Não mudam** (contrato com o código): `.rwheel`, `.rmap`, `.rtrail`, `#slot`, `#detail`, `#hud`, `#cta`, `[data-detail]`, `.result-card`, `.sticky-cta`, `data-tip`, as classes que `prototype/wheel.ts` e `wheelLabel.ts` consultam, o botão Girar e todos os `data-choice`, `data-sheet` e `data-opt`.
- Não mexa na luta, no fim da run, no lobby nem nos textos (`src/data/strings/**`).

## Fora do escopo
- O resto do Arcade, a luta, a Base do guia, a História, a Campanha e os menus.

## Decisões para o usuário
- **Sem números de chance** e **giro mesmo com reduzir movimento** (decisões do usuário, 01/12/2026): o Claude registra em `docs/decisoes.md` no commit desta tarefa, junto com a ressalva de acessibilidade (o giro com reduzir movimento fica curto e sem balanço).
- **Agente:** o Codex faz também o TS das telas do Arcade, por pedido do usuário.

## Achados
