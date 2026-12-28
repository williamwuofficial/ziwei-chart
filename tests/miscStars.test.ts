import { describe, expect, it } from 'vitest';
import { buildChart, DEFAULT_SETTINGS } from '../src/engine/chart';
import { toModel } from '../src/analysis/model';
import { Ctx, sfsz, SHA4 } from '../src/analysis/predicates';
import { MISC, miscNote } from '../src/analysis/rules/miscStars';

const charts = Array.from({ length: 100 }, (_, k) => {
  const d = new Date(Date.UTC(1948 + ((k * 7) % 62), (k * 5) % 12, 1 + ((k * 11) % 28))).toISOString().slice(0, 10);
  const g = k % 2 ? 'female' : 'male';
  return new Ctx(toModel(buildChart(d, (k * 5) % 12, g, DEFAULT_SETTINGS), g, (k * 5) % 12));
});
const notes = charts.flatMap((x) => x.c.palaces.map((p) => ({ x, p, note: miscNote(x, p.index) })));
const line = (n: ReturnType<typeof miscNote>, s: string) => n?.items.find((m) => m.stars.includes(s))?.text;

describe('雜曜 notes', () => {
  it('explains every star the chart places except the three left out', () => {
    const placed = new Set(charts.flatMap((x) => x.c.palaces.flatMap((p) => p.adjective)));
    expect([...placed].filter((s) => !MISC[s]).sort()).toEqual(['天傷', '天使', '天月'].sort());
    expect(Object.keys(MISC).filter((s) => !placed.has(s))).toEqual([]);
  });
  it('names only stars in the palace, each once', () => {
    for (const { p, note } of notes) {
      const s = note?.items.flatMap((m) => m.stars) ?? [];
      expect(new Set(s).size).toBe(s.length);
      for (const n of s) expect(p.adjective).toContain(n);
    }
  });
  it('reads 三台 and 八座 only as a pair', () => {
    for (const { x, p, note } of notes) {
      if (!p.adjective.includes('三台')) continue;
      const meets = sfsz(p.index).some((j) => x.has(j, '八座'));
      expect(!!line(note, '三台')).toBe(meets);
      if (meets) expect(line(note, '三台')).toMatch(/^(a pair together|paired with ⟨八座⟩)/);
    }
  });
  it('reads 天刑 as authority only at 寅, 卯, 酉 and 戌, and 陰煞 as a warning only beside a malefic', () => {
    for (const { x, p, note } of notes) {
      if (p.adjective.includes('天刑')) expect(line(note, '天刑')!.includes('well placed')).toBe('寅卯酉戌'.includes(p.branch));
      if (p.adjective.includes('陰煞')) expect(line(note, '陰煞')!.includes('working against you')).toBe(x.hasAny(p.index, SHA4).length > 0);
    }
  });
  it('counts one of the two 截空 palaces, the one matching the birth year’s polarity', () => {
    for (const x of charts) {
      const n = x.c.palaces.filter((p) => ['截路', '空亡'].some((s) => line(miscNote(x, p.index), s)));
      expect(n).toHaveLength(1);
      expect('子寅辰午申戌'.includes(n[0].branch)).toBe('甲丙戊庚壬'.includes(x.c.yearStem));
    }
  });
});
