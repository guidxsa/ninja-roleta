# Pergaminhos antigos do Portão (reserva)

Artes em tinta dos três pergaminhos de modo do Portão, usadas até a tarefa `portao-carrossel` (30/11/2026). Desde
então, as capas do Portão usam o painel da tela de cada modo (`arcade`, `jornada` e `caminho-ninja`, em
`public/img/cenas/`; [docs/visual.md](../../../docs/visual.md#identidade-por-modo)).

| Arquivo | Pergaminho | Descrição |
|---|---|---|
| `modo-roleta.webp` | Arcade | O Uchiha segura a kunai na borda da arena de fatias, diante do Orochimaru, em tinta ameixa |
| `modo-jornada.webp` | História | O Time 7 de costas sobre o telhado, em tinta laranja |
| `modo-caminho.webp` | Campanha | Um ninja de costas na encruzilhada, com a placa de setas, em tinta verde |
| `modo-roleta.svg`, `modo-jornada.svg` | — | Imagens provisórias das vagas, com o nome do arquivo escrito |

A pasta fica fora de `public/img/`, de modo que o build não copia nem lista estes arquivos. Para usar uma arte de novo,
devolva o arquivo a `public/img/cenas/` e ponha a chave no `SCENE_ART` (`prototype/art.ts`).
