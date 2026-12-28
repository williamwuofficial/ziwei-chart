import { describe, expect, it } from 'vitest';
import { buildChart, DEFAULT_SETTINGS } from '../src/engine/chart';
import { toModel } from '../src/analysis/model';
import { Ctx, MAJOR14 } from '../src/analysis/predicates';
import { FIELD_NAME, FIELD_NORM, readCareer, STAR_FIELDS, type Field } from '../src/analysis/career';

const model = (d: string, t: number, g: 'male' | 'female') => toModel(buildChart(d, t, g, DEFAULT_SETTINGS), g, t);
const sweep = Array.from({ length: 240 }, (_, k) => {
  const d = new Date(Date.UTC(1945 + ((k * 7) % 65), (k * 5) % 12, 1 + ((k * 11) % 28))).toISOString().slice(0, 10);
  return new Ctx(model(d, (k * 5) % 12, k % 2 ? 'female' : 'male'));
});
const read = sweep.map((x) => ({ x, r: readCareer(x) }));

describe('career fit', () => {
  it('covers every main star and only known fields', () => {
    expect(Object.keys(STAR_FIELDS).sort()).toEqual([...MAJOR14].sort());
    const used = new Set(Object.values(STAR_FIELDS).flatMap((f) => Object.keys(f)));
    expect([...used].sort()).toEqual(Object.keys(FIELD_NAME).sort());
  });
  it('lists all fields best first, each backed by a reason when it scores', () => {
    for (const { r } of read) {
      expect(r.fits).toHaveLength(Object.keys(FIELD_NAME).length);
      r.fits.forEach((f, i) => {
        const p = r.fits[i - 1];
        if (p && p.score > 0 === f.score > 0) expect(p.rel).toBeGreaterThanOrEqual(f.rel);
        if (p && p.score === 0) expect(f.score).toBe(0);
        expect(f.reasons.length > 0).toBe(f.score > 0);
      });
      expect(r.finding.sources.length).toBeGreaterThan(1);
    }
  });
  // Not "come first": the source always names engineering alongside another main field.
  it('lets every field stand out for some charts, and none lead most of them', () => {
    const out = new Set(read.flatMap(({ r }) => r.fits.filter((f) => f.level === 'strong').map((f) => f.field)));
    expect([...out].sort()).toEqual(Object.keys(FIELD_NAME).sort());
    const top: Partial<Record<Field, number>> = {};
    for (const { r } of read) top[r.fits[0].field] = (top[r.fits[0].field] ?? 0) + 1;
    expect(Math.max(...Object.values(top))).toBeLessThan(read.length * 0.3);
  });
  it('keeps the stored averages close to what charts really score', () => {
    for (const f of Object.keys(FIELD_NORM) as Field[]) {
      const mean = read.reduce((a, { r }) => a + r.fits.find((q) => q.field === f)!.score, 0) / read.length;
      expect(Math.abs(mean - FIELD_NORM[f][0])).toBeLessThan(FIELD_NORM[f][1] * 0.35);
    }
  });
  it('says so where the 全書 and the modern entry disagree on 巨門', () => {
    const f = readCareer(new Ctx(model('1979-06-20', 5, 'female'))).finding;
    expect(f.text).toContain('文人不耐久');
  });
  it('quotes the 全書 on money posts and the market only where the star sits there', () => {
    for (const { x, r } of read) {
      const has = (v: string) => r.finding.sources.some((s) => s.verse?.startsWith(v));
      expect(has('武曲太陰多居')).toBe(x.hasAny(x.byName('財帛'), ['武曲', '太陰']).length > 0);
      expect(has('經商紫府')).toBe(x.has(x.byName('遷移'), '武曲'));
    }
  });
});
