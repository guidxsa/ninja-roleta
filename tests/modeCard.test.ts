import { describe, expect, it } from 'vitest';
import { modeCard } from '../prototype/modeCard';

const base = { id: 'cycle', art: '', name: 'Ninja Experiente', desc: 'Seis lutas.', cta: 'Jogar', form: 'arcade' as const };
const locked = { title: 'Ninja Experiente', reason: 'Vença o Arcade como Aventureiro para liberar.' };

describe('card Bloqueado (tarefa card-bloqueado)', () => {
  it('caminho fechado: card próprio com o título, o nome do caminho e o motivo na dica', () => {
    const html = modeCard({ ...base, cover: { portraits: '<i class="fan"></i>', note: '3 runs', history: { id: 'expert', label: 'Ver' } }, locked });
    expect(html).toContain('mode-card--locked');
    expect(html).toContain('data-choice="cycle"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain('data-cover-mode="locked"');
    expect(html).toContain('Bloqueado');
    expect(html).toContain('Ninja Experiente');
    expect(html).toContain(locked.reason);
    // Nada do card do caminho: sem leque, sem atalho do histórico e sem botão de cobertura.
    expect(html).not.toContain('class="fan"');
    expect(html).not.toContain('data-history');
    expect(html).not.toContain('mode-cover-hit');
  });

  it('caminho aberto: o card de capa de sempre, sem o bloqueio', () => {
    const html = modeCard({ ...base, cover: { portraits: '<i class="fan"></i>' } });
    expect(html).not.toContain('mode-card--locked');
    expect(html).not.toContain('aria-disabled');
    expect(html).toContain('class="fan"');
  });

  it('card de capa sem retratos: não desenha o leque (tarefa cards-sem-leque)', () => {
    const plain = modeCard({ ...base, cover: {} });
    const split = modeCard({ ...base, cover: { note: '3 runs', history: { id: 'expert', label: 'Ver' } } });
    for (const html of [plain, split]) {
      expect(html).toContain('mode-cover-caption');
      expect(html).not.toContain('mode-cover-portraits');
    }
  });
});
