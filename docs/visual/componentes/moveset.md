# Contrato visual: Moveset e cartão de técnica

Herda a [Base](../../visual.md). Vale para a tela do moveset, o cartão de técnica (no moveset e na ficha) e o botão de técnica na luta. As regras das técnicas estão em [tecnicas.md](../../base/tecnicas.md).

## Resumo

| | |
|---|---|
| **Finalidade** | Montar o conjunto de técnicas e ler cada uma num relance: o que faz e quanto custa |
| **Modo (Impeccable)** | *Operate* |
| **Identidade** | Vagas do moveset como selos; o cartão de técnica com o ícone na cor do elemento ou do tipo |
| **Herda da Base** | Materiais da Ficha da equipe, tipografia (números em `--font-hud`), "botões simples, detalhes na dica" |
| **Pode quebrar** | A cor de cada elemento e tipo no ícone |
| **Código** | `prototype/jornada/moveset.ts`, `prototype/jornada/cards.ts` (`techCard`), `prototype/jornada/sheet.ts`; estilos `jornada-moves.css`, `jornada-cards.css`, `sheet.css` |
| **Cenários** | `jornada.moveset:path`, `jornada.moveset`, `meta.sheet.jornada`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.jmove` e os `data-*` das vagas e das técnicas.

## Regras

- **Cartão de técnica** (`techCard`): um desenho só para o moveset e a ficha. Traz o ícone quadrado na cor do elemento ou do tipo, o nome e os números principais (dano com os bônus, cura, escudo, clones, custo). Na Ficha da Campanha, vai sobre chumbo, com o tipo antes dos números.
- **Vagas do moveset**: são selos, não cartões.
- **Campanha**: janela de chumbo sobre a mesa, com título e Fechar no topo, técnicas com rolagem interna e Salvar sempre visível no rodapé. Fechar descarta a edição, Salvar aplica o conjunto e devolve o jogador ao mapa. Na História, o editor ocupa a tela inteira.
- **Tipografia da tela**: o título, a ação **Salvar**, os rótulos, os nomes e os números usam `--font-hud`. A frase de ajuda usa `--font-body`. Na Campanha, ajuda e botão ficam centralizados, com largura de ação própria.
- **Botão de técnica na luta** (`.jmove`): fica à parte de propósito, porque carrega estado (espera, bloqueio, vantagem de elemento). Ícone, nome e números principais; efeito, regra e motivo de bloqueio vão na dica ([Combate](../combate.md)).

## Em aberto

- Nada pendente registrado aqui.
