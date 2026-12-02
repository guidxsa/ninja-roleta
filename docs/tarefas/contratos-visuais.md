---
objetivo: Reescrever a direção visual em contratos por superfície (Base, Menus, Runs de cada modo, Combate e componentes), atualizada com os termos e as telas atuais do jogo, sem mudar nenhuma tela.
escopo: ["docs/visual.md", "docs/visual/**", "docs/README.md", "docs/registro.md", "docs/decisoes.md", "docs/base/perfil.md", "docs/jornada/*.md", "docs/tarefas/*.md", "public/img/LEIAME.md", "public/reserva/portao-pergaminhos/LEIAME.md", "docs/ui-lab/SCREEN_INVENTORY.md"]
fora: ["prototype/**", "src/**", "tests/**", "scripts/**", "AGENTS.md", "CLAUDE.md", ".claude/**", "docs/processo/**", "DESIGN.md"]
pronto: ["npm run check verde (inclui tests/docs-links.test.ts: nenhum link ou âncora quebrado)", "nenhum arquivo fora de docs/ e dos LEIAME de imagem no diff", "nenhuma regra vigente do docs/visual.md atual se perde: ou está num contrato, ou saiu por estar obsoleta, com a lista no resumo", "nos contratos, os modos são Arcade, História e Campanha; Roleta e Jornada só aparecem como nome de código ou de sistema; nada de Fácil, Médio, Difícil ou Hardcore; nada de histórico de versões"]
agente: claude
aprovado: 2026-11-30
---

# Contratos visuais por superfície

## Pedido
O usuário: "existem contratos que são muito diferentes. O contrato das telas de menu deve ter um padrão. O contrato da UI dentro da run deve ter um contrato, um para cada modo. A parte dos combates em si deve ter um contrato. [...] Tem telas específicas que exigem contratos próprios também. Como roletas, árvores de talento, movesets, etc."

Ele aprovou a divisão: Base, Menus, Run do Arcade, Run da História, Run da Campanha, Combate e um contrato por componente (Roleta, Árvore de talentos, Moveset e cartão de técnica, Livro Bingo, Minigames). O campo `superficie:` no modelo de tarefa fica para uma tarefa de processo depois desta (`feature/harness-superficies`).

## Contexto
- **Hoje:** o `docs/visual.md` (344 linhas) mistura a base comum com regras de cada parte.
- **Links que precisam continuar valendo:** o `AGENTS.md`, o `CLAUDE.md`, o código e a skill `novo-retrato` (processo) apontam para `docs/visual.md`. A skill aponta para a âncora `#ficha-de-estilo-dos-retratos`.
- **Ponte com o Impeccable:** ele já trabalha com um contexto por superfície ("surface brief"), e estes contratos passam a ser a fonte desse contexto.

## Plano
1. **Glossário no alto do `docs/visual.md`**, com os termos atuais:
   - **Modos:** Arcade, História e Campanha. O código chama de `roleta`, `story` e `path`.
   - **História e Campanha:** dividem o combate de equipe, a loja, as relíquias, as árvores e o save. "Jornada" fica só como nome de código desse sistema, não como modo.
   - **Caminhos:** Aventureiro e Ninja Experiente.
   - **Tema:** um só, Sumi.
2. **Reescrever com os termos atuais, conferindo nas telas (UI Lab) e no código.** As regras vigentes ficam. Saem:
   - o histórico de versões (que já vive no `registro.md` e no `CHANGELOG.md`);
   - telas e peças que não existem mais (por exemplo, Conquistas recentes no Início, Ficha compacta, quatro dificuldades, temas antigos);
   - descrições do que "foi" em vez do que "é".
3. **`docs/visual.md` vira a Base e o índice:**
   - princípios, cores, materiais, fundamentos, tipografia, acabamento, cartões, movimento, vagas de ilustração, locais, personagens e a ficha de estilo dos retratos (a âncora usada pela skill `novo-retrato` continua valendo), celular e desktop;
   - a tabela dos contratos de superfície, com o que cada um cobre, as telas e os cenários do UI Lab.
4. **`docs/visual/`, um contrato por superfície.** Cada um abre com finalidade e modo (Impeccable), identidade, o que herda da Base e o que pode quebrar, telas e cenários do UI Lab, peças que são contrato com o código e o que está em aberto:
   - **`menus.md`:** Portão, telas de modo, Registro, janelas de perfil e avatar, navegação, voltar e Esc, selo do perfil;
   - **`run-arcade.md`:** origem, mapa do ciclo, evento, recompensa e fim;
   - **`run-historia.md`:** trilha dos arcos, cena narrativa, quem aparece, dualidade Naruto e Sasuke;
   - **`run-campanha.md`:** mapa, loja, relíquias e paradas;
   - **`combate.md`:** luta do Arcade e combate de equipe, em seções;
   - **`componentes/`:** `roleta.md`, `arvore-talentos.md`, `moveset.md`, `livro-bingo.md` e `minigames.md`.
5. **Links:** atualizar os que apontam para âncoras que mudaram de arquivo. O `tests/docs-links.test.ts` confere.
6. **Registro:** uma linha no `docs/registro.md`. Não há fragmento do changelog, porque quem joga não nota.

## Fora do escopo
- Qualquer mudança de tela ou de regra de jogo.
- O estudo da direção "moderna".
- O campo `superficie:` (processo).
- O `DESIGN.md`.

## Decisões para o usuário
- **Seções mistas** (Acabamento, Cartões, Movimento, Fundamentos): ficam na Base como vocabulário comum. Cada contrato de superfície aponta para elas.
- **Campanha × Caminho Ninja:** nos contratos, o modo se chama Campanha, como na navegação e no card. Os textos do jogo ainda dizem "Caminho Ninja" em vários lugares (vitória, conquistas, recorde do infinito). Isso é um achado para outra tarefa; não se mexe aqui.

## Achados
- **Nome do modo no jogo:** os textos do jogo misturam "Campanha" (navegação, card, telas) e "Caminho Ninja" (`src/data/strings/jornada.ts`: vitória, conquistas, recorde do infinito, desbloqueios).
- **Rótulos antigos no jogo:** o Registro chama as relíquias de "Todas, Jornada, Roleta" e as conquistas de "Todas, Arcade, Jornada" (`src/data/strings/ptBR.ts`, `relicModes` e `achModes`). Os botões de perigo dizem "Abandonar jornada" e "Desistir da jornada" (`src/data/strings/jornada.ts`).
- **Termos antigos em outros docs:** `AGENTS.md` (processo), `docs/jornada/*.md` e `docs/roleta/*.md` seguem chamando os modos de Roleta, Jornada e Caminho Ninja.

