import { afterAll, describe, expect, it } from 'vitest';
import { buildChart, DEFAULT_SETTINGS } from '../src/engine/chart';
import { analyse } from '../src/analysis/evaluate';
import { readDecades } from '../src/analysis/decades';
import { readYear } from '../src/analysis/years';
import { stemMutagens, toModel, type Mut } from '../src/analysis/model';
import { STAR_MUT, STAR_MUT_BASIS, starMutText } from '../src/analysis/rules/starMut';
import { setLang } from '../src/i18n/lang';

const ORDER: Mut[] = ['祿', '權', '科', '忌'];
const pairs = [...new Set([...'甲乙丙丁戊己庚辛壬癸'].flatMap((s) => stemMutagens(s)!.map((star, k) => `${star}${ORDER[k]}`)))];

describe('star-specific 四化', () => {
  afterAll(() => setLang('en'));
  it('covers every pair of the common table except the three the book leaves open', () => {
    expect(pairs).toHaveLength(39);
    const missing = pairs.filter((p) => !STAR_MUT[p.slice(0, -1)]?.[p.slice(-1) as Mut]);
    expect(missing.sort()).toEqual(['右弼科', '左輔科', '破軍權'].sort());
  });
  it('holds no pair the common table never makes', () => {
    const have = Object.entries(STAR_MUT).flatMap(([s, m]) => Object.keys(m).map((k) => s + k));
    expect(have.filter((p) => !pairs.includes(p))).toEqual([]);
  });
  it('reads differently for different stars, and by brightness where the book does', () => {
    expect(starMutText('天機', '忌')).toContain('round in circles');
    expect(starMutText('武曲', '忌')).toContain('money is the sore point');
    expect(starMutText('太陰', '忌', '廟')).toContain('need not be feared');
    expect(starMutText('太陰', '忌', '陷')).not.toContain('need not be feared');
    expect(starMutText('左輔', '科')).toBe('');
    setLang('zh-TW');
    expect(starMutText('巨門', '祿')).toContain('靠口才得利');
    setLang('en');
  });
  it('reaches the birth, decade and year readings, with its source', () => {
    const c = toModel(buildChart('1979-06-20', 5, 'female', DEFAULT_SETTINGS), 'female', 5); // 己: 武貪梁曲
    const natal = analyse(c).palaces.flatMap((p) => p.findings).filter((f) => /\.mut\./.test(f.id));
    expect(natal).toHaveLength(4);
    const decades = readDecades(c).flatMap((d) => d.findings).filter((f) => /\.mut\./.test(f.id));
    const year = readYear(c, c.palaces.findIndex((p) => p.name === '命宮'), 2026).findings.filter((f) => /\.mut\./.test(f.id));
    for (const f of [...natal, ...decades, ...year]) {
      expect(f.text).toContain('The flavour of');
      expect(f.sources).toContain(STAR_MUT_BASIS);
    }
  });
});
