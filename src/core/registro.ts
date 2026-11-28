// Contexto do Registro ninja (docs/base/perfil.md): em que modo a janela abre quando não há partida em andamento.

export type RegistryMode = 'roleta' | 'story' | 'path';

interface Dated {
  updatedAt: string;
}

/**
 * Último modo jogado, pela run mais recente do Arcade (`runs_v1`) ou da Jornada (`jornada_runs_v1`): a História é a
 * Jornada `canon` e a Campanha, a `generic`. Sem nenhuma run (ou só com datas ilegíveis), o Arcade. Empate fica com o Arcade.
 */
export function lastPlayedMode(runs: readonly Dated[], jornadaRuns: readonly (Dated & { mode: 'canon' | 'generic' })[]): RegistryMode {
  const all: [string, RegistryMode][] = [
    ...runs.map((r): [string, RegistryMode] => [r.updatedAt, 'roleta']),
    ...jornadaRuns.map((r): [string, RegistryMode] => [r.updatedAt, r.mode === 'canon' ? 'story' : 'path']),
  ];
  let mode: RegistryMode = 'roleta';
  let latest = -Infinity;
  for (const [updatedAt, m] of all) {
    const at = Date.parse(updatedAt);
    if (at > latest) [latest, mode] = [at, m];
  }
  return mode;
}
