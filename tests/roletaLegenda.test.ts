import { describe, expect, it } from 'vitest';
import { roletaData as rdata } from '../src/data/roleta/index';
import { ptBR as S } from '../src/data/strings/ptBR';

// Toda dica do Arcade tem título e uma frase simples (legenda do anel, consumíveis, selo do clã).
const sentence = (t: string | undefined) => {
  expect(t, 'texto da dica').toBeTruthy();
  expect(t!).toMatch(/^[A-ZÀ-Ú]/);
  expect(t!).toMatch(/\.$/);
};

describe('legenda do anel do Arcade', () => {
  const RR = S.roleta.run;
  it('cada categoria do ciclo tem nome e frase', () => {
    for (const cat of new Set(rdata.cycle)) {
      expect(RR.categories[cat], cat).toBeTruthy();
      sentence(RR.legendTips[cat]);
    }
  });
  it('evento e luta vencida têm nome e frase', () => {
    expect(RR.eventRow).toBeTruthy();
    expect(RR.legendDone).toBeTruthy();
    sentence(RR.legendTips.event);
    sentence(RR.legendTips.done);
  });
});

describe('dicas revisadas do Arcade', () => {
  it('consumíveis com frase em maiúscula e ponto', () => {
    for (const c of Object.values(S.consumables)) sentence(c.desc);
  });
  it('selo do clã, Concentrar e contrato não ficam vazios', () => {
    const U = S.roleta.ui;
    for (const tier of Object.keys(S.lineageTiers).filter((t) => t !== 'common')) sentence(U.clanTip[tier]);
    sentence(U.noClanTip);
    sentence(U.restTip(0));
    sentence(U.restTip(5));
    for (const f of Object.values(S.summonEffects)) sentence(f(2));
  });
});

// Passivas no estilo das habilidades de Pokémon: diretas e sem números (os números ficam nos docs).
describe('passivas do Arcade sem números', () => {
  // Números que são parte de um nome próprio ("Sharingan de 2 tomoe", "64 Palmas") não contam.
  const NAMES = /\d+ (tomoe|Palmas)/g;
  const noDigits = (where: string, t: string) => expect(t.replace(NAMES, ''), where).not.toMatch(/\d/);
  it('passivas das origens', () => {
    for (const [k, p] of Object.entries(S.roleta.passives)) noDigits(k, p.desc);
  });
  it('despertares', () => {
    for (const [k, aw] of Object.entries(S.awakening)) for (const [lv, t] of Object.entries(aw)) noDigits(`${k} ${lv}`, t);
  });
  // Só a `desc` aparece no Arcade: a versão cruel não entra em nenhum caminho (src/core/difficulty.ts).
  it('passivas dos vilões', () => {
    for (const [k, p] of Object.entries(S.villainPassives)) noDigits(k, p.desc);
  });
});
