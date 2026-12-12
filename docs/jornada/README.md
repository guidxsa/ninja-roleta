# Jornada (História e Campanha)

> **História na v0.35.0; Campanha na v0.36.0; Uchiha e Hyuuga na v0.37.0; modo infinito da Campanha na v0.44.0; árvores de seis ramos das quatro classes da v0.84.0 à v0.87.0.** As pendências estão no fim.

O jogo tem três modos (finalidade de cada um no `AGENTS.md`): o **Arcade** ([run.md](../roleta/run.md)), rápido, simples e na sorte, e a **História** e a **Campanha**, mais lentas e com mais controle, com equipe, talentos e relíquias. As duas dividem um sistema comum, que o código e estes docs chamam de **Jornada** ([glossário](../visual.md#glossário)):

- **História**: longa e narrativa, a história do Naruto.
- **Campanha**: roguelike de builds, com mapa ramificado.

A Jornada tem um combate de equipe próprio, que usa as fórmulas da base ([fundamentos.md](../base/fundamentos.md)).

| Arquivo | Conteúdo |
|---|---|
| [cronologia.md](cronologia.md) | **Cronologia da História**: cada parada na ordem, com categoria (combate, presenciado, narrativo, treino), acontecimento, mecânica e recompensa |
| [historia.md](historia.md) | História: estágios, paradas, quem luta, vitórias especiais, eventos |
| [roteiro.md](roteiro.md) | Roteiro de luta (gatilhos, falas, formas, troca de fase), marcos da história e finalizador |
| [run.md](run.md) | Tipos de run, paradas, eventos e minijogos, caminhos, salvamento, mapa ramificado, modo infinito |
| [combate.md](combate.md) | Combate de equipe, ordem, ações, efeitos, levantar, bolsa, moveset, interface |
| [personagens.md](personagens.md) | Fichas, técnicas e comportamento automático dos aliados |
| [inimigos.md](inimigos.md) | Fichas e técnicas dos inimigos |
| [talentos.md](talentos.md) | Árvores de talentos (Naruto, Comum, prodígio, Uchiha, Hyuuga) |
| [proposta-arvore.md](proposta-arvore.md) | Proposta da árvore: o rascunho (v0.93.0, saiu) e a árvore em raízes que o substituiu, com os próximos passos |
| [progressao.md](progressao.md) | XP, nível, recompensas, entre lutas |
| [reliquias.md](reliquias.md) | Relíquias: classificações, de onde vêm, evolução, coleção, catálogo |
| [caminho-ninja.md](caminho-ninja.md) | Campanha: estrutura, pools por estágio, chefes, eventos |
| [classes.md](classes.md) | Classes, sorteio do elemento, desbloqueios, ativas, suportes genéricos |
| [proposta-minijogos.md](proposta-minijogos.md) | 4 minijogos de tempo (kunai, água, clone, sino) e a troca nos eventos; feitos na v0.91.0 |
| [proposta-fichas.md](proposta-fichas.md) | Inimigos novos da Campanha (3 chefes, 6 elites, Itachi e Kisame) e o Hyuuga no cânone; feitos na v0.94.0 |

## Pilares

- **Rejogabilidade**: cada run traz combinações e experiências diferentes.
- **Construção de builds**: árvore de talentos, relíquias e moveset permitem estratégias variadas.
- **A equipe importa**: os suportes lutam, caem e precisam ser protegidos.
- **Descoberta**: classes, ramos da árvore e personalizações se liberam por condições e combinações.
- **Decisões significativas**: caminhos, eventos e recompensas trazem escolhas interessantes.
- **Sorte pesa menos**: o combate segue com sorteios, mas sem roleta na tela, só o resultado. Fora do combate, as recompensas são escolhas ou minijogos, não giros.

## Tipos de run

- **História do Naruto**: liberada desde o início, linear, com os confrontos do mangá ([historia.md](historia.md)).
- **Campanha**: protagonista de uma classe de origem com o elemento escolhido ou sorteado ([classes.md](classes.md)), mapa ramificado, encontros diferentes com a mesma dificuldade; 2 suportes com classe (entre as liberadas) e nome sorteados ([caminho-ninja.md](caminho-ninja.md)). Vencido como Ninja Experiente, segue no **modo infinito**: de volta ao estágio 1 com os inimigos mais fortes a cada ciclo ([run.md](run.md#modo-infinito)).
- Um personagem nunca é protagonista e suporte na mesma run.

## Campanhas

A História é organizada em **campanhas** (`CampaignDef` em `src/core/jornada/data.ts`, dados em `src/data/jornada/campaigns.ts`). Cada campanha é a perspectiva de um personagem, com seus arcos em ordem, e se liga ao dia ou à noite da identidade visual. Cada perspectiva usa o combate de equipe, a árvore de talentos e os eventos da Jornada. Os avanços e as provisões vêm dos marcos de cada roteiro.

- **Naruto** (dia): a única jogável, em 4 arcos ([historia.md](historia.md)).
- **Sasuke** (noite): em desenvolvimento ([historia-sasuke.md](historia-sasuke.md)).
- Fluxo de entrada: no Portão, o card **História** abre o Modo História, com os cards Naruto e Sasuke (em breve), e cada card abre a janela da perspectiva; o card **Campanha** abre a tela com os cards Escolher a classe (o cardápio) e Classe aleatória (com a relíquia extra). Cada card escolhe o caminho (a História é sempre Aventureiro; na Campanha, Escolher a classe é o Aventureiro e a Classe aleatória, o Ninja Experiente), e cada tela tem o Continuar da run salva do seu modo ([run.md](run.md#tela-de-início), [visual.md](../visual/menus.md#telas-de-modo)).
- A run guarda a campanha (`campaign`; sem ela, Naruto) e lê os arcos por `storyStages`. Shippuden entra como campanhas novas, sem sistema novo.

## Perfil e conquistas

- O perfil é um só para os três modos ([perfil.md](../base/perfil.md)); a aba Conquistas tem a categoria História e Campanha.
- Conquistas da Jornada: Sino na mão, Ponte do Naruto, Coração de chunin, Vale do Fim, Ninguém fica para trás, Gama-chan gordo, Colecionador, Caminho próprio (vencer uma run da Campanha), Chama do clã (libera o Uchiha), Olhos abertos (libera o Hyuuga), Herdeiro do clã, Destino quebrado, Mais uma volta, Treino sem fim e Vontade inabalável (vencer os ciclos 2, 3 e 5 do modo infinito) e duas secretas.
- Como a História e a Campanha têm progressão permanente, são os modos que mais justificam contas para sincronizar o perfil ([decisoes.md](../decisoes.md), item 8, Perfil).

## Simulação

`npm run sim:jornada -- [runs] [seed] [ciclos]`: um bot joga a História e a Campanha (Comum, prodígio, Uchiha, Hyuuga) por caminho e mostra a taxa de vitória e onde as runs param. O bot joga pior que um humano (não monta o moveset, compra sem planejar); antes de agir, usa uma ativa grátis como a IA dos suportes. A linha do Comum sorteia o elemento (e ganha a relíquia do sorteio); a do prodígio escolhe direto o Comum sem elemento. Com `ciclos` > 0, os vencedores da Campanha seguem no modo infinito até cair (no máximo esse número de ciclos) e sai a curva: a fração das runs que venceu cada ciclo, a média de ciclos vencidos e o nível final.

## Ordem de construção

1. ~~Combate de equipe no core~~ (v0.35.0).
2. ~~História do Naruto completa, com a tela de batalha nova~~ (v0.35.0).
3. Sprites dos personagens e vilões (a tela já tem as poses prontas).
4. ~~Campanha: mapa ramificado, desconhecido, Comum e prodígio, suportes genéricos~~ (v0.36.0).
5. ~~Uchiha e Hyuuga com árvores, desbloqueios e versões suporte~~ (v0.37.0; o easter egg do Sasuke saiu na v0.86.0).

## Pendências

Em [decisoes.md](../decisoes.md): meta de vitória do bot (90/65/40/15) e bot novo, mais inimigos na Campanha, Hyuuga no cânone, versão suporte do prodígio, estudo de árvore nova, minijogos novos, mais easter eggs por combinação e nomes das paradas com sabor ninja.

Em desenvolvimento: a campanha do Sasuke e as outras classes (Akimichi, Uzumaki, Inuzuka, Nara, Senju, Aburame e Yamanaka).
