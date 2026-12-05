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

As fotos citadas ficam em `dist-lab/revisao/` do worktree (fora do git), geradas por `scripts/revisar-visual.ts`.

⚠️ DEGRADED: single-context (revisão individual no worktree delegado). O motor do Impeccable estava indisponível no sandbox. A avaliação usa o rubricário de crítica, as capturas do UI Lab e as verificações de layout e interação no Chromium.

Os quatro menus parecem partes do mesmo jogo. O painel apresenta o modo e a fileira de cards conduz à próxima escolha. As placas inclinadas, o chumbo e os carimbos ligam as telas mesmo quando as ilustrações mudam de estilo. No Arcade e na Campanha, o painel tem a cena mais ampla e os cards mostram um único assunto cada. O excesso de estímulos é localizado no Início e na História, onde uma capa clara ou muito detalhada pode chamar mais atenção que a escolha.

| Tela | O que aparece no celular e no PC | Sugestão para decisão | Fotos |
|---|---|---|---|
| Início | No celular, vê-se uma capa de cada vez e os pontos indicam quantas existem. No PC, a capa clara da História atrai o olhar antes do par mais escuro, e os títulos centrados parecem legendas. O painel ainda domina pela escala. | Testar um recorte menos fechado da História e um estado de foco comum que destaque a capa inteira. | 360 px (`gate.home--360--sumi-still.png`) · 1440 px (`gate.home--1440--sumi-still.png`) |
| Arcade | Os dados, o pergaminho e a bandeja retomam o tema do sorteio com menos detalhe que a roleta do painel. Os dois “Jogar” se entendem pela proximidade com o nome do caminho. O chip de desempenho, com ícone de relógio, pode parecer só informativo até receber foco ou hover. | Avaliar uma indicação curta de Histórico no chip para distinguir o atalho da ação de jogar. | 390 px (`roleta.lobby_full--390--sumi-still.png`) · 1440 px (`roleta.lobby_full--1440--sumi-still.png`) |
| História | É o menu mais carregado. O Time 7, os telhados e os rostos do monte competem no primeiro olhar. No card do Naruto, o título, os pontos e o ⓘ têm pesos parecidos para funções diferentes. O selo “Em breve” explica o estado do Sasuke. | Priorizar a indicação da ação principal e aproximar visualmente o ⓘ do título. Testar um corte dos cards que deixe mais espaço livre atrás da placa. | 360 px (`jornada.story.pick--360--sumi-still.png`) · 1440 px (`jornada.story.pick--1440--sumi-still.png`) |
| Campanha | A estrada iluminada e a ponte em tempestade distinguem os caminhos antes da leitura. “Escolher” e “Sortear” identificam gestos distintos. Com save, a face inicial ainda diz “Escolher” e dois pontos equivalem a um aviso discreto de que há outra face. Na janela, o emblema introduz o sorteio, os retratos identificam os resultados e a recompensa tem uma faixa própria, embora a relíquia apareça também no parágrafo. | Priorizar a descoberta de “Continuar” tornando a partida salva reconhecível pela primeira face. Numa revisão da janela, testar mencionar a recompensa uma só vez na faixa. | 390 px (`jornada.path.setup_full--390--sumi-still.png`) · 1920 px (`jornada.path.setup_full--1920--sumi-still.png`) · face inicial com save (`jornada.path.setup_saved--1440--sumi-still.png`) · partida salva (`jornada.path.setup_saved--1440--sumi-still.png`) · janela (`jornada.path.random--360--sumi-still.png`) |

**Prioridades sugeridas.** P2 para a retomada da Campanha e P2 para distinguir a ação principal e o ⓘ na História. Para quem volta a uma run curta no celular, a retomada precisa ser percebida antes da escolha de uma nova aventura. Para quem chega pela primeira vez como fã da obra, o Naruto é reconhecível de imediato, mas a diferença entre tocar na capa e tocar no ⓘ depende de explorar a tela. O jogador habitual do Arcade pode localizar as duas ações de jogar e só descobrir o atalho para o Histórico depois de passar pelo chip.

**Heurísticas de Nielsen.** 23/32 (bom) para os menus avaliados. Visibilidade do estado 3/4, linguagem do jogo 4/4, controle e saída 3/4, consistência 3/4, prevenção de erros 3/4, reconhecimento 2/4, hierarquia visual 3/4 e ajuda contextual 2/4. Flexibilidade avançada tem aplicação limitada às telas de entrada e recuperação de erros exige fluxos além dos cenários avaliados. As decisões principais cabem em grupos de dois ou três. O excesso está nas rotas concorrentes entre a capa, os pontos e o ⓘ, e na informação escondida atrás dos pontos da partida salva. Na sequência, a arte cria a expectativa, as placas localizam a escolha e a ação encerra a tela. A retomada perde visibilidade justamente antes dessa ação.

**Conferência visual.** Os nove cenários foram fotografados em 360, 390, 768, 1024, 1280, 1440 e 1920 px, em grafite, com Animado e com preferência por menos movimento. A série de 126 capturas inclui a face salva aberta, o card Bloqueado e as duas janelas de classe, com zero ocorrências de rolagem horizontal e zero erros de console. O roteiro padrão do projeto gera as seis primeiras larguras. A série complementar inclui 1920 px e tira a barra de diagnóstico do Lab da frente dos cards. As placas opacas dão 12,97:1 entre texto e fundo, e os chips e o progresso usam 15,02:1 com o mesmo marfim sobre chumbo mais escuro. Os quatro WebPs aprovados foram copiados sem recompressão (em bytes: 189.384, 159.868, 195.904 e 165.318, na ordem Arcade Aventureiro, Arcade Ninja Experiente, Campanha Aventureiro e Campanha Ninja Experiente).

O protótipo também foi conferido com um save Ninja Experiente em cinco janelas, incluindo 1024 × 620 (`campanha-save-experiente--1024x620.png`), onde capítulo e progresso dividem o topo para liberar espaço para a placa e a ação.

## Achados

- Portão e História apresentam as placas centralizadas, embora [Menus](../visual/menus.md#título-dos-cards) especifique o pé esquerdo. Isso é visível nas fotos de 360 e 1440 px acima. A consulta de duplicatas no GitHub retornou vazia para esse caso. A ferramenta de criação da issue exigiu uma aprovação indisponível na sessão delegada.
