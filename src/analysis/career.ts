// Career and industry fit: which fields of work the chart leans towards.
//
// The 全書 sorts work into 文 (civil), 武 (martial), trade and crafts, so it can't name modern
// industries by itself. The star → field table below follows the career entry for each star in
// a modern compilation, the 紫微斗數星性母本 (paraphrased, not quoted, since it is a modern work).
// 破軍 has no entry of its own there; its fields come from its pair entries and the 全書's 武職.
// The 全書's own lines on trade, finance, office work and the arts add to it where they apply.
//
// Score: the 官祿 palace's main stars count ×3, the 命宮's ×2 and the 財帛's ×1 (the three meet in
// one 三合). Two stars sharing a palace split its weight. An empty palace borrows from opposite.
// Some fields are named for many stars and some for few, so each score is then compared with that
// field's average over many charts: what stands out is what the chart has more of than most.
// The weights are this app's own; the text and the Methods page say so.

import { L } from '../i18n/lang';
import type { Finding } from './evaluate';
import { opp, sfsz, SHA4, type Ctx } from './predicates';
import { JUAN2 } from './rules/juan2';
import { MINOR_QUOTE, MUT_QUOTE, palaceTitle } from './rules/stars';
import type { Source } from './rules/types';

export type Field =
  | 'finance' | 'trade' | 'property' | 'public' | 'law' | 'research' | 'tech' | 'arts' | 'service' | 'uniform' | 'medicine';

export const FIELD_NAME: Record<Field, readonly [en: string, zh: string]> = {
  finance: ['Finance and accounting', '金融財會'],
  trade: ['Business and trade', '經商貿易'],
  property: ['Property', '房地產'],
  public: ['Public service and administration', '公職行政'],
  law: ['Law, media and public speaking', '法律傳媒與口才'],
  research: ['Teaching, research and writing', '教學研究與寫作'],
  tech: ['Engineering and technology', '工程技術'],
  arts: ['Arts and design', '藝術設計'],
  service: ['Hospitality, entertainment and lifestyle', '服務娛樂與生活風格'],
  uniform: ['Uniformed and physical work', '軍警與體能工作'],
  medicine: ['Medicine and care', '醫療照護'],
};
export const fieldName = (f: Field) => L(...FIELD_NAME[f]);

/** 2 = a main field for the star, 1 = also named. */
export const STAR_FIELDS: Record<string, Partial<Record<Field, 1 | 2>>> = {
  紫微: { public: 2, trade: 1, research: 1, tech: 1 },
  天機: { arts: 2, tech: 2, research: 2 },
  太陽: { trade: 2, service: 2, research: 1, public: 1 },
  武曲: { finance: 2, tech: 1, uniform: 1 },
  天同: { service: 2, public: 1, arts: 1, medicine: 1 },
  廉貞: { law: 2, uniform: 2, tech: 1, public: 1 },
  天府: { finance: 2, trade: 2, public: 1 },
  太陰: { property: 2, finance: 1, public: 1 },
  貪狼: { service: 2, arts: 1, uniform: 1 },
  巨門: { law: 2, research: 2, tech: 1 },
  天相: { service: 2, arts: 1, public: 1 },
  天梁: { public: 2, medicine: 2, law: 1 },
  七殺: { uniform: 2, medicine: 1, tech: 1 },
  破軍: { uniform: 2, trade: 1, tech: 1 },
};

const TABLE_BASIS: Source = {
  basis: '紫微斗數星性母本 (modern compilation), career entry for each main star, paraphrased. The classics name only broad kinds of work (civil, martial, trade, crafts), so the modern industries are later teachers’ readings. How much each palace counts, and the comparison with an average chart, are this app’s own choice',
};
/** What 化科, 化權 and 化祿 in the Career palace say about the kind of work. */
export const CAREER_BASIS: Source = { basis: '倪海廈 天紀 lectures (as noted by students, finalhopes.com): 化科 in 官祿 suits teaching, 化權 public office, 化祿 roles that handle money; consistent with the 全書 natures of 科 (主掌文墨) and 權 (掌判生殺)' };
const JUAN2_BASIS = '全書 卷二, 九官祿: what each main star means in the Career palace';
const CAISHU: Source = { verse: '武曲太陰多居財賦之任', work: '紫微斗數全書', section: '論諸星同垣各司所宜', basis: '全書 卷三: 武曲 or 太陰 in the Wealth palace points to posts handling money' };
const MARKET: Source = { verse: '經商紫府遇擎羊，武曲遷移利市場', work: '紫微斗數全書', section: '女命骨髓賦', basis: '全書 卷一, essay 論人有無商賈之命 (printed after the 女命骨髓賦): 武曲 in the Travel palace does well in the market' };
const CRAFT: Source = { verse: '遇有貪狼武曲在命化忌、加殺，必作細巧藝術之人也', work: '紫微斗數全書', section: '女命骨髓賦', basis: '全書 卷一, essay 論人命有無藝術者 (printed after the 女命骨髓賦): 貪狼 or 武曲 in the Life palace with 化忌 or malefics makes a fine craftsman or artist' };
const CRAFT_PAIR: Source = { verse: '巳亥安命正相宜，破軍廉貞居卯酉，細巧之人定藝奇', work: '紫微斗數全書', section: '女命骨髓賦', basis: '全書 卷一, essay 論人命有無藝術者 (printed after the 女命骨髓賦): 武曲 with 破軍 at 巳 or 亥, or 廉貞 with 破軍 at 卯 or 酉, gives rare skill' };
const CLERK: Source = { verse: '機月同梁作吏人', work: '紫微斗數全書', section: '斗數骨髓賦', basis: '全書 卷一: 天機, 太陰, 天同 and 天梁 meeting around the Life palace make an administrator' };

