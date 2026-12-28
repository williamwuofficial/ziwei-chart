// The miscellaneous stars (雜曜): small touches that colour a palace, never decide it. The chart
// shows them under Details; each palace card explains the ones it holds in a folded note.
//
// The 全書 gives placement rules for them and little else, so most notes paraphrase a modern
// compilation, the 紫微斗數星性母本. 天刑, 紅鸞 and 天喜 quote the 全書, and the pairs 三台八座 and
// 龍池鳳閣 the older 《紫微斗數》 of the 道藏. They don't touch any rating.
//
// Left out on purpose: 天傷 and 天使 (always in the Friends and Health palaces, so they say nothing
// about one chart rather than another), 天月 (a sickness star), and the book's readings of death,
// illness, bereavement and people's looks.

import { L } from '../../i18n/lang';
import type { PalaceName } from '../model';
import { sfsz, SHA4, type Ctx } from '../predicates';
import type { Source } from './types';

type Text = readonly [en: string, zh: string];
interface MiscStar {
  text: Text;
  /** A more specific line where the source gives one for a palace; replaces `text`. */
  at?: Partial<Record<PalaceName, Text>>;
}

export const MISC_BASIS: Source = {
  basis: '紫微斗數星性母本 (modern compilation), entries for the miscellaneous stars, paraphrased and softened. The 全書 says where most of them go but not what they mean',
};
const XING: Source = { verse: '天刑未必是凶星，入廟名為天喜神', work: '紫微斗數全書', section: '問天刑星所主若何', basis: '全書 卷一: 天刑 isn’t always unlucky; at 寅, 卯, 酉 and 戌 it brings authority' };
const LUAN: Source = { verse: '年少婚姻喜事奇', work: '紫微斗數全書', section: '安身命例', basis: '全書 卷二 安紅鸞天喜訣: 紅鸞, always opposite 天喜, favours marriage in the first half of life' };
const TAIZUO: Source = { verse: '掌天機清貴之宿', work: '紫微斗數', section: '紫微斗數卷之一', basis: '道藏 《紫微斗數》: 三台 and 八座 are read as a pair, for standing and learning' };
const LONGFENG: Source = { verse: '乃天上德管文明之宿', work: '紫微斗數', section: '紫微斗數卷之一', basis: '道藏 《紫微斗數》: 龍池 and 鳳閣 are read as a pair, for refinement and learning' };
const EXTRA: Record<string, Source> = { 天刑: XING, 紅鸞: LUAN, 天喜: LUAN, 三台: TAIZUO, 八座: TAIZUO, 龍池: LONGFENG, 鳳閣: LONGFENG };

const LONE: Text = ['an independent streak and a need for time alone', '較獨立，需要獨處的時間'];
const LONE_SPOUSE: Text = ['time apart, or two people who each need their own space', '聚少離多，或兩人各自需要空間'];
const HONOUR: Text = ['recognition and a good name', '名聲與肯定'];
const HONOUR_AT: MiscStar['at'] = { 官祿: ['honours at work', '事業上得榮譽'], 財帛: ['income that follows from a good reputation', '因名聲而得財'] };
const VIRTUE: Text = ['a protective touch: good advice and help when things go wrong', '有保護作用：遇事有人指點和扶助'];
const RELIEF: Text = ['trouble tends to be talked through and defused', '麻煩較容易化解，大事化小'];
const VOID_MIND: Text = ['a broad, unhurried mind', '度量寬大，心境從容'];
const CUT: Text = ['unexpected snags, and daydreams that don’t get finished', '容易節外生枝，想法多而未必完成'];

