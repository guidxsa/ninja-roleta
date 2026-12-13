# Vagas de arte das cenas da História

Pôr aqui `<vaga>.webp` faz a imagem aparecer na cena, no quadro, na parada ou na fala de batalha que aponta para a
vaga (`art` em `src/data/jornada/stages.ts` e `events.ts`). Sem o arquivo, a cena usa a arte do arco e a fala usa o corte
comum. Regras em [docs/jornada/historia.md](../../../../docs/jornada/historia.md#vagas-de-arte).

- Formato: WebP, paisagem 3:2, de 1600 a 2400 px de largura, até ~400 KB. O foco fica no centro, um pouco acima.
- Sem texto, balão ou marca d'água. Só imagem própria ou com direito de uso.
- `<vaga>-lab-hd.webp` (opcional) é a versão grande para telas largas.

| Vaga | Onde aparece |
|---|---|
| `pergaminho` | O Pergaminho dos Selos |
| `mizuki` | Quadro de Naruto × Mizuki na trilha |
| `iruka-shuriken` | Naruto × Mizuki, quando Iruka protege Naruto |
| `formatura` | Formatura |
| `sino` | Teste do sino |
| `tazuna` | O construtor Tazuna |
| `irmaos-demonio` | Quadro dos Irmãos Demônio na trilha |
| `ataque-casa-tazuna` | Quadro do ataque à casa do Tazuna na trilha |
| `zabuza` | Zabuza |
| `arvore` | Subir na árvore |
| `extra-sasuke-arvore` | Quadro extra depois de Subir na árvore |
| `haku-floresta` | O Haku na floresta |
| `ponte-vazia` | Quadro de abertura de Adeus ao Haku e ao Zabuza |
| `ponte-neve` | Quadro principal de Adeus ao Haku e ao Zabuza |
| `prova-escrita` | Prova escrita |
| `floresta-morte` | Ninjas da Grama |
| `lee-gaara` | Lee × Gaara |
| `hinata-neji` | Hinata × Neji |
| `extra-kakashi-sasuke` | Quadro extra do Chidori depois de O mês de treino |
| `arena-dia` | Naruto × Neji |
| `extra-shikamaru-temari` | Quadro extra das finais depois de Naruto × Neji |
| `shukaku` | Naruto × Gaara |
| `funeral` | O funeral do Terceiro (passagem) |
| `extra-itachi-sasuke` | Abertura de Itachi e Kisame |
| `itachi-kisame` | Quadro principal de Itachi e Kisame |
| `rasengan` | Rasengan II |
| `extra-jiraiya-tsunade` | Abertura de A Tsunade |
| `tsunade` | Quadro principal de A Tsunade |
| `sannin` | Os três Sannin |
| `sasuke-acorda` | O Sasuke acorda (passagem) |
| `telhado` | Naruto × Sasuke no hospital |
| `portao` | O Sasuke foi embora |
| `resgate` | Emboscada do Som |
| `choji` | O Chōji fica para trás |
| `neji` | O Neji fica para trás |
| `gaara-lee` | A areia protege o Lee (passagem) |
| `vale` | Vale do Fim |
| `volta` | A volta a Konoha |
| `extra-inari` | Quadro extra: o Inari |
| `extra-neji-kidomaru` | Quadro extra: Neji e Kidomaru |
| `extra-choji-jirobo` | Quadro extra: Chōji e Jirobo |

## Paisagens da prancha

`trilha-emboscada` mostra a estrada das Ondas, `trilha-casa-tazuna` ambienta o ataque e o descanso na casa, e `trilha-vale` mostra a chegada ao Vale do Fim. São ilustrações da trilha e do letreiro, com os enquadramentos definidos em `prototype/jornada/index.ts`.

## O Time 7

`time-7-telhado.webp` é a ilustração larga da apresentação do Time 7 na Academia. A cena carrega a imagem e define os enquadramentos em `prototype/styles/shinobi/jornada-cena.css`.
