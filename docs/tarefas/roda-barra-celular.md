---
objetivo: Duas correções pedidas pelo usuário - o toque ou clique na roda gira (as dicas da roda e da legenda só abrem passando o mouse, segurando o toque ou pelo foco do teclado) e, no celular, as ferramentas ficam à vista na faixa do alto, sem a alça, a folha nem o botão Menu.
escopo: ["prototype/wheel.ts", "prototype/tooltip.ts", "prototype/roleta/common.ts", "prototype/shell.ts", "prototype/index.html", "prototype/styles/**", "src/data/strings/ptBR.ts", "docs/visual/componentes/roleta.md", "docs/visual/menus.md", "docs/tarefas/roda-barra-celular.md", "changelog.d/roda-barra-celular.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "src/data/jornada/**", "prototype/jornada/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "na origem e nos eventos do Arcade, o toque ou clique na roda aciona o Girar (com o botão ainda disponível); depois do giro, nada acontece", "clique ou toque simples numa fatia ou numa linha da legenda não abre dica; passar o mouse, segurar o toque ou focar pelo teclado abre", "no celular (abaixo de 1024 px), a faixa do alto mostra Instantâneo, Animado, Som, Música e Registro, sem a alça de Konoha, a folha, o Fechar nem o Menu; no PC nada muda", "fotos do UI Lab (gate.home, roleta.lobby, roleta.origin, roleta.event.summon:level, roleta.map, jornada.trail) em 360, 390 e 768 px, sem rolagem horizontal nem erro no console"]
agente: claude
superficie: ["menus", "componentes/roleta"]
---

# Roda que gira no toque e barra do alto no celular

## Pedido
Correções que o usuário notou (02/12/2026), depois dos Menus:
- "Os cliques na roleta giram ela. Para a dica é necessário passar o mouse em cima ou segurar o touch. Os cliques nas legendas ainda habilitam as dicas."
- "A barra superior no modo telefone não ficou muito boa. Pode deixar os elementos dispostos naquele espaço superior mesmo, removendo as funções redundantes (menu e início), remova o menu na top bar."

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
   - nas telas de run, onde não há barra de baixo, fica só o ícone do Portão (sem a palavra "Menu"), à esquerda das ferramentas. Ver Decisões;
   - no PC nada muda.
4. **Docs:** `docs/visual/componentes/roleta.md` (o toque na roda gira; as dicas só com o mouse, segurando o toque ou pelo teclado) e a linha "Ferramentas" de `docs/visual/menus.md`. Fragmento `changelog.d/roda-barra-celular.md`.

## Fora do escopo
- A barra lateral e as ferramentas no PC, a barra de baixo e as outras dicas do jogo.
- A roda da luta e as roletas da História e da Campanha, que não usam `bigWheel`.

## Decisões para o usuário
- **Portão nas telas de run do celular:** nas telas de menu, o Menu é redundante com o Início da barra de baixo e sai. Nas telas de run (mapa, trilha, luta, eventos), o celular não tem barra de baixo, e no PC a barra lateral mantém o Início. Sem nenhum botão, o jogador só voltaria ao Portão abandonando a run. Por isso proponho deixar ali só o ícone do Portão, sem a palavra "Menu". Se preferir tirar também nas runs, diga antes de aprovar.

## Achados
