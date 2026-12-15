---
objetivo: Registrar o desenho aprovado das habilidades comuns aos três modos e das ativas de volta ao Arcade, sem mudar código nem números.
escopo: ["docs/base/proposta-habilidades.md", "docs/decisoes.md", "docs/tarefas/habilidades-comuns.md"]
fora: ["src/**", "prototype/**", "tests/**", "scripts/**", "docs/processo/**"]
pronto: ["proposta em docs/base/proposta-habilidades.md", "item 60 em docs/decisoes.md", "npm run check verde", "PR para o staging"]
agente: claude
superficie: nenhuma
aprovado: 2026-12-15
---

# Habilidades comuns aos três modos (registro do desenho)

## Pedido
"Uma coisa que eu percebi no modo arcade que eu acabei removendo em algum momento foram as habilidades ativas e antes os moves eram mais diversos. Vale a pena um estudo para um bom meio termo. Entre a ação ativa do player sem ser algo maçante." Depois: "gostei do desenho em si. Anote para terem habilidades em comum com os outros modos, mesmo com implementações e balanceamento diferentes."

## Contexto
- `docs/roleta/proposta-kits.md` e o registro da v0.92.0: as ativas saíram do Arcade (item 40).
- `docs/roleta/combate.md` (kits atuais), `docs/jornada/classes.md` (ativas de classe), `docs/jornada/talentos.md`.

## Plano
1. Escrever a proposta em `docs/base/proposta-habilidades.md` (é comum aos três modos).
2. Abrir o item 60 em `docs/decisoes.md`, com o que falta.
3. `npm run check`, commit e PR para o staging.

## Fora do escopo
Código, dados, números, simulação e interface. O estudo com simulação e a implementação são tarefas próprias, cada uma com contrato.

## Decisões para o usuário
Variante da ativa (A, B ou C), a habilidade do Senju, o aviso do golpe forte na Jornada e Forçar e Cópia como talentos (listadas na proposta).

## Achados
- `docs/base/viloes.md` ainda descreve regras do combate clássico (reações, golpe carregado) como se valessem no Arcade.
- O Concentrar do vilão no Arcade é 15% em `docs/base/viloes.md` e 25% em `docs/roleta/combate.md` e no código.
- `docs/jornada/inimigos.md` não cita o `difficultyMult` e diz que o infinito da Campanha é "só no Hardcore".
