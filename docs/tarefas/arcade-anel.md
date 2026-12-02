---
objetivo: Quarta rodada do Arcade fora do combate - roleta sozinha (sem anel), mapa em anel com pontos de evento e o círculo cheio da arte do estágio ou do vilão, fichas completas em espelho no PC sem cartão fantasma, nada que avance sozinho, relíquia revelada num medalhão sem roda, roda e legenda que se apontam sem linha, ícones visíveis e a barra de ferramentas sem cobrir a tela.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/roleta/screens/rewards.ts", "prototype/wheel.ts", "prototype/tooltip.ts", "prototype/art.ts", "prototype/shell.ts", "prototype/styles/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/visual/menus.md", "docs/tarefas/arcade-anel.md", "changelog.d/arcade-anel.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.origin, roleta.map, roleta.map:boss, roleta.map:fight, roleta.event.akatsuki, roleta.event.training, roleta.event.jokenpo, roleta.relic, roleta.levelup, roleta.notice) em 360, 390, 768, 1024, 1280 e 1440 px, sem rolagem horizontal nem erro no console", "nas telas de roleta, nenhum anel de estações em volta da roda", "no mapa, um ponto de evento entre cada luta; o círculo cheio com a arte do estágio antes do evento e com o retrato do vilão na hora do confronto", "nenhuma ficha vazia ou silhueta no lugar de conteúdo", "depois de cada giro, nada troca de tela sem um toque, fora do modo Instantâneo", "a relíquia aparece sem nenhuma roda", "nenhuma linha ligando a dica ao item; fatia e legenda se acendem juntas", "a barra de ferramentas aberta não cobre o conteúdo sem um fundo escurecido e um Fechar", "a luta do Arcade não muda"]
agente: claude
superficie: ["run-arcade", "componentes/roleta", "menus"]
aprovado: 2026-12-01
---

# Arcade, 4ª rodada: o anel do mapa e as fichas do duelo

## Pedido
Depois de testar o staging (#162) no celular, o usuário apontou:
- a relíquia ainda com a tela antiga;
- a barra escondida de cima (com a folha de Konoha) cobrindo conteúdo;
- o mapa e o subir de nível quebrando a formatação;
- o sorteio da relíquia deve ser implícito;
- dica e legenda devem se apontar, sem a linha;
- telas que avançam sozinhas;
- o ícone do jinchuuriki camuflado na fatia;
- a ficha do duelo boa, mas pouco elaborada;
- o meio mal preenchido fora das roletas;
- a faixa do alto fraca;
- os cartões fantasma.

Ele pediu a revisão pelo Impeccable e que o próprio Claude fizesse a tarefa ("Faça essa tarefa pelo próprio Claude e me apresente o layout proposto"). Depois do teste no celular, acrescentou: "parar com o arco em volta da roleta de eventos, tem que manter só ela"; "adicionar os minipontos entre os enfrentamentos com os eventos de pré-luta"; "durante esses eventos de pré-luta, o círculo deve ser totalmente preenchido por dentro pela imagem respectiva do estágio. Quando chegar a hora do confronto, deve ser preenchido completamente pela arte do vilão". Aprovou a [proposta](https://claude.ai/artifact/CgfqwtQ3ZBaUCnSYkpzEJV) com: "Aprovado, sem raridade".

## Contexto
- Revisão do Impeccable (dupla, 01/12/2026): 20/40 nas heurísticas de Nielsen.
  - Controle (1): avanço automático em `revealPilotWinner` e `bigWheel`.
  - Consistência (1): relíquia na tela antiga, `relicRewardScreen`.
  - Confirmados todos os pontos do usuário, mais: "Ficha" duas vezes no PC, o cadeado sem nome, o Abandonar logo abaixo do Seguir.
- Decisões 56 e 57 de `docs/decisoes.md`: chumbo, dourado e vermelho; roda só de ícones; sem números de chance; só o Instantâneo pula animação.

## Plano
1. **Roleta sozinha**: nas telas de roleta (evento, sub-rodas, origem) não há anel de estações em volta da roda. O anel fica no mapa.
2. **Nada avança sozinho**: depois de cada giro, o que saiu fica no centro com um botão Continuar; a próxima roda ou a próxima tela só entra com o toque. O modo Instantâneo continua direto.
3. **Relíquia sem roda**: a relíquia (e a raridade) é sorteada escondida, pela mesma regra de hoje (`rollRelicReward`), e aparece num medalhão de chumbo e dourado, com a raridade no aro, no lugar da roda. A tela segue o piloto (barra de run, duelo no PC), sem o fundo de cena cheia nem o papel claro.
4. **Roda e legenda se apontam**: tocar ou passar o mouse numa fatia acende a linha da legenda, e o contrário; sem o traço da ramificação. Ícones das fatias claros com contorno escuro (contraste com a fatia).
5. **Mapa do ciclo**: o anel tem as seis lutas e, entre elas, um ponto de evento pré-luta (feito, atual, por vir). Antes do evento, o círculo fica cheio com a arte do estágio; na hora do confronto, com o retrato do vilão (enquadrado no rosto). A faixa de etapas do alto sai no PC; o anel vai para o centro.
6. **PC: fichas em espelho e sem fantasma**:
   - **ninja**: retrato, clã, nível e XP, vida e chakra, passiva, técnicas e relíquias;
   - **vilão**: retrato, categoria, elemento, vida, técnicas e resistências;
   - a ficha só aparece com conteúdo: na origem, a do ninja entra quando o clã sai, e não há silhueta; no nível e no aviso de ciclo, a do vilão sai;
   - um botão Ficha só.
7. **Celular**: o botão principal numa faixa fixa embaixo; o Abandonar separado e discreto.
8. **Barra de ferramentas**: aberta, vira uma folha sobre um fundo escurecido, com Fechar, sem cobrir o conteúdo por baixo sem aviso.
9. **Docs**: `docs/visual/run-arcade.md`, `docs/visual/componentes/roleta.md` e `docs/visual/menus.md` (barra de ferramentas). Fragmento `changelog.d/arcade-anel.md`.

## Fora do escopo
- A luta, o fim da run, o lobby e o baú do chefe.
- História, Campanha e a Base do guia.
- Arte nova de vilão em tamanho grande.

## Decisões para o usuário
- **Agente**: Claude, por pedido do usuário (a área visual é do Codex pelo `AGENTS.md`).
- **Retrato do vilão no círculo**: os retratos têm 256 px; no círculo grande ficam suaves. Arte maior fica para depois, se ele quiser.

## Achados
