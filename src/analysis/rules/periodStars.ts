// What a main star means when a 10-year period (大限) runs through its palace.
//  - PERIOD: the 全書 卷二 入限吉凶訣, verses for each of the 14 stars, with the condition each
//    verse sets (a weak star, malefics in the palace, a transformation on the star).
//  - AGE: how eight of the stars play out at different ages, paraphrased from a modern compilation,
//    the 紫微斗數星性母本. It has no such section for 太陰, 巨門, 天相, 天梁, 七殺 or 破軍.
// The verses' talk of death, bloodshed and ruined households is left out of the readings.

import { L } from '../../i18n/lang';
import type { Mut } from '../model';
import { KONGJIE, sfsz, SHA4, type Ctx } from '../predicates';
import type { Source } from './types';

type Text = readonly [en: string, zh: string];
interface Reading {
  text: Text;
  src: Source;
}
/** What the verses' conditions look at. */
interface Setting {
  x: Ctx;
  /** The period's palace, and the palace whose stars it uses (opposite when empty). */
  i: number;
  src: number;
  star: string;
  /** Transformations on the star, from the birth year or this period. */
  muts: Mut[];
}
interface PeriodStar {
  good: Reading;
  /** The harder verse, and when it applies. */
  hard?: Reading & { when(s: Setting): boolean };
}

const VERSE_BASIS = '全書 卷二 入限吉凶訣: what each star brings when a 10-year period or year reaches it';
const weak = (s: Setting) => s.x.fallen(s.src, s.star);
const pressed = (s: Setting, names: readonly string[] = [...SHA4, ...KONGJIE]) => s.x.hasAny(s.i, names).length > 0;
const helped = (s: Setting, ...ks: Mut[]) => s.muts.some((k) => ks.includes(k));