export const MISC: Record<string, MiscStar> = {
  // Romance and celebration
  紅鸞: { text: ['celebrations and easy contact with people; favours romance and marriage earlier in life', '喜慶與人緣；較早的人生階段利於戀愛和婚姻'] },
  天喜: { text: ['sociable and cheerful, fond of company and going out', '喜熱鬧、有人緣，愛出遊'] },
  天姚: { text: ['charm, and feelings that spring up by chance', '有魅力，感情常在偶然中發生'], at: { 夫妻: ['a relationship that starts from an unplanned meeting', '姻緣多少帶有不期而遇的性質'] } },
  咸池: { text: ['attraction, style and an eye for beauty; also a taste for pleasure and spending', '異性緣、講究儀容、有美感；也愛享樂和花費'] },
  // Talent and standing
  龍池: { text: ['skill and refinement', '才藝與文采'] },
  鳳閣: { text: ['elegance and an artistic touch', '風采與藝術氣質'] },
  三台: { text: ['standing and stability', '地位與安定'] },
  八座: { text: ['standing and stability', '地位與安定'] },
  恩光: { text: ['honours won as a reward', '因獎勵而來的榮譽'] },
  天貴: { text: ['favour and recognition', '受人賞識'] },
  台輔: { text: HONOUR, at: HONOUR_AT },
  封誥: { text: HONOUR, at: HONOUR_AT },
  天官: { text: ['a clever, unhurried nature, more drawn to learning or art than to rank', '聰明而喜清閒，較適合學術或藝術，不重權位'] },
  天福: { text: ['sincere, quick to help and easily contented', '誠實、熱心助人，容易知足'] },
  天才: { text: ['a practical, quick-thinking kind of cleverness', '思想敏捷，才智偏向實用'] },
  天壽: {
    text: ['steadiness and staying power', '穩定而持久'],
    at: {
      夫妻: ['a noticeable age gap between partners', '與伴侶年齡差距較大'],
      兄弟: ['a noticeable age gap between siblings', '與兄弟姊妹年齡差距較大'],
      子女: ['a noticeable age gap with children', '與子女年齡差距較大'],
      父母: ['a noticeable age gap with parents', '與父母年齡差距較大'],
    },
  },
  天廚: { text: ['good food and a discerning taste', '講究飲食，懂得品味'] },
  天巫: {
    text: ['promotion and growing influence, with an interest in spiritual matters', '升遷與影響力增加，也對宗教心靈有興趣'],
    at: { 田宅: ['property or a business passed down from elders', '得長輩的家產或現成事業'], 父母: ['support or an inheritance from elders', '得長輩庇蔭或遺產'] },
  },
  // Help
  解神: { text: RELIEF },
  年解: { text: RELIEF },
  天德: { text: VIRTUE },
  月德: { text: VIRTUE },
  // Solitude and inner life
  華蓋: { text: ['drawn to philosophy, religion or art, with views of its own', '喜好哲理、宗教或藝術，有獨到見解'] },
  孤辰: { text: LONE, at: { 夫妻: LONE_SPOUSE } },
  寡宿: { text: LONE, at: { 夫妻: LONE_SPOUSE, 福德: ['an independent spirit', '精神獨立'] } },
  天空: { text: ['ideas over possessions, and an interest in spiritual questions', '重想法而輕物質，對心靈問題有興趣'] },
  天哭: { text: ['a tendency to brood and work too hard', '容易多愁、勞碌'] },
  天虛: { text: ['worry, and things that look better than they are', '容易憂慮，事情可能華而不實'] },
  // Friction
  天刑: { text: ['strict, proud and hard-working, happiest with clear rules', '嚴謹、自負而勤勞，適合有規範的環境'] },
  陰煞: { text: ['quiet here, with no malefic star beside it', '同宮無煞星，影響輕微'] },
  蜚廉: { text: ['gossip behind your back', '背後有人閒話'], at: { 財帛: ['money comes, but with side issues', '雖得財，但多枝節'] } },
  破碎: { text: ['small breakages in plans; the book gives it little weight in a birth chart', '計畫上的小波折；書中認為在本命盤作用不大'] },
  截路: { text: CUT, at: { 福德: VOID_MIND } },
  空亡: { text: CUT, at: { 福德: VOID_MIND } },
  旬空: { text: ['promises that turn out thinner than they sound', '事情容易不夠實在，成果打折'] },
};

