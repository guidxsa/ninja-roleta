# Contrato visual: Combate

Herda a [Base](../visual.md). Vale para a luta do Arcade e para o combate de equipe da História e da Campanha. As regras da tela de luta da História e da Campanha estão em [combate.md](../jornada/combate.md#interface); este contrato cuida de como ela se vê.

> **Fora deste lote.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. O combate continua como está descrito aqui, com as confirmações, a tira do cabeçalho e o corte de quadro em papel, até a reformulação da luta.

## Resumo

| | |
|---|---|
| **Finalidade** | Decidir rápido, com a informação que decide à vista, e sentir cada golpe |
| **Modo (Impeccable)** | *Operate* nas ações e nas fichas; *Experience* no campo |
| **Identidade** | O campo é o palco (noite), com o local ou a categoria ao fundo; o menu de ações é ferramenta (laca); confirmações e falas em papel |
| **Herda da Base** | Materiais, tipografia, foco, alvos de toque, faixas de tela (compacta e piso), "quanto menos rolagem, melhor" |
| **Pode quebrar** | Os brilhos de dano e de entrada de forma, que duram uma batida |
| **Código** | `prototype/jornada/battle.ts`, `prototype/jornada/moveset.ts`, `prototype/roleta/screens/` (luta do Arcade), `prototype/battleArt.ts`, `prototype/bars.ts`; estilos `jornada-battle.css`, `jornada-combat.css`, `jornada-moves.css`, `battle.css`, `roleta-desk.css` |
| **Cenários** | `jornada.battle`, `roleta.battle`, `arcade-common`, `arcade-elite`, `arcade-boss`, `ondas-*`, `exame-boss`, `sannin-boss`, `resgate-boss`, `campanha-elite` |

**Peças que são contrato com o código**: `.jmove` (botão de luta), `.rb-desk`, os `data-*` das ações e dos alvos, o registro recolhível.

## Regras comuns

- **A informação que decide fica onde se decide**: a vantagem de elemento aparece no botão da técnica e numa etiqueta de papel em cada alvo; a ordem da rodada aparece também no celular.
- **Confirmações são do jogo**: um aviso em papel com duas ações, no lugar do diálogo do navegador.
- **Nada pula**: as ações aparecem desativadas já durante a iniciativa, e a faixa de acerto tem a altura reservada; só a primeira entra com o pop.
- **Desistir** é um botão próprio, em cor de perigo, no pé das ações, em todos os tamanhos.
- **Compacta** (desktop baixo): técnicas duas por linha, com botões mais baixos.

## Combate de equipe (História e Campanha)

- **Cabeçalho** (`.jb-head`): tira de papel com o ícone do tipo de luta em selo à esquerda, o nome em letra de mão no meio e a rodada (`data-round`) em fonte de HUD à direita. Elite e chefe têm também o chip do tipo (`.jb-kind`). A tira reserva espaço para o selo e a rodada, e o nome pode quebrar em mais linhas em telas estreitas.
- **Celular**: o menu é uma bandeja de laca presa ao pé da tela, com abas. As ações de todo turno ficam ao alcance do polegar, sem rolar, e a bandeja tem altura mínima fixa para não pular ao trocar de aba.
- **Notebook**: o campo e as ações em colunas, com o registro embaixo.
- **Widescreen**: o campo clássico ao centro (inimigos em cima, equipe embaixo, o local cobrindo o fundo); à esquerda, a **ordem da rodada**, a **ficha dos inimigos** (HP e chakra, elemento, comportamento, contra o que é fraco e forte, passiva, estados e, a partir de 880px de altura, as técnicas com o dano) e o **registro recolhível** (fechado mostra quatro linhas; o toque abre); à direita, a **ficha da equipe** e as ações. As fichas acompanham cada golpe. Em janela baixa (até 760px), a ficha da equipe sai.
- Quando uma técnica tem limite por luta, a dica do combatente informa quantos usos restam e indica quando acabaram.
- O campo acompanha mudanças de forma e de equipe, e as ações seguem o estado do turno. As artes dos combatentes carregam na abertura.

## Luta do Arcade

`.rb-desk`, no layout do combate de equipe:
- a arte da categoria é o fundo da luta;
- no centro, o vilão em cima, a arena (faixas de iniciativa e de acerto) no meio e você embaixo, sem caixa;
- à esquerda, a ficha do vilão (atributos, passivas, técnicas) e o registro da luta; à direita, as ações;
- até 1279px, duas colunas: o campo e as ações, com a ficha e o registro embaixo do campo.

**Ativas de momento** (tarefa arcade-ativas, [roleta/combate.md](../roleta/combate.md#na-tela)): botões `.focus-btn` com `data-active` na fileira `.free-row`, acima das técnicas; o Selamento leva `data-target` com a técnica do vilão, um botão por técnica. O **aviso do golpe forte** é um selo de estado do vilão (`warning`, tom de perigo). Por ora, só a estrutura, com o estilo dos botões e selos que já existem; o acabamento fica para uma tarefa à parte. Cenário no UI Lab: `roleta.battle:actives`.

## Fala na luta

**Corte de quadro.** A luta escurece, e quem fala entra numa faixa de papel em diagonal com o retrato: pela esquerda o aliado, pela direita o inimigo; o narrador, sem retrato. **O jogador toca para seguir** (Enter e espaço também; no modo instantâneo, segue sozinha). A faixa de pincel fica só para os jutsus. A regra de quem aparece é a mesma da cena ([Quem aparece na cena](run-historia.md#quem-aparece-na-cena)).

Quando a fala aponta para uma vaga com ilustração, o corte usa um requadro 3:2 em nanquim acima de uma placa de chumbo com a fala e “Continuar”. A descrição da imagem acompanha a fala para o leitor de tela. O avanço conserva o controle do corte comum. Se a imagem faltar ou falhar ao carregar, entra a faixa de fala.

No UI Lab, `jornada.battle:mizuki` começa perto do gatilho. Acerte um golpe para chegar à defesa de Iruka.

## Movimento próprio

- **Formas**: o retrato acende na cor do perigo ao entrar na forma e desbota ao sair, com o banner nas duas pontas.
- **Retrato de fúria**: com metade do HP ou menos, o lutador mostra outra face ([Personagens](../visual.md#personagens)).
- Com menos movimento, o número de dano aparece parado.

## Em aberto

- Nada pendente registrado aqui; o que espera decisão está em [decisoes.md](../decisoes.md).