export const PERIOD: Record<string, PeriodStar> = {
  紫微: {
    good: { text: ['fortune and standing rise, most of all with lucky stars around it', '福祿興旺，地位提升，有吉星相會時尤佳'], src: { verse: '紫微垣內吉星臨，二限相逢福祿興', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => s.x.inSet(sfsz(s.src), '七殺', '破軍', '貪狼'), text: ['a good sign in itself, but the three stars of change around it make for an unsettled stretch', '本身是吉兆，但三方有殺破狼，這段時間較多變動'], src: { verse: '紫微入限本為祥，只恐三方殺破狼', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  天機: {
    good: { text: ['a time to do great things, with useful people met along the way', '大有作為，出入經營多遇貴人'], src: { verse: '男女二限值天機，科權祿逢大有為', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => !helped(s, '祿', '權', '科'), text: ['restless: plenty going on at home and outside it', '不得安寧：家事紛紛，外事也多'], src: { verse: '天機照限不安寧，家事紛紛外事多', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  太陽: {
    good: { text: ['income and work grow, and it favours marriage and children', '添財進業，也利於婚姻和子女'], src: { verse: '二限偏宜見太陽，添財進業福非常', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: weak, text: ['the Sun is weak here, so expect delays and unplanned spending', '太陽在此落陷，多阻滯和意外開支'], src: { verse: '太陽守限有多般，陷地須防惡殺侵', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  武曲: {
    good: { text: ['money prospers', '財運興旺'], src: { verse: '大小二限逢武曲，若還入廟主財興', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => weak(s) || pressed(s), text: ['watch for debt and disputes over money or rules', '留意負債，以及錢財或法規上的糾紛'], src: { verse: '常庶遇之還負債', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  天同: {
    good: { text: ['a happy time at home, with income growing; good for starting something', '喜氣盈門，財祿增添，宜於創造'], src: { verse: '人生二限值天同，喜氣盈門萬事榮', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: weak, text: ['good things come, but something is always missing', '事情美中不足'], src: { verse: '陷地須防惡殺沖，作事美中終不足', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  廉貞: {
    good: { text: ['savings grow and you rise by getting on with people', '財物多有蓄積，任事得人，地位提升'], src: { verse: '廉貞入限旺宮臨，喜逢吉曜福駢臻', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => weak(s) || pressed(s, ['擎羊', '天刑']) || helped(s, '忌'), text: ['a time to stay clear of quarrels and keep within the rules', '宜避開爭執，凡事守法'], src: { verse: '大小二限遇廉貞，更有天刑忌刃侵', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  天府: {
    good: { text: ['plans go the way you hoped, and home and savings are comfortable', '謀事稱心，家道與積蓄豐足'], src: { verse: '南斗尊星入限來，所為謀事稱心懷', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  太陰: {
    good: { text: ['money comes in and things go smoothly; it favours marriage, children and buying a home', '財祿豐盈，諸事順利；利於嫁娶、添丁和置產'], src: { verse: '太陰星曜限中逢，財祿豐盈百事通', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: weak, text: ['the Moon is out of its hours here, so losses and regrets are more likely', '太陰在此反背，較易有破耗和懊悔'], src: { verse: '限至太陰居反背，不喜羊陀三方會', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  貪狼: {
    good: { text: ['work goes smoothly, with a chance of sudden gains', '事情和諧順利，有機會突然得財'], src: { verse: '北斗貪狼入限來，若還入廟事和諧', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: weak, text: ['the advice is restraint: gambling and indulgence drain money', '宜節制慾望：賭博和放縱會耗財'], src: { verse: '限至貪狼陷不良，只宜節欲息災傷', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  巨門: {
    good: { text: ['what you go after succeeds; disputes come up but turn out well', '求謀多成；雖有口舌，也能逢凶化吉'], src: { verse: '巨門主限化權星，最喜求謀萬事成', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => !helped(s, '權'), text: ['worries and arguments, so choose words with care and keep out of lawsuits', '多煩惱和爭論，宜慎言，避免訴訟'], src: { verse: '巨門入限動人愁', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  天相: {
    good: { text: ['what you set out to do works, and there is time to enjoy it', '謀事多能如意，也能悠遊享福'], src: { verse: '動作謀為皆遂意，悠遊享福自然來', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => pressed(s, ['擎羊', '陀羅', '地空', '地劫']), text: ['malefics here bring arguments and trouble with paperwork', '此處有煞星，易有口舌和文書上的麻煩'], src: { verse: '羊陀空劫重相會，口舌官災禍亦連', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  天梁: {
    good: { text: ['among the best of periods: promotion and steady plenty', '最為吉利：升遷進祿，衣食豐足'], src: { verse: '限至天梁最是良，猶如秋菊吐馨香', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => pressed(s, SHA4), text: ['protective, but with malefics here expect one real hurdle', '仍有庇蔭，但此處有煞星，要防一次關卡'], src: { verse: '若遇火鈴羊陀合', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  七殺: {
    good: { text: ['with 天府 facing it, things settle and the household prospers', '對宮有天府來朝，從容和緩，家道興發'], src: { verse: '從容和緩家道發，對宮天府正來朝', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => weak(s) || pressed(s), text: ['hard going: everything takes effort, and some of it is lost', '作事艱難，費力而易有所失'], src: { verse: '七殺之星主啾唧，作事艱難俱有失', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
  破軍: {
    good: { text: ['change brings fortune', '變動中帶來福祿'], src: { verse: '破軍入限要推詳，廟地方知福祿昌', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
    hard: { when: (s) => weak(s) || pressed(s), text: ['guard against losses and heavy spending', '宜防破耗和大筆開支'], src: { verse: '殺湊破軍防破耗', work: '紫微斗數全書', section: '一命宮', basis: VERSE_BASIS } },
  },
};

export const AGE_BASIS: Source = {
  basis: '紫微斗數星性母本 (modern compilation), sections on how a star plays out in the first, second and later 10-year periods, paraphrased. It covers eight of the fourteen main stars',
};
interface AgeBand {
  /** First and last period this applies to, counting the first 10-year period as 1. */
  from: number;
  to: number;
  text: Text;
  /** Used instead when the star is weak; null when the book limits the line to a bright star. */
  weak?: Text | null;
}

export const AGE: Record<string, AgeBand[]> = {
  紫微: [
    { from: 2, to: 3, text: ['sights are set high while young, and pride can let good chances go by, in love as well', '年輕時眼光高，容易因自負而錯過好機會，感情上也是'] },
    { from: 4, to: 5, text: ['the prime years to build something, with helper stars above all', '正是創業立業的黃金時期，有吉星相助時尤佳'] },
    { from: 6, to: 12, text: ['the book finds this star too forceful for later years, so ease off and let others lead', '書中認為年長者不宜行太旺的運，宜放慢腳步，讓別人出面'] },
  ],
  天機: [
    { from: 2, to: 2, text: ['lively, curious and always on the move', '活潑好動，好奇心重'] },
    { from: 3, to: 5, text: ['sociable and adaptable, with many plans in play and a busy body and mind', '社交靈活，計畫多，奔波而勞心勞力'] },
    { from: 6, to: 12, text: ['shrewd and seasoned, drawing on experience', '老謀深算，經驗與智慧成熟'] },
  ],
  太陽: [
    { from: 1, to: 2, text: ['bright, warm-hearted and eager, acting before thinking', '聰明熱情、活潑好動，但不多加思考'], weak: null },
    { from: 3, to: 3, text: ['ambitious and generous, making friends easily and led by feeling', '志氣高、豪爽，社交圓滿，處事重感情'], weak: null },
    { from: 4, to: 4, text: ['judgement catches up with talent: a time to shine and to start something of your own', '理智漸強，才藝盡顯，有白手創業的能力和幹勁'], weak: null },
    { from: 5, to: 12, text: ['firm ground to stand on, but a shorter temper, so keep an eye on home life', '創業已有基礎，但性格轉為剛強急躁，家庭要多用心'], weak: null },
  ],
  武曲: [
    { from: 2, to: 3, text: ['hot-headed and competitive while young, so rewards come slowly', '年輕氣盛、好勝，較晚才見成果'] },
    { from: 4, to: 4, text: ['hard work and rivalry, with money to be made where things are in flux', '勞心勞力、競爭激烈，可在變動中得財'] },
    { from: 5, to: 12, text: ['money comes from know-how more than effort', '以智取財，勝於以力取財'] },
  ],
  天同: [
    { from: 1, to: 2, text: ['looked after and indulged by parents', '得父母的庇蔭和寵愛'] },
    { from: 3, to: 5, text: ['the modern book is cooler for these working years: little push, so better to hold steady than to launch something', '現代書對這段壯年時期較保留：衝勁不足，宜守成，不宜開創'] },
    { from: 6, to: 12, text: ['a time to relax and enjoy life', '晚年安逸，可以享福'] },
  ],
  廉貞: [
    { from: 2, to: 3, text: ['impulsive and easily led while young, so company matters', '年輕時衝動，容易盲從，交友要謹慎'] },
    { from: 4, to: 4, text: ['clever but restless; shortcuts are the trap', '聰明而不易平靜，切忌走捷徑'] },
    { from: 5, to: 12, text: ['steadier, with work opening up', '較為穩重，事業漸入佳境'], weak: ['steadier, though disputes over rules or paperwork are possible', '較為穩重，但要防法規或文書上的糾紛'] },
  ],
  天府: [
    { from: 1, to: 2, text: ['quick to learn and well behaved, good at school', '聰明乖巧，讀書成績好'] },
    { from: 3, to: 3, text: ['confidence can tip into pride, and things can change suddenly', '容易恃才而驕，也易有突變'] },
    { from: 4, to: 5, text: ['money on a sound footing, and steady growth', '經濟有基礎，在穩定中發展'] },
    { from: 6, to: 12, text: ['still good, but better to be conservative than to keep up appearances', '仍佳，但宜保守，不要只顧外表風光'] },
  ],
  貪狼: [
    { from: 1, to: 3, text: ['a slow start: this star comes good after thirty or so', '起步較慢，約三十歲以後才漸入佳境'] },
    { from: 4, to: 4, text: ['things pick up from here; take your gains before wanting more', '從此漸入佳境，宜見好就收'] },
    { from: 5, to: 12, text: ['better still, for those who build patiently and don’t rush', '更上層樓，凡事慢工細活，不可操之過急'] },
  ],
};

export interface PeriodReading {
  star: string;
  text: string;
  sources: Source[];
}

/** The 全書's verse reading for a star when a 10-year period reaches it. */
export function periodVerse(x: Ctx, i: number, src: number, star: string, decadeMut?: readonly string[]): PeriodReading | undefined {
  const e = PERIOD[star];
  if (!e) return undefined;
  const natal = x.muts(src).filter(([s]) => s === star).map(([, k]) => k);
  const own = (['祿', '權', '科', '忌'] as const).filter((_, k) => decadeMut?.[k] === star);
  const r = e.hard?.when({ x, i, src, star, muts: [...natal, ...own] }) ? e.hard : e.good;
  return { star, text: L(r.text[0], r.text[1]), sources: [r.src] };
}

/** How the star plays out at this age, where the modern book says; `nth` counts periods from 1. */
export function periodAge(x: Ctx, src: number, star: string, nth: number): PeriodReading | undefined {
  const band = AGE[star]?.find((b) => nth >= b.from && nth <= b.to);
  if (!band) return undefined;
  const t = x.fallen(src, star) && band.weak !== undefined ? band.weak : band.text;
  return t ? { star, text: L(t[0], t[1]), sources: [AGE_BASIS] } : undefined;
}
