import type { CampaignDef } from '../../core/jornada/data';
import { stages } from './stages';

// Campanhas da História (docs/jornada/README.md#campanhas): cada uma é uma perspectiva com seus arcos, sobre os mesmos
// sistemas (combate, loja, relíquias, talentos). O Naruto é o dia; a História do Sasuke (a noite) está em design
// (docs/jornada/historia-sasuke.md). Shippuden entra como campanhas novas aqui, sem sistema novo.

export const campaigns: Record<string, CampaignDef> = {
  naruto: {
    id: 'naruto',
    perspective: 'naruto',
    time: 'day',
    stages,
    // Níveis e pontos concedidos ao sair de cada marco, na ordem da História.
    milestones: {
      mizuki: { levels: 1, talents: 2 }, bells: { levels: 1, talents: 4 },
      treeClimbing: { levels: 1, talents: 3 }, haku: { levels: 1, talents: 3 },
      orochimaruForest: { levels: 1, talents: 3 }, toadSummon: { levels: 1, talents: 4 },
      gaara: { levels: 1, talents: 3 }, rasengan2: { talents: 2 },
      rasenganTraining: { levels: 1, talents: 3 }, sasukeLeft: { talents: 2 },
      kimimaro: { levels: 1, talents: 2 }, valleyTalk: { talents: 1 },
    },
    supplies: {
      hakuForest: 'hpKit', rest1: 'chakraKit', treasure2: 'chakraKit', invasion: 'hpKit',
      rest4: 'hpKit', sasukeLeft: 'hpKit', chojiStays: 'chakraKit', treasure3: 'reviveKit',
      nejiStays: 'hpKit', shikamaruStays: 'chakraKit', kibaStays: 'hpKit', rest3: 'chakraKit',
    },
    // Marcos da história (docs/jornada/roteiro.md#marcos): o Sasuke aprende o Chidori no exame (estágio 1, contando do 0).
    grants: [
      // O pergaminho proibido ensina o Kage Bunshin; depois do Mizuki, o Mil Clones fica no kit (v0.70.0).
      { who: 'naruto', learn: 'jKageBunshin', at: { stop: 'sealScroll' } },
      { who: 'naruto', learn: 'jTajuuBunshin', at: { stop: 'mizuki' } },
      // O Sharingan desperta contra o Haku; o Chidori vem no mês de treino antes da final.
      { who: 'sasuke', learn: 'jSharingan', at: { stop: 'haku' } },
      { who: 'sasuke', learn: 'jChidori', at: { stop: 'toadSummon' } },
      // Contrato com os sapos (Exame): Kuchiyose no Jutsu, com o sapo sorteado.
      { who: 'naruto', learn: 'jKuchiyose', at: { stop: 'toadSummon' } },
      // O treino prepara a técnica. Naruto a completa no combate contra Kabuto.
      { who: 'naruto', learn: 'jRasengan', at: { stop: 'kabuto' } },
    ],
  },
};

/** Campanha de quem não escolhe (e das runs salvas antes das campanhas). */
export const DEFAULT_CAMPAIGN = 'naruto';
