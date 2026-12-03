---
objetivo: Reescrever a Base visual a partir do piloto do Arcade - interface em chumbo, papel só como objeto do mundo e uma forma por modo - e pôr os tokens comuns no lugar, sem mudar nenhuma tela.
escopo: ["docs/visual.md", "docs/visual/**", "DESIGN.md", "PRODUCT.md", ".impeccable/design.json", "prototype/styles/shinobi/base.css", "prototype/styles/shinobi/arcade-piloto.css", "prototype/styles/shinobi/arcade-run.css", "docs/tarefas/base-chumbo.md"]
fora: ["src/**", "prototype/**/*.ts", "prototype/lab/**", "scripts/**", "tests/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "a Base (docs/visual.md) não prescreve mais papel claro para interface: Materiais, Identidade por modo, Tipografia e ornamentos, Cartões e Acabamento reescritos", "DESIGN.md e .impeccable/design.json dizem o mesmo que a Base", "tokens comuns do chumbo e das formas no base.css, e o piloto do Arcade lendo deles", "fotos do UI Lab do Arcade (roleta.origin, roleta.map, roleta.event.summon:level, roleta.relic, roleta.notice) iguais antes e depois, em 390 e 1440 px", "item 56 do decisoes.md atualizado e entrada no registro"]
agente: claude
superficie: base
aprovado: 2026-12-02
---

# Base nova: chumbo, papel só como objeto, forma por modo

## Pedido
Primeira tarefa do lote "identidade em todas as telas" ([estudo](https://claude.ai/artifact/KDM2gnM7sxCoMn5Wmwxfwj)). O usuário respondeu (02/12/2026): "B, B, e faz você mesmo aqui na nuvem".
- **Papel, opção B:** a interface é toda em chumbo, a cena narrativa inclusive. O papel só aparece onde é um objeto do mundo: a carta do mapa, a árvore pintada, o Livro Bingo, a ficha de cartaz.
- **Modo, opção B:** a mesma paleta em todos os modos, e cada modo com uma forma: o anel no Arcade, o requadro de mangá na História e o losango de carta na Campanha.
- **Quem faz:** o Claude, aqui na nuvem, também a parte visual, como exceção à área do Codex durante o lote.

## Contexto
- `docs/decisoes.md`, item 56: a identidade nova está decidida, e falta rever a Base depois do piloto. O piloto do Arcade saiu na v0.97.0.
- `docs/visual.md` ainda tem a tabela de materiais com papel, noite e laca, e a cor por modo (ameixa, cores do arco, verde). O `DESIGN.md` ainda descreve a "mesa de escriba em papel", e o `.impeccable/design.json` também.
- Os tokens do piloto são locais (`--pilot-*` em `shinobi/arcade-piloto.css`): fundo, painel, placa, filete e os recortes (placa, aba). As outras superfícies vão precisar deles.

## Plano
1. **`docs/visual.md` (a Base):**
   - **Materiais:** o chumbo vira o material da interface, em três níveis (fundo, painel, placa), com filete dourado para destaque e conquista e vermelho para ação e perigo. O papel fica só para **objetos do mundo**, com a lista fechada e a regra "se não é objeto, é chumbo". A noite segue como palco das artes.
   - **Identidade por modo:** a linha "Cor do modo" vira "Forma do modo" (anel, requadro de mangá, losango de carta), com onde cada forma aparece (estação, card, selo, foco). A cor do modo fica só na arte.
   - **Tipografia e ornamentos:** a manuscrita e o pergaminho rasgado saem da interface e ficam nos objetos de papel. A nuvem e a faixa de pergaminho ficam só como arte.
   - **Cartões e peças comuns:** placa de chumbo chanfrada com filete; a forma muda com o tipo (vilão, técnica, relíquia, resultado) e com o modo; a loja, a trilha e o relatório de missão sem papel.
   - **Acabamento e Movimento:** a sombra dura e o carimbo continuam. A faixa "O que mudou" deixa de ser etiqueta de papel.
   - **Transição:** uma nota diz que as superfícies ainda em papel mudam uma por tarefa neste lote, e o contrato de cada uma vale até a sua vez.
2. **Contratos de `docs/visual/`:** só o mínimo para não contradizer a Base (o "Herda da Base" e as frases que citam papel como regra), com a marca "a converter neste lote". O desenho novo de cada superfície fica para a tarefa dela.
3. **`DESIGN.md`, `PRODUCT.md` (se citar papel) e `.impeccable/design.json`:** reescritos para a identidade em chumbo, com os nomes dos tokens novos.
4. **Tokens** em `shinobi/base.css`: os níveis de chumbo, o filete e os recortes comuns (placa, aba, chanfro) com nomes neutros, e as formas dos modos (`--forma-arcade`, `--forma-historia`, `--forma-campanha`). O piloto passa a ler deles (`--pilot-*` apontando para os comuns), **sem nenhuma mudança visível**: conferir com fotos antes e depois.
5. `docs/decisoes.md` (item 56: Base revista e o que falta, superfície por superfície) e uma entrada curta no `docs/registro.md`.

## Fora do escopo
- Converter qualquer tela (Arcade restante, Menus, História, Campanha, componentes): uma tarefa por superfície, depois desta.
- O combate, que será reformulado depois.
- Textos do jogo, regras e números.
- Sem fragmento de changelog: quem joga não nota nada nesta tarefa.

## Decisões para o usuário
- **Exceção de agente:** o Claude faz o visual neste lote, por pedido do usuário. Fica registrado no `docs/registro.md`.
- **Lista dos objetos de papel:** a carta do mapa da Campanha, a árvore de talentos pintada, o Livro Bingo e a ficha de cartaz. Fora dela, tudo é chumbo, inclusive a cena da História e a loja. Se quiser outro objeto na lista, diga no contrato.

## Achados
