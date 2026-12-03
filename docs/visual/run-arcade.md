# Contrato visual: Run do Arcade

O Arcade é o piloto da identidade em chumbo, dourado e vermelho. Origem, mapa do ciclo e evento pré-luta usam placas escuras. A tabela de materiais da [Base](../visual.md) será revista depois do piloto. A luta e a roda têm contratos próprios ([Combate](combate.md) e [Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | Uma arena de chumbo com marcas de laca, seis estações de combate e a roda no centro. O dourado marca avanço e resultado |
| **Herda da Base** | Tipografia, tokens, foco, alvos de toque, menos movimento e faixas de tela |
| **Pode quebrar** | No piloto, a placa chancela também os resultados. A arte de cena aparece só no portal redondo |
| **Código** | `prototype/roleta/` (`session.ts`, `common.ts`, `screens/`), `prototype/wheel.ts`; estilos `shinobi/arcade-piloto.css` e `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Barra da run

A faixa fica presa no alto do mapa e do evento. Depois dos sorteios da origem, ela apresenta o ninja sorteado. No desktop reúne retrato, nome, nível, vida, chakra, passivas, relíquias, bolsa e **Ficha**. Os ícones têm dicas. No celular ficam retrato, vida, chakra e **Ficha**, que abre os detalhes e a bolsa em uma janela escura.

## Composição

### Arena da roda

- **Origem.** A roda ocupa o centro sobre chumbo com o kanji 忍 e selos em traço. O caminho aparece junto do letreiro. Os resultados entram em fichas abaixo da roda. As ações **Re-rolar** e **Começar** aparecem ao final, com a última legenda ainda visível. Na linhagem, o emblema da legenda destaca a fatia correspondente.
- **Evento pré-luta.** O letreiro revela o nome do evento. Atrás da roda há um portal redondo com a paisagem da categoria, cercado pelas seis estações. Um dado em traço marca o fundo de chumbo. A descrição e depois o efeito aparecem em uma placa chanfrada sob a arena, junto das ações. No jokenpô, os controles de mão acompanham o mesmo anel.
- **Composição.** No desktop, o disco ocupa a coluna central, com a legenda à direita e o resultado abaixo. No celular, arena, legenda e resultado empilham. Enquanto a roda espera pelo jogador, **Girar** fica preso ao pé.

### Mapa do ciclo

As seis lutas seguem em sentido horário. A estação vencida tem filete dourado, rosto do vilão e marca de conclusão. A atual usa laca vermelha. As seguintes têm ícone de categoria sobre chumbo. O chefe é maior. Entre as lutas, um dado marca o evento daquela etapa. Estações e dados não abrem dica: o vilão, as recompensas e o evento de cada etapa vão só para o leitor de tela. A trilha textual continua no DOM por compatibilidade.

**Legenda do anel.** No mapa e no evento pré-luta, logo abaixo da arena, uma fileira de marcas chanfradas em chumbo com filete de ouro: ícone em ouro e nome de cada marca do anel (Genin, Chunin, Jounin, Chefe, Evento e Vencida). É o único lugar que explica o anel: cada marca abre a própria dica com uma frase simples. No celular as marcas quebram em duas linhas; cada uma tem a altura de toque do piloto.

No desktop, a placa do próximo vilão fica no centro do portal. Ela reúne retrato, nome, elemento, vida, chakra, atributos e técnicas. A placa tem ombreiras chanfradas e cada técnica usa uma aba. Em janelas baixas, a placa rola por dentro quando o kit ocupa mais espaço. No celular, o anel cabe na largura e a placa vem logo abaixo. A ação principal é **Seguir: evento pré-luta** antes do evento e **Lutar** depois dele. **Abandonar run** aparece em vermelho abaixo das ações. Quando o ninja tem pesos de treino, a opção de equipar ou tirar também fica nessa faixa.

## Demais paradas do Arcade

- **Recompensa, melhoria, nível e aviso.** A barraca de festival emoldura a paisagem da categoria. A roda, a escolha ou o carimbo ocupa a esquerda no desktop. O resultado e as ações aparecem à direita. A relíquia usa cartão de papel.
- **Baú do chefe.** Três cartões de papel ocupam o centro da vista do Vale do Fim, com **Pegar** embaixo. Cada cartão mostra ícone, nome, raridade e efeito da relíquia. No celular, os cartões empilham.
- **Fim da run.** A paisagem é da categoria em que a run parou. À esquerda, o relatório em papel reúne o símbolo do clã ou o vilão que venceu, o carimbo 勝, 敗 ou 報 e os números da run. A Ficha resumida vem abaixo. À direita, a trilha mostra o que cada etapa deu. No celular, a trilha entra entre o relatório e a Ficha. A decisão de seguir para o infinito aparece acima das ações quando disponível.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
