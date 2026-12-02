---
objetivo: Quinta rodada do Arcade - a arte de nível de perigo (B, lâminas cruzadas) no centro do anel na hora do confronto, a ajuda de volta na roleta (fatia e legenda, sem linha, com a descrição), as fichas do ninja e do vilão completas no card do PC sem janelas de Ficha e Bolsa, as relíquias da ficha corrigidas, e os ajustes do jogo na barra lateral do PC e num selo redondo no celular.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/roleta/screens/rewards.ts", "prototype/wheel.ts", "prototype/tooltip.ts", "prototype/art.ts", "prototype/shell.ts", "prototype/gate.ts", "prototype/index.html", "prototype/styles/**", "public/img/perigo/**", "public/reserva/perigo-opcoes/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/visual/menus.md", "docs/visual.md", "docs/tarefas/arcade-fichas.md", "changelog.d/arcade-fichas.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.origin, roleta.map, roleta.map:fight, roleta.map:boss, roleta.event.akatsuki, roleta.event.training, roleta.relic, roleta.levelup, meta.sheet.roleta, gate.home) em 360, 390, 768, 1024, 1280 e 1440 px, sem rolagem horizontal nem erro no console", "na hora do confronto, o círculo do mapa mostra a arte de perigo da categoria", "fatia e legenda da roleta abrem a ajuda sem linha; a legenda mostra a descrição de cada opção que tiver", "no PC, a ficha do ninja e a do vilão ocupam o card inteiro e não há botão de abrir Ficha ou Bolsa nas telas do Arcade", "as relíquias aparecem na ficha completa", "no PC não há a aba de cima: os ajustes ficam no pé da barra lateral; no celular, um selo redondo no canto abre a folha de ajustes"]
agente: claude
superficie: ["run-arcade", "componentes/roleta", "menus"]
aprovado: 2026-12-01
---

# Arcade, 5ª rodada: arte de perigo, fichas completas e ajustes

## Pedido
Testando o PC depois do #163, o usuário pediu:
- a ajuda de volta nos elementos da roleta, sem as linhas, e a descrição a partir da legenda;
- trocar o retrato do vilão no centro do anel por artes de nível de perigo;
- fichas do ninja e do vilão que aproveitem o card inteiro, com mais informação;
- consertar a parte de relíquias na ficha;
- no PC, mostrar tudo na tela, sem botões de abrir a Ficha e a Bolsa.

Para a arte, escolheu a **B, Lâminas cruzadas**, entre as três opções geradas pelo Codex: "pode deixar registrado esses modelos em algum lugar mas vamos de B". Para a aba de cima, escolheu "1 no PC, 2 no celular": os ajustes no pé da barra lateral do PC e um selo redondo no canto do celular.

## Contexto
- O círculo do mapa (`pilotArena`, `phase: 'foe'`) usa hoje o retrato do vilão de 256 px, que fica suave em tamanho grande.
- A ajuda da roda saiu na 4ª rodada (fatias sem `data-tip`; a legenda só com `detail`, que quase nenhuma roleta passa).
- Na ficha completa (`sheetParts`), a seção de relíquias não aparece nem num ninja de nível 6 no cenário `roleta.map:boss`.
- A aba de cima (`installHeaderGrip` em `prototype/shell.ts`, `#top-tools` em `prototype/index.html`) é uma lingueta no meio do topo que cobre títulos ao rolar.

## Plano
1. **Arte de perigo**: as quatro imagens da direção B em `public/img/perigo/{genin,chunin,jounin,chefe}.webp`. Na hora do confronto, o círculo do mapa mostra a da categoria da luta, no lugar do retrato do vilão. As três direções ficam registradas em `public/reserva/perigo-opcoes/` com um `LEIAME.md`, fora do build.
2. **Ajuda na roleta**: fatia e legenda abrem a ajuda (sem linha) e continuam se acendendo juntas. Cada roleta passa a descrição das opções que têm uma: eventos, itens, treino, Akatsuki, guru, invocação, linhagem e elemento na origem.
3. **Fichas completas no PC** (1024 px ou mais):
   - **ninja**: retrato, nome, nível e XP, vida e chakra, atributos, passivas com a descrição, técnicas com tipo, dano, acerto e custo, relíquias com o efeito e a bolsa, tudo no card, rolando por dentro se faltar altura;
   - **vilão**: o mesmo, com passivas, técnicas e resistências;
   - sem os botões de abrir Ficha e Bolsa no PC, porque tudo já está na tela. O celular continua com a Ficha.
4. **Relíquias na ficha**: achar por que a seção some na ficha completa e corrigir.
5. **Ajustes do jogo**:
   - **PC**: Instantâneo, Animado, Som e Música num grupo no pé da barra lateral, acima do selo do perfil, e a aba de cima some;
   - **celular**: um selo redondo com a folha de Konoha no canto superior direito abre a folha de ajustes com o fundo escurecido.
6. **Docs**: `docs/visual/run-arcade.md`, `docs/visual/componentes/roleta.md`, `docs/visual/menus.md` e `docs/visual.md` (vaga das artes de perigo). Fragmento `changelog.d/arcade-fichas.md`.

## Fora do escopo
- A luta, o fim da run, o lobby e o baú.
- História, Campanha e a Base do guia.

## Decisões para o usuário
- **Agente**: Claude, como na rodada anterior, por pedido do usuário.

## Achados