/** Mean and spread of each field's score over 1,000 random charts (1940–2013), default settings. */
export const FIELD_NORM: Record<Field, readonly [mean: number, sd: number]> = {
  finance: [2.52, 2.26], trade: [2.89, 1.96], property: [1.02, 1.6], public: [4.8, 2.55], law: [2.18, 1.7], research: [3.52, 3],
  tech: [3.24, 1.78], arts: [2.89, 1.87], service: [3.68, 1.89], uniform: [2.83, 3.7], medicine: [1.84, 1.78],
};

/** Against an average chart: clearly more, about the same, or less. */
export type FitLevel = 'strong' | 'some' | 'little';
export interface FieldFit {
  field: Field;
  score: number;
  /** Standard deviations above (+) or below (−) an average chart. */
  rel: number;
  level: FitLevel;
  /** What points to it, in the current language. */
  reasons: string[];
}
export interface CareerReading {
  /** Every field, best fit first. */
  fits: FieldFit[];
  finding: Finding;
}

const PALACES = [['官祿', 3], ['命宮', 2], ['財帛', 1]] as const;

export function readCareer(x: Ctx): CareerReading {
  const score = new Map<Field, number>();
  const reasons = new Map<Field, string[]>();
  const evidence: string[] = [];
  const sources: Source[] = [TABLE_BASIS];
  const add = (f: Field, n: number, why: string) => {
    score.set(f, (score.get(f) ?? 0) + n);
    const r = reasons.get(f) ?? reasons.set(f, []).get(f)!;
    if (!r.includes(why)) r.push(why);
  };

  for (const [name, weight] of PALACES) {
    const i = x.byName(name);
    const src = x.noMain(i) ? opp(i) : i;
    const stars = x.majors(src);
    for (const s of stars)
      for (const [f, n] of Object.entries(STAR_FIELDS[s] ?? {}) as [Field, number][])
        add(f, (n * weight) / stars.length, L(`⟨${s}⟩ (${palaceTitle(name)})`, `${palaceTitle(name)}⟨${s}⟩`));
    if (stars.length) {
      const list = stars.map((s) => `⟨${s}⟩`).join(L(' + ', '、'));
      evidence.push(L(`${palaceTitle(name)}, weight ${weight}: ${list} in ${x.label(src)}${src !== i ? ' (borrowed from opposite)' : ''}`, `${palaceTitle(name)}，權重${weight}：${list}在${x.label(src)}${src !== i ? '（借對宮）' : ''}`));
    }
    if (name === '官祿')
      for (const s of stars) {
        const e = JUAN2['官祿'].stars[s];
        if (e) sources.push({ verse: e[0], work: '紫微斗數全書', section: JUAN2['官祿'].section, basis: JUAN2_BASIS });
      }
  }

  // Signals beyond the main stars, each with its own source.
  const rule = (fields: [Field, number][], why: string, src: Source[]) => {
    for (const [f, n] of fields) add(f, n, why);
    evidence.push(why);
    sources.push(...src);
  };
  const guan = x.byName('官祿');
  const cai = x.byName('財帛');
  const muts = x.muts(guan);
  const mut = (k: '科' | '權' | '祿', fields: [Field, number][]) => {
    if (muts.some(([, m]) => m === k)) rule(fields, L(`化${k} in the Career palace`, `化${k}在官祿宮`), [MUT_QUOTE[k], CAREER_BASIS]);
  };
  mut('科', [['research', 3]]);
  mut('權', [['public', 3]]);
  mut('祿', [['finance', 2], ['trade', 2]]);

  const wen = [x.ming, guan].flatMap((i) => x.hasAny(i, ['文昌', '文曲']));
  for (const s of new Set(wen))
    rule([['research', 1], ['arts', 1]], L(`⟨${s}⟩, a literary star, in the Life or Career palace`, `文星⟨${s}⟩在命宮或官祿宮`), [MINOR_QUOTE[s]]);

  for (const s of x.hasAny(cai, ['武曲', '太陰'])) rule([['finance', 2]], L(`⟨${s}⟩ in the Wealth palace`, `⟨${s}⟩在財帛宮`), [CAISHU]);
  if (x.has(x.byName('遷移'), '武曲')) rule([['trade', 2]], L('⟨武曲⟩ in the Travel palace', '⟨武曲⟩在遷移宮'), [MARKET]);
  if (x.inSet(sfsz(x.ming), '天機', '太陰', '天同', '天梁')) rule([['public', 2]], L('⟨天機⟩, ⟨太陰⟩, ⟨天同⟩ and ⟨天梁⟩ meet around the Life palace', '⟨天機⟩、⟨太陰⟩、⟨天同⟩、⟨天梁⟩會於命宮三方四正'), [CLERK]);

  const pressed = x.hasMut(x.ming, '忌') || x.hasAny(x.ming, SHA4).length > 0;
  const craft = x.at(x.ming, '寅', '申', '巳', '亥', '丑', '未', '辰', '戌') ? x.hasAny(x.ming, ['貪狼', '武曲']) : [];
  if (pressed && craft.length) {
    const list = craft.map((s) => `⟨${s}⟩`).join(L(' and ', '、'));
    rule([['arts', 3]], L(`${list} in the Life palace with 化忌 or a malefic`, `${list}坐命，遇化忌或煞星`), [CRAFT]);
  }
  if ((x.at(x.ming, '巳', '亥') && x.has(x.ming, '武曲', '破軍')) || (x.at(x.ming, '卯', '酉') && x.has(x.ming, '廉貞', '破軍'))) {
    const list = x.majors(x.ming).map((s) => `⟨${s}⟩`).join(L(' and ', '、'));
    rule([['arts', 3]], L(`${list} in ${x.label(x.ming)}`, `${list}在${x.label(x.ming)}`), [CRAFT_PAIR]);
  }

  const fits: FieldFit[] = (Object.keys(FIELD_NAME) as Field[])
    .map((field) => {
      const n = score.get(field) ?? 0;
      const [mean, sd] = FIELD_NORM[field];
      const rel = (n - mean) / sd;
      return { field, score: n, rel, level: (rel >= 0.75 ? 'strong' : n > 0 && rel >= -0.5 ? 'some' : 'little') as FitLevel, reasons: reasons.get(field) ?? [] };
    })
    // Fields no star points to come last, however rare a signal for them is.
    .sort((p, q) => Number(q.score > 0) - Number(p.score > 0) || q.rel - p.rel);

  const strong = fits.filter((f) => f.level === 'strong').slice(0, 3);
  const low = fits.filter((f) => f.score === 0).slice(-2).reverse();
  const names = (fs: FieldFit[]) => {
    const n = fs.map((f) => L(FIELD_NAME[f.field][0].toLowerCase(), `「${FIELD_NAME[f.field][1]}」`));
    return L(n.length > 1 ? `${n.slice(0, -1).join('; ')}; and ${n.at(-1)}` : n[0], n.join('、'));
  };
  const lead = strong.length
    ? L(`Compared with an average chart, yours leans most towards ${names(strong)}.`, `與一般命盤相比，你的命盤最傾向${names(strong)}。`)
    : L(`No field stands out clearly in this chart; the nearest are ${names(fits.slice(0, 2))}.`, `此命盤沒有特別突出的領域，較接近的是${names(fits.slice(0, 2))}。`);
  const tail = low.length ? L(` No star here points to ${names(low)}, which is not the same as being unsuited to it.`, `沒有星曜指向${names(low)}，但這不等於不適合。`) : '';
  // The one star where the classic and the modern entry pull apart.
  const juStars = x.majors(x.noMain(guan) ? opp(guan) : guan);
  const split = juStars.includes('巨門') && strong.some((f) => f.field === 'research' || f.field === 'law')
    ? L(
        ' The sources disagree on ⟨巨門⟩ in the Career palace: the modern entry favours scholarship and speech, while the 全書 favours commanding roles and says desk careers don’t last (文人不耐久).',
        '關於⟨巨門⟩在官祿宮，兩種出處看法不同：現代條目偏向學術與口才，全書則偏向武職，並說「文人不耐久」。',
      )
    : '';
  const uniq = [...new Map(sources.map((s) => [`${s.verse ?? ''}|${s.basis}`, s])).values()];
  return {
    fits,
    finding: {
      id: 'career',
      text: lead + tail + split,
      evidence,
      sources: uniq,
    },
  };
}
