import { describe, expect, it } from 'vitest';
import { buildChart, DEFAULT_SETTINGS } from '../src/engine/chart';
import { toModel } from '../src/analysis/model';
import { readDecades } from '../src/analysis/decades';
import { Ctx, MAJOR14, opp } from '../src/analysis/predicates';
import { AGE, PERIOD, periodAge } from '../src/analysis/rules/periodStars';

const charts = Array.from({ length: 60 }, (_, k) => {
  const d = new Date(Date.UTC(1948 + ((k * 7) % 62), (k * 5) % 12, 1 + ((k * 11) % 28))).toISOString().slice(0, 10);
  const g = k % 2 ? 'female' : 'male';
  return toModel(buildChart(d, (k * 5) % 12, g, DEFAULT_SETTINGS), g, (k * 5) % 12);
});
const all = charts.flatMap((c) => readDecades(c).map((d) => ({ c, x: new Ctx(c), d })));

describe('stars in 10-year periods', () => {
  it('has a 全書 verse for all fourteen main stars, and one in every period', () => {
    expect(Object.keys(PERIOD).sort()).toEqual([...MAJOR14].sort());
    for (const { x, d } of all) {
      const src = x.noMain(d.index) ? opp(d.index) : d.index;
      const f = d.findings.find((q) => q.id.endsWith('.verse'))!;
      expect(f.sources).toHaveLength(x.majors(src).length);
    }
  });
  it('uses both the good and the hard verse of each star somewhere', () => {
    const seen = new Set(all.flatMap(({ d }) => d.findings.find((q) => q.id.endsWith('.verse'))!.sources.map((s) => s.verse)));
    for (const [star, e] of Object.entries(PERIOD)) {
      expect(seen, star).toContain(e.good.src.verse);
      if (e.hard) expect(seen, star).toContain(e.hard.src.verse);
    }
  });
  it('covers the working years without gaps or overlaps for each star it knows', () => {
    for (const [star, bands] of Object.entries(AGE))
      for (let n = 2; n <= 10; n++) expect(bands.filter((b) => n >= b.from && n <= b.to), `${star} ${n}`).toHaveLength(1);
  });
  it('says the verses are meant for adults in the childhood period only', () => {
    for (const { d } of all) expect(d.findings.find((q) => q.id.endsWith('.verse'))!.text.includes('adults in mind')).toBe(d.range[0] <= 10);
  });
  it('counts the first period as 1 whatever age it starts at', () => {
    for (const { d } of all) {
      const f = d.findings.find((q) => q.id.endsWith('.age'));
      if (f) expect(f.evidence[0]).toContain(`number ${Math.floor((d.range[0] - 1) / 10) + 1},`);
    }
  });
  it('gives 太陽 by age only where it isn’t weak, as the book says', () => {
    for (const { x, d } of all) {
      const src = x.noMain(d.index) ? opp(d.index) : d.index;
      if (x.has(src, '太陽')) expect(!!periodAge(x, src, '太陽', 4)).toBe(!x.fallen(src, '太陽'));
    }
  });
});
