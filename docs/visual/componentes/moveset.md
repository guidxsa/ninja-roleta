# Contrato visual: Moveset e cartão de técnica

Herda a [Base](../../visual.md). Vale para a tela do moveset, o cartão de técnica (no moveset e na ficha) e o botão de técnica na luta. As regras das técnicas estão em [tecnicas.md](../../base/tecnicas.md).

> **A converter neste lote.** A [Base](../../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, o que ainda é papel: o fundo da ficha onde o cartão aparece. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Montar o conjunto de técnicas e ler cada uma num relance: o que faz e quanto custa |
| **Modo (Impeccable)** | *Operate* |
| **Identidade** | Vagas do moveset como selos; o cartão de técnica com o ícone na cor do elemento ou do tipo |
| **Herda da Base** | Materiais (na ficha, o cartão ainda vai sobre papel; vira chumbo neste lote), tipografia (números em `--font-hud`), "botões simples, detalhes na dica" |
| **Pode quebrar** | A cor de cada elemento e tipo no ícone |
| **Código** | `prototype/jornada/moveset.ts`, `prototype/jornada/cards.ts` (`techCard`), `prototype/jornada/sheet.ts`; estilos `jornada-moves.css`, `jornada-cards.css`, `sheet.css` |
| **Cenários** | `jornada.moveset`, `meta.sheet.jornada`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.jmove` e os `data-*` das vagas e das técnicas.

## Regras

- **Cartão de técnica** (`techCard`): um desenho só para o moveset e a ficha. Traz o ícone quadrado na cor do elemento ou do tipo, o nome e os números principais (dano com os bônus, cura, escudo, clones, custo). Na ficha, vai sobre papel, com o tipo antes dos números.
- **Vagas do moveset**: são selos, não cartões.
- **Tipografia da tela**: o título da placa, a ação **Salvar**, os rótulos, os nomes das técnicas e os números usam `--font-hud`. A frase de ajuda ao lado de **Salvar** usa `--font-body`.
- **Botão de técnica na luta** (`.jmove`): fica à parte de propósito, porque carrega estado (espera, bloqueio, vantagem de elemento). Ícone, nome e números principais; efeito, regra e motivo de bloqueio vão na dica ([Combate](../combate.md)).

## Em aberto

- Nada pendente registrado aqui.
