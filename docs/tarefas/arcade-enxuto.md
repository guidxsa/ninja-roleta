---
objetivo: Arcade mais enxuto - três toques por etapa fora da luta (o mapa já gira o evento e a vitória vira um espólio numa tela só), símbolos em traço nas estações do anel, a Ficha do ninja em duas páginas e o layout sem terceira coluna, com a ficha do vilão saindo do medalhão no PC.
escopo: ["prototype/roleta/**", "prototype/art.ts", "prototype/wheel.ts", "prototype/styles/**", "src/data/strings/roleta.ts", "src/data/strings/ptBR.ts", "prototype/lab/scenarios/roleta.ts", "tests/uilab.test.ts", "docs/roleta/run.md", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/visual.md", "docs/tarefas/arcade-enxuto.md", "changelog.d/arcade-enxuto.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/jornada/**", "scripts/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "numa etapa comum, sem sub-roda nem escolha de melhoria, são três toques fora da luta: Girar o evento, Lutar e abrir o baú do espólio, mais o Seguir", "as regras, os sorteios e as recompensas não mudam (mesma seed, mesmo resultado)", "as estações do anel usam os quatro símbolos em traço das categorias, no celular e no PC", "a Ficha do ninja tem o alto fixo e duas páginas (1: passivas e técnicas; 2: relíquias e bolsa), no painel do PC e na janela da Ficha no celular, e lembra a página aberta", "no PC, a tela da run tem duas zonas (Ficha e palco); a roda fica centrada no palco e não se move quando a ficha do vilão entra", "a ficha do vilão sai do medalhão a partir de 1280 px e vira a faixa do confronto entre 1024 e 1279 px; sem linha ligando o medalhão à ficha", "fotos do UI Lab (roleta.origin, roleta.map, roleta.map:fight, roleta.event.*, roleta.relic, roleta.levelup, roleta.notice, meta.sheet.roleta) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console"]
agente: claude
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-02
---

# Arcade mais enxuto: três toques por etapa, Ficha em páginas e palco sem terceira coluna

## Pedido
O usuário propôs (02/12/2026): "Andei pensando que na verdade o Arcade não precisa de tantos passos assim". Também pediu os símbolos das estações do anel no padrão das artes de perigo, a Ficha do ninja em duas páginas e a ficha do vilão só quando ele estiver disponível. No [estudo](https://claude.ai/artifact/V4DXak4tgDqiS9FoHvjAGa), escolheu:
- **Passos: B.** O mapa já gira o evento, e o espólio fica numa tela só: três toques por etapa, contra cinco hoje.
- **Estações: A.** Símbolos em traço a partir das artes de perigo.
- **Ficha em duas páginas:** "a Ficha do protagonista pode ser partida como uma parte 1 e parte 2. No mesmo campo ter uma opção de virar a página". O alto (retrato, nome, nível, vida, chakra, XP e atributos) fica em todas as páginas. A página 1 traz passivas e técnicas, e a página 2, relíquias e bolsa. Ele confirmou a divisão.
- **Layout F com a proposta G:** "O design do F até me agrada ... até para o jogo inteiro". Depois: "Gosto da opção G. Essa linha que aparece ligar o medalhão com a ficha parece meio feio. Mas o conceito foi aprovado."
- **Quem faz:** o Claude, inclusive o visual, como exceção pedida para o lote.

## Contexto
- O fluxo de hoje está em `prototype/roleta/run.ts`: mapa ("Seguir: evento pré-luta"), roda do evento, resultado ("Lutar" ou "Voltar ao mapa"), luta, telas de nível, baú da relíquia e "Continuar". As telas de nível e o baú estão em `screens/rewards.ts`.
- A tela da run no PC tem três colunas: a Ficha à esquerda (`pilotRunBar`), o centro e a ficha do vilão à direita (`pilotFoe`).
- Esta tarefa depende das correções de `docs/tarefas/roda-barra-celular.md`, que mexem no medalhão do mapa e no tamanho da roda. Ela começa depois que elas entrarem no staging.

## Plano
1. **Três toques por etapa** (só a apresentação; regras, sorteios e recompensas não mudam):
   - o botão principal do mapa passa a ser **Girar o evento**: a roda do evento entra no palco, no lugar do anel, e gira com esse toque;
   - o resultado do evento leva direto à luta (**Lutar**). O "Voltar ao mapa" sai;
   - as sub-rodas (invocação, treino, item) continuam como hoje, com o Continuar de cada resultado;
   - **Espólio:** depois da vitória, uma tela só. O baú abre com um toque, e a relíquia (ou o XP, sem relíquia), o XP da luta e o nível novo aparecem juntos. **Seguir** leva à etapa seguinte;
   - a escolha de melhoria de técnica, quando houver, continua como um passo próprio;
   - o baú do chefe (três medalhões) continua como está;
   - o Abandonar continua no mapa e na luta.
2. **Símbolos das estações:** quatro ícones novos no `ICONS` de `prototype/art.ts`, em traço 24 × 24 e `currentColor`, desenhados a partir das artes de `public/img/perigo/`. São um kunai (genin), dois kunai cruzados (chunin), uma shuriken com kunai (jounin) e uma shuriken rachada em chamas (chefe). As estações do anel usam esses ícones nos estados de hoje (vencida com o rosto do vilão, atual em vermelho, por vir em chumbo).
3. **Ficha em duas páginas:**
   - o alto fica fixo: retrato, nome, nível, vida, chakra, XP e atributos;
   - embaixo, duas abas, "1 · Técnicas" e "2 · Bolsa", e uma seta que vira a página;
   - a página 1 traz as passivas com a descrição e as técnicas com tipo, dano, acerto e custo; a página 2, as relíquias com o efeito e a bolsa;
   - vale no painel do PC e na janela da Ficha no celular. No celular, o arrastar para o lado também vira, e no teclado as setas;
   - a página aberta fica guardada no navegador (`localStorage`, com fallback);
   - no PC, o painel deixa de rolar.
4. **Palco sem terceira coluna (layout F), no PC:**
   - a tela da run fica com duas zonas, a Ficha à esquerda e o palco, que ocupa o resto da largura;
   - a roda, o anel e os avisos ficam centrados no palco e não se movem.
5. **A ficha do vilão sai do medalhão (proposta G):**
   - o vilão é sorteado no começo da etapa. Ao abrir a etapa (mapa com o evento), o medalhão bate o carimbo com o rosto dele, e a ficha desliza de dentro do medalhão até a margem direita do palco, em uma batida;
   - não há linha ligando o medalhão à ficha;
   - com menos movimento, a ficha só esmaece; no modo Instantâneo, já está lá;
   - a ficha fica até a luta. Na origem, no espólio e nos avisos não há ficha do vilão;
   - **entre 1024 e 1279 px**, a ficha vira a faixa do confronto no alto do palco: retrato, nome, elemento, vida, chakra e técnicas em chips, com a ficha inteira numa janela ao toque;
   - **no celular**, fica o que as correções já fazem: o retrato no medalhão e a ficha embaixo do anel.
6. **Docs:** `docs/roleta/run.md` (o fluxo da etapa: Girar o evento, Lutar, espólio), `docs/visual/run-arcade.md` (o palco em duas zonas, a ficha do vilão, as estações, a Ficha em páginas e o espólio) e `docs/visual/componentes/roleta.md` se a roda mudar de lugar. Fragmento `changelog.d/arcade-enxuto.md`.

## Fora do escopo
- A luta e o fim da run.
- A História e a Campanha: o layout F entra nelas nas tarefas delas, se o usuário confirmar depois de vê-lo no Arcade.
- Regras, números, sorteios e recompensas.

## Decisões para o usuário
- **Quando a ficha do vilão aparece:** no fluxo de hoje, o vilão já é sorteado no começo da etapa, antes do evento. Por isso a ficha entra ao abrir a etapa e fica durante o evento e a luta, e some na origem, no espólio e nos avisos. Se a intenção era mostrá-la só depois do evento pré-luta, diga antes de aprovar.
- **Espólio e melhoria:** a escolha de melhoria de técnica continua como tela própria, porque é uma decisão do jogador, e não só um resultado.

## Achados
- **Ficha sem rolar no PC, decidido na implementação:** a página 1 só cabe sem rolar se a descrição das passivas for para a dica em janelas de até 920 px de altura, e as técnicas ficarem numa linha. Com isso, não rola a partir de 1280 × 800. No piso (1024 × 720), o painel ainda rola uns 70 px por dentro.
- **Janela da Ficha no celular:** as barras de XP, vida e chakra encolhiam até sumir na janela da Ficha (itens de coluna flex sem `flex-shrink: 0`). Corrigido aqui, porque a Ficha em páginas mexe nessa janela.
- **A ficha do vilão e a faixa do confronto:** o vilão só existe nas telas do mapa e do evento, então é lá que ela aparece. Na luta, o layout da luta (fora do escopo) segue como está.
