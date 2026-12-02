---
objetivo: Correções do Arcade e da barra do alto pedidas pelo usuário - a roda gira no toque e as dicas da roda e da legenda só abrem com intenção; no celular, as ferramentas ficam à vista no alto, sem o Menu; rodas maiores; o símbolo do clã centrado no resultado da origem; e o círculo do mapa com o símbolo de perigo, e o vilão no celular quando o confronto estiver definido.
escopo: ["prototype/wheel.ts", "prototype/tooltip.ts", "prototype/roleta/common.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/art.ts", "prototype/shell.ts", "prototype/index.html", "prototype/styles/**", "src/data/strings/ptBR.ts", "docs/visual/componentes/roleta.md", "docs/visual/menus.md", "docs/visual/run-arcade.md", "docs/tarefas/roda-barra-celular.md", "changelog.d/roda-barra-celular.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "src/data/jornada/**", "prototype/jornada/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "na origem e nos eventos do Arcade, o toque ou clique na roda aciona o Girar (com o botão ainda disponível); depois do giro, nada acontece", "clique ou toque simples numa fatia ou numa linha da legenda não abre dica; passar o mouse, segurar o toque ou focar pelo teclado abre", "no celular (abaixo de 1024 px), a faixa do alto mostra Instantâneo, Animado, Som, Música e Registro, sem a alça de Konoha, a folha, o Fechar nem o Menu; no PC nada muda", "a roda das roletas do Arcade fica maior no celular e no PC, sem passar da altura da tela nem esconder o Girar", "o símbolo do clã fica centrado no medalhão do resultado da origem", "no mapa, o círculo mostra o símbolo de perigo da categoria em vez da arte do estágio, no celular e no PC; no celular, com o confronto definido, mostra o retrato do vilão", "fotos do UI Lab (gate.home, roleta.lobby, roleta.origin, roleta.event.summon:level, roleta.map, roleta.map:fight, jornada.trail) em 360, 390, 768, 1024, 1280 e 1440 px, sem rolagem horizontal nem erro no console"]
agente: claude
superficie: ["menus", "componentes/roleta"]
aprovado: 2026-12-02
---

# Roda que gira no toque e barra do alto no celular

## Pedido
Correções que o usuário notou (02/12/2026), depois dos Menus:
- "Os cliques na roleta giram ela. Para a dica é necessário passar o mouse em cima ou segurar o touch. Os cliques nas legendas ainda habilitam as dicas."
- "A barra superior no modo telefone não ficou muito boa. Pode deixar os elementos dispostos naquele espaço superior mesmo, removendo as funções redundantes (menu e início), remova o menu na top bar."
- Com fotos do celular: "As roletas em si parecem pequenas, tanto pro PC quanto pro celular. Esse ícone tá bugado, o que aparece quando sorteia o boneco inicial."
- "No modo arcade para celular não dá pra ter informações do adversário mais. Substitua essa arte de fundo que tinha de estágio pela do nível de enfrentamento (PC e celular). Quando o confronto estiver definido mostrar o vilão no centro da roleta como era antes (celular)."

## Contexto
- **Roda** (`prototype/wheel.ts`, `prototype/tooltip.ts`, `bigWheel` em `prototype/roleta/common.ts`):
  - no piloto, cada fatia e cada linha da legenda têm `data-tip`;
  - o `tooltip.ts` trata um clique simples num elemento informativo como "alternar a dica", e por isso tocar na fatia ou na legenda abre a dica;
  - só o botão **Girar** gira; a roda em si não responde ao toque.
- **Barra do alto no celular** (`prototype/index.html`, `prototype/shell.ts`, `shinobi/base.css`):
  - abaixo de 1024 px, um selo redondo com a folha de Konoha abre uma folha escurecida com o Menu (o botão do Portão), as ferramentas, o Registro e o Fechar;
  - a barra de baixo já tem Início e Registro nas telas de menu;
  - no PC, as ferramentas moram no pé da barra lateral e não há barra no alto.

## Plano
1. **A roda gira no toque:**
   - nas roletas do Arcade (`bigWheel`), o toque ou clique na roda aciona o mesmo **Girar**, enquanto ele estiver disponível. Depois do giro, a roda não responde;
   - o Enter e o espaço continuam no botão.
2. **Dicas da roda e da legenda só por intenção:**
   - as fatias e as linhas da legenda ganham uma marca (`data-tip-hold`);
   - o `tooltip.ts` deixa de alternar a dica no clique simples desses elementos. A dica abre passando o mouse, segurando o toque (420 ms) ou com o foco do teclado;
   - o realce mútuo de fatia e legenda continua;
   - as outras dicas do jogo não mudam.
3. **Barra do alto no celular:**
   - a faixa do alto (52 px) mostra direto as ferramentas: Instantâneo, Animado, Som, Música e Registro, à direita, com alvos de 44 px;
   - saem a alça redonda, a folha escurecida, o Fechar e o botão **Menu** (o do Portão);
   - o Menu sai em todas as telas, inclusive nas de run (decisão do usuário, abaixo);
   - no PC nada muda.
4. **Rodas maiores:** a roda das roletas do Arcade (origem, evento e sub-rodas) cresce.
   - No celular, ela ocupa quase toda a largura útil (de 59% para cerca de 86% da arena).
   - No PC, cresce pela altura e pela largura disponíveis, com um teto maior.
   - O Girar e a legenda continuam à vista sem rolar no PC.
5. **Símbolo do clã na origem:** o símbolo sorteado fica centrado no medalhão do resultado. Hoje ele sobe para o alto do círculo, como na foto do usuário.
6. **Círculo do mapa:**
   - antes do evento pré-luta, o círculo mostra o símbolo de perigo da categoria (`dangerArt`) no lugar da arte do estágio, no celular e no PC;
   - no celular, quando o confronto está definido, o círculo mostra o retrato do vilão, como era antes. É a informação do adversário que faltava no celular; a ficha com os números continua embaixo do anel. O usuário confirmou que é o círculo do meio do anel do mapa ("aquela que ficava com a arte no meio do medalhão mesmo");
   - no PC, a ficha do vilão já fica no painel da direita, e o círculo continua com o símbolo de perigo.
7. **Docs:** `docs/visual/componentes/roleta.md` (o toque na roda gira; as dicas só com o mouse, segurando o toque ou pelo teclado; a roda maior), a linha "Ferramentas" de `docs/visual/menus.md` e o círculo do mapa em `docs/visual/run-arcade.md`. Fragmento `changelog.d/roda-barra-celular.md`.

## Fora do escopo
- As ideias novas do usuário para o Arcade (menos passos, os símbolos das estações do anel, a Ficha em duas páginas, a ficha do vilão só quando disponível e o que ocupa a coluna da direita) ficam para um estudo e uma tarefa próprios, depois destas correções.
- A barra lateral e as ferramentas no PC, a barra de baixo e as outras dicas do jogo.
- A roda da luta e as roletas da História e da Campanha, que não usam `bigWheel`.
- A ficha do vilão nas telas de evento no celular (o retrato no círculo do mapa e a ficha embaixo do anel cobrem a informação, pelo pedido).

## Decisões para o usuário
- **Menu fora de todas as telas** (decisão do usuário, 02/12/2026): "acho que não precisa, pois na barra inferior já possui um atalho para voltar ao início". A barra de baixo aparece no Portão, nas telas de modo, na origem e na tela do nome. Nas telas de run do celular (mapa, trilha, luta, eventos), ela não aparece, e lá a volta ao Portão fica no Abandonar.

## Achados
