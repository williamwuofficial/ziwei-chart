// What each 四化 means on the particular star that carries it, e.g. 天機化忌 (plans that go round
// in circles) against 武曲化忌 (money tied up). The 全書 describes 祿, 權, 科 and 忌 in general and
// hardly by star, so these paraphrase a modern compilation, the 紫微斗數星性母本. Left out: its
// predictions of illness, accidents, prison and early death, and its lines about women.
//
// No entry (the general reading stands alone): 左輔化科 and 右弼化科, which the book doesn't cover;
// 破軍化權, which it mentions only inside one person's chart; and the pairs only other schools use
// (太陽化科, which it rules out, 天府化科, 天同化科 and 天相化忌).

import { L } from '../../i18n/lang';
import type { Brightness, Mut } from '../model';
import type { Source } from './types';

type Text = readonly [en: string, zh: string];
interface StarMut {
  text: Text;
  /** Added when the star is bright (廟旺) or weak (陷/不), where the book tells them apart. */
  bright?: Text;
  weak?: Text;
}

export const STAR_MUT_BASIS: Source = {
  basis: '紫微斗數星性母本 (modern compilation), notes on each star’s own transformations, paraphrased and softened. The 全書 describes the four transformations in general, not star by star',
};

export const STAR_MUT: Record<string, Partial<Record<Mut, StarMut>>> = {
  紫微: {
    權: { text: ['authority becomes real, above all with helpers around it; without them it’s a title with little behind it.', '權威落到實處，有吉星相輔時尤其明顯；無人相輔，則有名無實。'] },
    科: { text: ['a respected name and a good front, though reputation can run ahead of substance.', '有聲名、有體面，但名聲有時走在實質前面。'] },
  },
  天機: {
    祿: {
      text: ['plans work out and contacts multiply, with a chance of moving up; there are still more ideas than finished work.', '計畫容易如願，人緣廣，有升遷的機會；只是想的仍比做的多。'],
      weak: ['Placed weakly here, it can look better than it is, such as a promotion in name only.', '此處落陷，容易華而不實，例如名升實降。'],
    },
    權: { text: ['the thinker takes the initiative by moving, changing post by choice or striking out alone, with a stubborn streak.', '善思者轉為主動：遷動、自己選擇換職或出外開創，性格也較固執。'] },
    科: {
      text: ['ideas and plans win praise and backing.', '構想和計畫得到讚賞與支持。'],
      weak: ['Placed weakly here, the praise may be more than the plan deserves.', '此處落陷，名聲可能超過計畫本身的分量。'],
    },
    忌: { text: ['plans go round in circles, sums come out wrong and the mind won’t switch off; the same energy does better in study, research or invention than in business.', '計畫反覆波折，容易失算，思慮停不下來；這股心力用在讀書、研究或發明，比用在經商好。'] },
  },
  太陽: {
    祿: {
      text: ['name and income arrive together, but generosity sends a good part of it out again.', '名利一同到來，但因為慷慨，總有一部分又花出去。'],
      weak: ['Placed weakly here, it’s more show than gain, and the money takes effort.', '此處落陷，多是表面風光，錢財要辛勞才得。'],
    },
    權: {
      text: ['everything is tackled head-on, with real presence and a very full diary.', '凡事積極主動，有威儀，但也非常忙碌。'],
      weak: ['Placed weakly here, the ability is there but meets more setbacks and gossip.', '此處落陷，雖有才華，但較多挫折和是非。'],
    },
    忌: {
      text: ['sudden arguments, talk about your name, and money going out here and there without a plan; steady employment suits it better than going it alone.', '突然的口舌紛爭、名聲上的是非，錢財也會沒有計畫地零散花掉；安穩受僱比獨自打拚合適。'],
      bright: ['Placed well here, there is still room for work to grow.', '此處廟旺，事業仍有發展的空間。'],
      weak: ['Placed weakly here, it is felt more.', '此處落陷，感受較重。'],
    },
  },
  武曲: {
    祿: { text: ['the most direct money signal of all, with income from business and hard work.', '最實在的財星訊號：靠經商和實幹得財。'] },
    權: { text: ['decisive command, good for leadership and for business, but it can turn overbearing.', '果決而有權威，利於領導和經商，但容易獨斷固執。'] },
    科: { text: ['polish and a good name, suited to professional or civil work, with sound finances.', '有修養、易成名，利於文職或專業工作，財運也不錯。'] },
    忌: { text: ['money is the sore point, with disputes or investments slow to come back, so earnings don’t pile up; a technical skill is steadier ground.', '癥結在錢：財務糾紛、投資難以收回，有財而無庫；有一技之長較為穩當。'] },
  },
  天同: {
    祿: { text: ['a pleasant, easy-going stretch, better for enjoying life than for breaking new ground.', '輕鬆愉快，適合享受生活，較不利於開創。'] },
    權: { text: ['the easy-going star finds drive and willpower, and moods grow steadier.', '安逸之星有了主動和意志力，情緒也較穩定。'] },
    忌: { text: ['calm on the surface and unsettled underneath; the comforts are there but hard to enjoy.', '外表平靜、內心起伏；有福卻不容易享受。'] },
  },
  廉貞: {
    祿: { text: ['work takes off early, with promotion and income, though the money comes and goes easily.', '事業早發，有升遷和進財，但錢財易得也易失。'] },
    忌: { text: ['tangled feelings, repeated snags and friction with difficult people; keep to the rules and get the paperwork right.', '感情糾結、事情反覆不順，也易與小人有摩擦；宜守規矩，把文書辦妥。'] },
  },
  太陰: {
    祿: {
      text: ['a lighter mood and easy likeability, with wealth that builds quietly, often in property.', '心情愉快、有親和力，財富默默累積，多與不動產有關。'],
      weak: ['Placed weakly here, gains can come with quarrels.', '此處落陷，得財時容易伴隨口舌是非。'],
    },
    權: { text: ['gentleness gains a backbone, with firmer opinions, readiness to compete, and control of the purse.', '溫柔中有了主見：敢於面對競爭，並掌握財權。'] },
    科: { text: ['culture, study and an orderly way of working bring a good name.', '文藝修養、學業和有條理的做事方式帶來好名聲。'] },
    忌: {
      text: ['restless thoughts and poor sleep, trips and plans delayed, and money leaking away unnoticed.', '心煩意亂、睡不安穩，行程和計畫受到拖延，錢財暗中流失。'],
      bright: ['Placed well here, the book says it need not be feared and can even turn out well.', '此處廟旺，書中說不畏化忌，反而可能轉吉。'],
      weak: ['Placed weakly here, it weighs more on feelings and relationships.', '此處落陷，對感情的影響較重。'],
    },
  },
  貪狼: {
    祿: { text: ['luck through people, with a wide circle, invitations and sudden openings, though gains won by charm tend to be brief.', '好運來自人脈：交遊廣、應酬多、機會突然出現；但靠籠絡得來的利益往往短暫。'] },
    權: { text: ['charm with authority behind it, unexpected luck, and a taste for the good life that you end up paying for yourself.', '魅力加上權柄，有意外的好運；好享受，而且多由自己買單。'] },
    忌: { text: ['the usual charm stiffens into stubbornness, sometimes after a hurt; watch overindulgence and spending driven by emotion.', '原本的圓融變得固執，有時起因於感情受傷；要留意放縱和因感情而破財。'] },
  },
  巨門: {
    祿: { text: ['words that earn, winning people over and settling disputes.', '靠口才得利：善於言談，能得人緣、減少是非。'] },
    權: { text: ['a strong, persuasive voice, good for argument, law or the media, but strict and hard to contradict.', '言語有力，善於辯論，適合法律或傳媒；但嚴厲固執，不容反駁。'] },
    忌: { text: ['suspicion, and words that land badly, so a careless remark can offend; work that uses the voice, such as the media, gives it an outlet.', '多疑，言語容易出錯：無心的一句話也會得罪人；從事傳媒等用口的工作，可以讓它有出路。'] },
  },
  天梁: {
    祿: { text: ['one the book is wary of, since the upright elder sits uneasily with money and gains tend to bring complications; charity, welfare and settling other people’s problems suit it best.', '書中對此較為保留：清高的長者之星與錢財不合，得財常帶來麻煩；最適合慈善、社福或為人排難解紛的工作。'] },
    權: { text: ['a knack for directing people, and authority in matters of rules and discipline.', '善於指揮別人，在規範和紀律方面有權威。'] },
    科: { text: ['excellent for study, exams and public posts; fine words may be for the occasion only.', '非常利於學習、考試和公職；說話得體，但有時只是應景。'] },
  },
  破軍: {
    祿: { text: ['money through trade and bold moves, which can be lucky rather than lasting.', '靠買賣和大膽行動得財，但可能是一時之運，不易持久。'] },
  },
  文昌: {
    科: { text: ['study, exams and formal qualifications go well.', '利於學業、考試和取得資格。'] },
    忌: {
      text: ['mistakes in documents and contracts, and study that doesn’t run smoothly; read before you sign.', '文書和合約容易出錯，學業也較不順；簽名前要看清楚。'],
      bright: ['Placed well here, it is mild.', '此處廟旺，影響較輕。'],
    },
  },
  文曲: {
    科: { text: ['writing, speaking and the arts bring recognition.', '寫作、口才和文藝帶來肯定。'] },
    忌: { text: ['willing to learn, but study is uneven and there is criticism or gossip to live with.', '好學但學業不順，也容易遭人批評或說閒話。'] },
  },
};

const BRIGHT = ['廟', '旺'];
const WEAK = ['陷', '不'];

/** The star's own reading of a transformation as a sentence to follow the general one, or ''. */
export function starMutText(star: string, k: Mut, brightness?: Brightness): string {
  const e = STAR_MUT[star]?.[k];
  if (!e) return '';
  const extra = brightness && BRIGHT.includes(brightness) ? e.bright : brightness && WEAK.includes(brightness) ? e.weak : undefined;
  return L(` The flavour of ⟨${star}⟩ here: ${e.text[0]}${extra ? ` ${extra[0]}` : ''}`, `⟨${star}⟩在此的特色是：${e.text[1]}${extra ? extra[1] : ''}`);
}
/** Its source, when there is an entry. */
export const starMutSource = (star: string, k: Mut): Source[] => (STAR_MUT[star]?.[k] ? [STAR_MUT_BASIS] : []);