/** Pairs the sources read together: each counts for much more when both bear on the palace. */
const PAIRS: readonly [a: string, b: string, text: Text][] = [
  ['三台', '八座', ['higher standing, with work or property better known and more secure', '能提高地位，使事業或財產更有名聲、更安定']],
  ['龍池', '鳳閣', ['talent in the arts and design, and help in exams', '主才藝，利於藝術設計和考試']],
  ['恩光', '天貴', ['awards, and practical advantages in competition', '主獎勵，在競爭中得利']],
];
const VOIDS = ['截路', '空亡', '旬空'];
const YANG = '子寅辰午申戌';
/** Order within a note: the more telling stars first. */
const ORDER = Object.keys(MISC);

export interface MiscItem {
  stars: string[];
  text: string;
}
export interface MiscNote {
  items: MiscItem[];
  sources: Source[];
}

/** What the miscellaneous stars in a palace add, or undefined when there is nothing to say. */
export function miscNote(x: Ctx, i: number): MiscNote | undefined {
  const here = ORDER.filter((s) => x.p(i).adjective.includes(s));
  const name = x.p(i).name;
  const reach = sfsz(i);
  const yangYear = '甲丙戊庚壬'.includes(x.c.yearStem);
  const items: MiscItem[] = [];
  const used = new Set<string>();
  const say = (stars: string[], t: Text) => {
    items.push({ stars, text: L(t[0], t[1]) });
    stars.forEach((s) => used.add(s));
  };

  for (const s of here) {
    if (used.has(s)) continue;
    // A void on the other polarity from the birth year is a side void (旁空), which doesn't count.
    if (VOIDS.includes(s) && YANG.includes(x.p(i).branch) !== yangYear) continue;

    const pair = PAIRS.find(([a, b]) => a === s || b === s);
    if (pair) {
      const [a, b, t] = pair;
      // The pair may sit together or meet from the 三方四正.
      if (reach.some((j) => x.has(j, a)) && reach.some((j) => x.has(j, b))) {
        const other = s === a ? b : a;
        if (here.includes(other)) say([a, b], [`a pair together: ${t[0]}`, `成對同宮，${t[1]}`]);
        else say([s], [`paired with ⟨${other}⟩ from the 三方四正: ${t[0]}`, `與⟨${other}⟩在三方四正成對，${t[1]}`]);
        continue;
      }
      // 三台 and 八座 are not read alone.
      if (s === '三台' || s === '八座') continue;
    }
    const strong = x.hasAny(i, ['貪狼', '廉貞']);
    if (s === '天刑' && x.at(i, '寅', '卯', '酉', '戌')) say([s], ['well placed here: authority, and a gift for law, medicine or scholarship', '此處入廟：有權威，長於法律、醫藥或學術']);
    else if (s === '陰煞' && x.hasAny(i, SHA4).length) say([s], ['with a malefic star beside it: watch for someone working against you quietly', '同宮有煞星：留意暗中作對的人']);
    else if (s === '咸池' && strong.length) say([s], [`${MISC[s].text[0]}; stronger beside ⟨${strong[0]}⟩`, `${MISC[s].text[1]}；與⟨${strong[0]}⟩同宮更明顯`]);
    else if (s === '華蓋' && x.hasAny(i, ['文昌', '文曲']).length) say([s], ['with a literary star beside it: original thinking in philosophy or the arts', '同宮有文星：在哲學或文藝上有獨到之見']);
    else {
      const t = MISC[s].at?.[name] ?? MISC[s].text;
      // Stars that say the same thing (天德 and 月德, 台輔 and 封誥) share a line.
      const same = here.filter((o) => o !== s && !used.has(o) && !VOIDS.includes(o) && (MISC[o].at?.[name] ?? MISC[o].text) === t);
      say([s, ...same], t);
    }
  }
  if (!items.length) return undefined;
  const sources = [...new Set(items.flatMap((m) => m.stars).map((s) => EXTRA[s]).filter((v): v is Source => !!v))];
  return { items, sources: [MISC_BASIS, ...sources] };
}
