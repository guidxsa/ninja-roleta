// Guarda da meta de vitória (scripts/check-meta.ts; meta em docs/decisoes.md).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { checkMeta, comandoTsx, GRUPOS, parseMetaJson, type MetaRow } from '../scripts/check-meta';

const rows = (v: Record<string, number>, grupo = 'comum'): MetaRow[] => Object.entries(v).map(([dif, vitoria]) => ({ grupo, dif, vitoria }));
const naMeta = { adventurer: 0.75, expert: 0.5 };

describe('check:meta', () => {
  it('lê a linha META_JSON da saída da simulação', () => {
    expect(parseMetaJson(`tabela\nMETA_JSON [{"grupo":"a","dif":"adventurer","vitoria":0.75}]\n`)).toEqual([{ grupo: 'a', dif: 'adventurer', vitoria: 0.75 }]);
    expect(() => parseMetaJson('sem linha')).toThrow();
  });

  it('roda as simulações com o Node atual e o CLI do tsx, sem npx (Windows)', () => {
    const [cmd, argv] = comandoTsx(['scripts/sim-origens.ts', '--json']);
    expect(cmd).toBe(process.execPath);
    expect(existsSync(argv[0]!)).toBe(true);
    expect(argv.slice(1)).toEqual(['scripts/sim-origens.ts', '--json']);
  });

  it('na meta passa', () => {
    expect(checkMeta('Roleta', rows(naMeta))).toEqual([]);
  });

  it('célula muito longe da meta é erro', () => {
    const f = checkMeta('Roleta', [...rows(naMeta, 'a'), ...rows(naMeta, 'b'), ...rows(naMeta, 'c'), ...rows({ ...naMeta, expert: 0.75 }, 'd')]);
    expect(f.map((x) => x.rule)).toEqual(['meta-celula']);
  });

  it('média do modo fora da folga é erro, mesmo com cada célula dentro', () => {
    const f = checkMeta('Jornada', rows({ ...naMeta, adventurer: 0.9 }));
    expect(f.map((x) => x.rule)).toEqual(['meta-media']);
  });
});

describe('check:meta: cobertura (revisão do Codex)', () => {
  it('simulação vazia é erro', () => {
    expect(checkMeta('Roleta', []).map((f) => f.rule)).toEqual(['meta-cobertura']);
  });

  it('caminho faltando, célula repetida e taxa inválida são erro', () => {
    const semExperiente = rows({ adventurer: 0.75 });
    expect(checkMeta('Roleta', semExperiente)[0]!.files).toEqual(['comum · expert']);
    expect(checkMeta('Roleta', [...rows(naMeta), { grupo: 'comum', dif: 'adventurer', vitoria: 0.75 }])[0]!.message).toMatch(/repetidas/);
    for (const vitoria of [NaN, -0.1, 1.5, Infinity]) expect(checkMeta('Roleta', rows({ ...naMeta, adventurer: vitoria }))[0]!.rule).toBe('meta-cobertura');
  });

  it('a História (canon) só precisa do Aventureiro', () => {
    const jornada = GRUPOS.Jornada.flatMap((g) => (g === 'canon' ? rows({ adventurer: 0.75 }, g) : rows(naMeta, g)));
    expect(checkMeta('Jornada', jornada, GRUPOS.Jornada)).toEqual([]);
  });
});

describe('check:meta: grupos esperados (2ª revisão do Codex)', () => {
  it('uma origem só não basta: faltam as outras', () => {
    const f = checkMeta('Roleta', rows(naMeta, GRUPOS.Roleta[0]!), GRUPOS.Roleta);
    expect(f[0]!.rule).toBe('meta-cobertura');
    expect(f[0]!.files!.length).toBe((GRUPOS.Roleta.length - 1) * 2);
  });

  it('todas as origens passam; grupo a mais é erro', () => {
    const all = GRUPOS.Jornada.flatMap((g) => rows(naMeta, g));
    expect(checkMeta('Jornada', all, GRUPOS.Jornada)).toEqual([]);
    expect(checkMeta('Jornada', [...all, ...rows(naMeta, 'intruso')], GRUPOS.Jornada)[0]!.files).toEqual(['intruso']);
  });

  it('a Roleta espera as 8 origens', () => {
    expect(GRUPOS.Roleta).toHaveLength(8);
  });
});
