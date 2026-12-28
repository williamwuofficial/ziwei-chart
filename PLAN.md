# Zi Wei Dou Shu (紫微斗數) Chart & Analyser — Plan

Status: planning only, no code yet. Written 2026-11-08.
Working name: **ziwei-chart** (repo `williamwuofficial/ziwei-chart`, Pages at `/ziwei-chart/`).

---

## 1. Goals (from the brief)

| # | Requirement | How the plan meets it |
|---|---|---|
| 1 | Enter date of birth and place | Date + time + place form. The place is geocoded to lat/lon and an IANA timezone, then converted to true solar time to get the birth hour (時辰). **Gender is also required**, because it sets the direction of the 10-year periods (大限). |
| 2 | Chart shows main stars and minor stars | Traditional 4×4 grid with 12 palaces around a centre info panel. It shows the 14 main stars (主星), the 6 lucky and 6 malefic minor stars (六吉/六煞), 祿存, 天馬, the miscellaneous stars (雜曜) and the transformations (四化). Brightness (廟旺利平陷) is shown too. |
| 3 | Star and palace names in Chinese, everything else in English | Star and palace names are always Chinese glyphs, with a Traditional/Simplified toggle. Hovering a name shows a tooltip with pinyin and an English gloss. All UI and analysis prose is in English. |
| 4 | Analysis below the chart: best-guess breakdown of life stages | The analysis has a natal summary, then a timeline of decades. Each 大限 is labelled with a life stage (childhood, education, early career, …). |
| 5 | All analysis based on known star configurations | A **rule database** stores every statement with its trigger conditions and a citation to its classical or school source. There is no free-form or AI-generated text. Each paragraph shows "why": which stars, in which palace, from which rule. |

Same hosting pattern as bne-flood-watch and ai-flow-watch: Vite static build, deployed by GitHub Actions to Pages. Unlike those two, there is **no data cron and no `data` branch**, because everything is computed in the browser.

---

## 2. Research summary

### 2.1 Schools (流派)

| School | Core method | Strengths for an automated tool | Weaknesses |
|---|---|---|---|
| **三合派 (San He, "Southern")** | Star nature (星性), brightness, the four key palaces (三方四正), named patterns (格局). This is the classic method of 《紫微斗數全書》. | Static, rule-shaped and well documented. Patterns have explicit formation and break conditions, so it maps directly onto a rule engine. | Pattern books overlap, and some conditions are vague ("會吉" = meets lucky stars). |
| **四化派 / 飛星派 (Si Hua / Fei Xing, "Northern")** | Palace-stem transformations (宮干飛化): 祿/權/科/忌 fly from palace to palace. It reads 自化 (self-transformation), 忌沖 (化忌 clash) and 祿忌 chains. | Very good for *timing*. 大限宮干 transformations are deterministic and easy to compute. | Interpretations of the chains are lineage-specific and mostly oral or copyrighted. Hard to cite a single canonical rule set. |
| **欽天門 (Qin Tian Men)** | A 四化 variant: the birth-year transformations are treated as the "root". It uses 來因宮 (the palace whose stem matches the year stem) and 化忌 as the key signal. | 來因宮 is a single deterministic and interesting feature. | Small, guarded literature. |
| **中州派 (Zhongzhou, 王亭之)** | A San He base with its own star placements for some miscellaneous stars and its own brightness tables. It reads by "star system" (星系) across 12 palaces, with heavy emphasis on 大限. | iztro implements its placement (`algorithm: 'zhongzhou'`). | 王亭之's lecture notes are copyrighted, so they can only be summarised and paraphrased. |

**Recommendation.** Use **三合派 as the primary analysis framework** (palaces, star groups, 格局), with a **limited and well-defined 四化 layer**:

- birth-year 四化: which palace each transformation falls in;
- 大限 palace-stem 四化: where the decade's 祿 and 忌 land;
- 化忌 entering, or clashing (沖) from the opposite palace, the 命, 財, 官 and 疾 palaces;
- 來因宮 as a one-line note.

Full 飛星 chain reading is out of scope for v1, because it cannot meet requirement 5 with citable rules. Star placement defaults to iztro `default` (全書), with a **School** setting to switch to `zhongzhou`.

### 2.2 Known disputes the app must expose as settings

| Dispute | Options | Default |
|---|---|---|
| 庚 year-stem 四化 | 陽武陰同 (most common table) / 陽武同相 / 陽武府同 / 陽武同陰 (倪海廈) | 陽武陰同 (setting: 四化 table) |
| 壬 化科 | 左輔 / 天府 | 左輔 |
| 戊 化科 | 右弼 / 太陽 | 右弼 |
| Late 子 hour (23:00–00:00) | Counts as the next day (`dayDivide: forward`) / stays on the same day (`current`) | forward |
| Year boundary | Lunar New Year (`yearDivide: normal`) / 立春 (`exact`) | normal (the ZWDS norm; 立春 is the 八字 norm). Setting: Year starts at |
| Leap month (閏月) | Whole month counts as the previous month / split at the 15th | Split at the 15th (iztro `fixLeap`). Setting: Leap-month births |
| True solar time | On (longitude + equation of time) / off (clock time) | **On**, with both times shown so the user sees when the hour changes |
| Brightness table | iztro default / 中州 | Follows the school setting |

iztro supports the transformation overrides through `astro.config({ mutagens })` and the date rules through `yearDivide`, `dayDivide`, `ageDivide` and `horoscopeDivide`. The exact alternative tables must be checked against two independent sources before shipping. Treat everything in the table above as **to verify**.

### 2.3 Chart engine: iztro (MIT)

- `astro.bySolar(date, timeIndex, gender, fixLeap, lang)` returns 12 palaces with stars, brightness, transformations, 大限 ranges and the horoscope layers (大限/流年/流月…).
- It supports `zh-TW` and `zh-CN` output, so the Chinese names come straight from it.
- It has query helpers: `star('紫微').surroundedPalaces()`, `palace.has([...])`, `haveMutagen()`. These are the building blocks for rule predicates.
- It has a plugin system (`astro.loadPlugin`), which is how pattern detection gets attached.
- It does **not** do pattern (格局) detection or interpretation. That is the part this app adds.
- It does **not** do true-solar-time or place handling, which the app does before calling it.

The alternative is writing the placement algorithm from scratch. That is not worth it: iztro has ~4k stars and is tested. It will be pinned to an exact version.

### 2.4 Place → time pipeline

1. **Geocode:** Open-Meteo Geocoding API (`geocoding-api.open-meteo.com/v1/search`). It needs no key and returns `latitude`, `longitude` and `timezone` (IANA). Licence is CC BY-NC 4.0, which is fine for a free non-commercial site. Attribution goes in the footer, and CORS must be checked in a browser. The fallback is Nominatim plus a bundled timezone-lookup table.
2. **Historic UTC offset:** `Intl.DateTimeFormat` with the IANA zone gives the offset *at the birth date*. That covers DST, China's 1986–91 DST, and old offsets such as Singapore/Malaysia before 1982 or Shanghai before 1949.
3. **True solar time** = UTC + longitude × 4 min/° + equation of time (NOAA formula, about ±16 min). Many apps use longitude only and drop the equation of time; this app includes it.
4. Map the solar time to a 時辰 index 0–12, using iztro's convention where 0 = early 子 and 12 = late 子.
5. **Boundary warning:** if the solar time is within ±10 min of a 時辰 boundary, show a banner offering to view the neighbouring chart.

**Unknown birth time:** v1 requires the time, but offers "I only know the 時辰" as a direct picker. A later option shows the 12 possible 命宮.

### 2.5 Sources for the rule database

- **《紫微斗數》 (陳摶, 萬曆續道藏)** on Wikisource. Public domain. Includes 定諸宮分合, 洞微十八星斷, 入骨仙經.
- **《紫微斗數全書》** (Ming, attributed to 羅洪先). Public domain. Includes 太微賦, 骨髓賦, 形性賦, 女命骨髓賦, 諸星問答, 定富局/貴局/貧賤局, and 論諸星同垣各司所宜.
- **Modern pattern catalogue:** rong0922.url.tw/File/A32.doc lists **59 named 格局** with formation and break conditions. It was downloaded and checked during research. Its commentary is copyrighted, so the app uses only the structural conditions, re-expressed in its own English, and cites the 全書 line each pattern comes from.
- **中州派 (王亭之) lecture notes:** used for star-system character sketches in paraphrase only.
- **General rule from the catalogue:** a lucky pattern that meets 四煞 (擎羊, 陀羅, 火星, 鈴星), 地空/地劫 or 化忌 in the four key palaces is **破格** (broken). It reads as "promise without full delivery". A few patterns are exceptions, such as 火貪 and 鈴貪, which *need* 火 or 鈴.

### 2.6 Patterns to implement first (v1)

These patterns have clear, mechanical conditions.

- **紫微 group:** 紫府同宮 (命 in 寅/申), 紫府朝垣, 君臣慶會, 極向離明 (紫微 in 午), 天府朝垣 (府+廉 in 戌), 府相朝垣, 極居卯酉 (an adverse pattern).
- **Star-system patterns:**
  - 機月同梁: 機陰同梁 all in the four key palaces, plus 昌 or 曲.
  - 殺破狼: 七殺, 破軍 and 貪狼 in the four key palaces.
  - 巨日同宮: in 寅.
  - 陽梁昌祿.
  - 日月並明: 日 in 辰/巳, 月 in 酉/戌.
  - 日照雷門: 日 in 卯.
  - 月朗天門: 月 in 亥.
  - 明珠出海: 命 in 未 with no main star, 日 in 卯 and 月 in 亥.
  - 金燦光輝: 日 in 午.
  - 月生滄海: 同陰 in 子.
  - 石中隱玉: 巨門 in 子/午.
  - 七殺朝斗: 七殺 in 寅/申/子/午.
  - 英星入廟: 破軍 in 子/午.
  - 壽星入廟: 天梁 in 午.
  - 貪武同行.
  - 火貪 / 鈴貪.
  - 馬頭帶箭: 擎羊 in 午.
  - 廉貞文武.
- **Flanking (夾) patterns:** 左右夾命, 昌曲夾命, 魁鉞夾命 (貴星夾命), 雙祿夾命, 科權祿夾, 羊陀夾忌, 火鈴夾命, 劫空夾命, 刑囚夾印.
- **祿 and 權 combinations:** 三奇加會, 權祿巡逢, 祿馬交馳, 雙祿朝垣, 祿合鴛鴦.
- **Adverse patterns:** 命無正曜, 日月藏輝, 巨逢四煞, 命裏逢空, 馬落空亡, 祿逢兩煞, 文星失位, 梁馬飄蕩.

The remaining patterns in the 59 have vaguer conditions. They wait until v2, or are left out with a note.

---

## 3. Analysis model (requirement 5 is the hard constraint)

### 3.1 Rule format (TypeScript data, one file per category)

```ts
{
  id: 'ge.zifu-tonggong',
  kind: 'pattern' | 'palace-star' | 'mutagen' | 'decade' | 'flank',
  name_zh: '紫府同宮格',
  name_en: 'Emperor and Treasury together',
  school: ['sanhe'],
  source: { work: '紫微斗數全書', section: '定富局', quote_zh: '紫府同宮，終身福厚' }, // public-domain quote only
  when:   all(mingAt(['寅','申']), palaceHas('命', ['紫微','天府'])),
  needs:  anyOf(sanFangHas(LUCKY_STARS), sanFangMutagen(['祿','權','科'])), // "成格" requirement
  breaks: sanFangHasAny([...SHA, '地空','地劫']).or(sanFangMutagen('忌')),
  text_en: { full: '…', broken: '…' },
  weight: 3
}
```

- **Predicate library** (built on iztro queries): `palaceHas`, `palaceAt(branch)`, `sanFang(palace)`, `flanked(palace, a, b)`, `brightnessAtLeast('旺')`, `mutagenIn(palace, '忌', source: 'natal'|'decade')`, `clash(palace)` (the opposite palace has X), `noMainStar(palace)` (then the opposite palace's stars are borrowed, 借星安宮).
- Every rendered sentence carries its rule `id`. A **"Why?"** disclosure shows the matched conditions and the source line.
- A rule with no `source` fails a unit test. This is what enforces requirement 5.

### 3.2 Layers of reading

1. **Chart structure:** which of the 12 紫微-position structures (紫微 in 子 … 亥) applies. This fixes the whole star layout and gives a one-line overview.
2. **命宮 and 身宮:** the main stars, their brightness, any 借星 if the palace is empty, and the 三方四正 summary.
3. **Pattern list:** formed (成格), broken (破格) and adverse (凶格), ranked by weight.
4. **Palace-by-palace cards** (12, collapsible): main-star group × palace meaning, plus the minor stars present, plus the birth-year 四化 there. The text comes from the 全書 star-in-palace lines (諸星同垣各司所宜, 骨髓賦), paraphrased in English.
5. **Life stages:** see 3.3.

### 3.3 Life-stage breakdown ("best guess")

- **Decade sequence:** iztro gives each 大限 palace and its age range. The first decade starts at the age set by the 五行局 (2–6), and the direction depends on gender and year yin/yang.
- **Life-stage labels** by age: 0–12 childhood and family, 13–22 education, 23–32 early career and relationships, 33–42 establishment, 43–52 peak responsibility, 53–62 consolidation, 63–72 transition and health, 73+ later life. Each decade card shows its ages, its palace, and the life-stage label for the overlapping ages.
- **Per-decade scoring.** Each item comes from a rule.
  - The 大限命宮's own star group and brightness (which natal palace the decade "sits in"). For example, a decade in the natal 財帛宮 is read as a money-focused decade.
  - The 大限 palace-stem 四化: where 化祿 and 化忌 land, by natal palace meaning.
  - Patterns *formed in the decade's 三方四正*. These are the same pattern rules, re-evaluated with the decade's palace as 命.
  - 煞 and 忌 clash on the decade palace.
  - 疊忌 (double 化忌), where the natal 忌 and decade 忌 fall in the same palace. It is a well-known warning signal.
- **Output per decade:**
  - a tone: Favourable, Mixed or Challenging, from the sum of rule weights;
  - 2–4 bullet themes, covering career, wealth, relationships and health, each linked to its rule;
  - key palaces to watch.

  The tone thresholds are documented in the UI ("this is a heuristic aggregation").
- **Later:** per-year (流年) drill-down for the current decade.
- **Framing:** the analysis is framed as "traditional reading" with an entertainment disclaimer. There are no medical, financial or death predictions. The 疾厄 and health rules are softened to tendencies.

---

## 4. UI

- **Input card:**
  - date picker; time (hh:mm), or "only know 時辰";
  - gender;
  - place search with autocomplete. It shows the resolved city, country, timezone, UTC offset at birth, and the computed true solar time and 時辰.
  - **Advanced** collapsible with the school and dispute settings from 2.2.
- **Chart:**
  - CSS-grid 4×4. Each palace cell shows:
    - the 宮名 and 干支;
    - the main stars (large) with brightness glyph and 四化 badges (祿 green, 權 purple, 科 blue, 忌 red);
    - minor stars (small) and 雜曜 (smaller, toggleable);
    - the 大限 age range and 長生十二神.
  - The centre shows the solar and lunar date, 四柱, 五行局, 命主 and 身主.
  - Clicking a palace draws the 三方四正 lines (SVG overlay) and scrolls to its card.
  - A decade selector overlays that decade's palace names and 四化.
  - On a phone the grid stays 4×4 with small type, plus a "list view" toggle. No horizontal scroll.
- **Analysis:** summary, then patterns, then the 12 palace cards, then the decade timeline (a horizontal age bar plus cards).
- **Language:** a Traditional/Simplified toggle (iztro `zh-TW` / `zh-CN`). Each Chinese term has a tooltip with pinyin and English (a glossary file).
- **Privacy:** all computation is client-side. The last input is saved in localStorage (with try/catch). Birth data never goes into URLs or the network. The only network call is the city search text sent to the geocoder.
- **Export:** PNG of the chart via html-to-image (later), and print CSS.

---

## 5. Tech stack and repo layout

- Vite + TypeScript, vanilla DOM (no framework needed; matches the other Pages apps). The `iztro` npm package is pinned.
- Tests use Vitest.

```
ziwei-chart/
  index.html
  src/
    main.ts            # wiring
    input/geocode.ts   # Open-Meteo search + debounce
    input/solarTime.ts # offset, EoT, 時辰 index
    engine/chart.ts    # iztro wrapper + settings → config
    engine/predicates.ts
    rules/patterns.ts  rules/palaceStars.ts  rules/mutagens.ts  rules/decades.ts
    analysis/evaluate.ts  analysis/lifeStages.ts
    ui/chartGrid.ts  ui/analysis.ts  ui/glossary.ts
    i18n/glossary.json  # zh-TW, zh-CN, pinyin, English for every star/palace
  tests/
    golden/*.json      # reference charts
    solarTime.test.ts  predicates.test.ts  rules.test.ts
  .github/workflows/deploy.yml   # push to main → test → build → deploy-pages
```

---

## 6. Verification strategy

- **Golden charts:** about 20 births, including famous people with public birth data and edge cases. Each is cross-checked star by star against **two independent calculators**: the iztro demo, plus one other well-known 排盤 site or app. Stored as JSON and asserted in CI.
- **Edge cases:**
  - leap month;
  - births at 23:30 (late 子);
  - DST births (e.g. Sydney in January, Beijing in 1988);
  - western China (Urumqi, about −2 h solar);
  - southern hemisphere;
  - pre-1949 Shanghai;
  - a 時辰 boundary ±2 min.
- **Rule tests:** for each pattern, one chart that should form it, one that forms but is broken, and one near-miss. Plus the meta-test that every rule has a `source` and an `id`.
- **Solar time:** compared against the NOAA solar calculator for 5 dates.
- **Browser check:** with the preview pane: input → chart → analysis on desktop and at phone width, in light and dark mode.

---

## 7. Phases

| Phase | Deliverable |
|---|---|
| **0. Scaffold** | Repo, Vite + TS, Pages workflow, empty page live. |
| **1. Chart** | Input form, geocode, true solar time, iztro chart grid with all stars, 三方四正 highlight, settings panel, golden-chart tests. |
| **2. Natal analysis** | Predicate library, about 45 v1 patterns, 命/身 reading, 12 palace cards, "Why?" disclosures, glossary tooltips. |
| **3. Life stages** | Decade evaluation, timeline UI, 疊忌 and decade 四化, tone heuristic. |
| **4. Polish** | Trad/Simp toggle, PNG export, current-year 流年 drill-down, offline service worker, more patterns. |

Each phase is shippable on its own.

---

## 8. Decisions (2026-11-08)

1. **Gender** is part of the form; it is required for the decade direction.
2. **Default script:** Traditional 繁體, with a toggle to Simplified.
3. **Default school:** 三合 analysis with 全書 (iztro `default`) placement; 中州派 is a setting.
4. **Repo:** `williamwuofficial/ziwei-chart`, Pages at `/ziwei-chart/`.
5. **Unknown birth time:** exact time *or* a direct 時辰 picker is enough for v1. True-solar correction only applies to exact times.
6. **iztro pinned to 2.6.3.** 2.6.4 and 2.6.5 were under a week old at scaffold time.

## 9. Status

- Phases 0–4 are live: scaffold, chart, natal analysis, life stages and polish.
- Phase 2 has 46 auspicious and 19 adverse patterns, 14 star natures, 24 star pairs, transformation and 身宮 rules, 12 palace cards, a "Why?" panel on every statement, and pinyin + English tooltips.
- Quoted verses are checked against the catalogue text, and the verified list is kept in `tests/fixtures/verses.txt`.
- The Simplified display uses a generated character map (`npm run t2s`). A test fails if the map is missing a character.
- Phase 3 reads each 大限 from five things: the natal palace it runs through, that palace's stars, the decade 四化 (where 祿 and 忌 land), 疊忌 and 疊祿, and patterns re-checked with the decade palace as 命. The tone score is shown under "How the tone was set". Across ~1,500 sample decades the tones came out about 61% mixed, 30% favourable and 9% challenging.
- Phase 4 added:
  - 11 more catalogue patterns, for 52 auspicious and 24 adverse in total;
  - year-by-year (流年) readings inside each decade, cross-checked against iztro's own 流年 palace and 四化;
  - PNG export at a fixed 900 px width;
  - print styles;
  - an offline service worker.
- The 四化 table setting is live, with five presets applied to the birth-year, decade and year 四化 alike:
  - **Common modern table**: iztro's default. 戊 貪陰弼機, 庚 陽武陰同, 壬 梁紫輔武. (This was first labelled 全書, but the 全書's own verse disagrees for 壬; see below.)
  - **全書**: as common, but 壬 天府化科, from 卷二 安祿權科忌四星變化訣 「壬梁紫府武宿是」.
  - **中州派 (王亭之)**: 左輔 and 右弼 never transform. 戊 太陽化科, 庚 陽武府同, 壬 天府化科.
  - **北派 (河洛)**: 庚 陽武同相 (天同化科, 天相化忌).
  - **天紀 (倪海廈)**: 庚 陽武同陰 (天同化科, 太陰化忌), with 壬 左輔化科. Inferred from his worked cases 14-2 and 14-3 (docs/CROSS-CHECK.md).
  
  Sources: [王亭之：庚干四化的争论](https://haozh.com/post/64.html), [飛星漫談：十干四化的不同版本](https://home9000.wordpress.com/2007/07/02/%E3%80%90%E9%A3%9B%E6%98%9F%E6%BC%AB%E8%AB%87-%E5%9B%9B%E5%8D%81%E4%BA%8C%E3%80%91%E5%8D%81%E5%B9%B2%E5%9B%9B%E5%8C%96%E7%9A%84%E4%B8%8D%E5%90%8C%E7%89%88%E6%9C%AC/), [紫微四化表：庚干爭議](https://tradiculture.com/ziweisihuabiaowanzhengjiexi/). Some sources report that 中州派 students have since returned to 右弼 and 左輔 for 戊 and 壬; this is unconfirmed, so the preset follows 王亭之's published table.
- **Original-text quotes:** every star nature, minor star, transformation, 身宮 rule, decade and year 四化 rule quotes 《紫微斗數全書》, as do 68 of the 76 patterns (several from the 全書's own 定富局, 定貴局 and 定貧賤局 definitions). Each quote names its section, e.g. 斗數骨髓賦 or 太微賦. `npm run verify-sources` checks every attributed quote against the public-domain Wikisource transcription and records the verified list in `tests/fixtures/sources.json`. Six patterns have verses that are not in the 全書 transcription; these are labelled as quoted in the pattern catalogue. Two patterns (日月照壁, 文星遇夾) have no classical line.
- **Chart detail toggle:** by default the chart shows only the 14 main and 14 minor stars. A Details toggle adds brightness, 雜曜 and 長生.
- **More iztro options exposed:** Year starts at (Lunar New Year or 立春), Leap-month births (split at the 15th, or the whole month as the previous month), and the 中州派 chart type (天盤, 地盤 or 人盤, shown only with 中州派 placement). The chart shows a notice, with a one-click switch, only when a birth is actually affected: born between Lunar New Year and 立春, or late in a leap month. The remaining iztro options (ageDivide, horoscopeDivide, brightness) are left at their defaults, because they barely affect the readings or no verified alternative tables exist.
- **全書 卷二 mined:**
  - For each of the eleven non-Life palaces, each main star's line and its pairing lines with a co-star: 149 star lines and 350 pairing lines. These are glossed in English and shown on the palace cards.
  - The 命宮 tables (68 lines) of placements by branch and birth-year stem, read automatically (e.g. 紫微 in 子 for a 丁 year gives 貴格) and shown in the Life palace overview.
  - All 656 unique quotes are verified against the section they come from.
- **Cross-check** (see `docs/CROSS-CHECK.md`):
  - Rules were checked against the 全書's 定局 definitions, the Renhuai123 engine and a 43-person public case list.
  - 君臣慶會, 府相朝垣, 紫府朝垣, 月生滄海, 刑囚夾印 and 極居卯酉 were revised. 輔弼拱主, 馬頭帶劍 (天馬擎羊), 財蔭夾印, 財印夾祿, 金輿扶駕, 生不逢時 and the 殺破狼 structure were added.
  - The 全書's literal 財蔭夾印 and 財印夾祿 definitions turned out to be structurally impossible, so the rules use a workable reading.
  - Agreement with the case list rose from 21 to 49 labels.
- **Advice notes (趨吉避凶), 2026-11-09:** readings now carry sourced notes, set off as "Advice", on what to do about a difficult star, period or year (`src/analysis/advice.ts`). Every note quotes or cites its source:
  - **Hard decade:** 全書 陰騭 (斗數骨髓賦 「陰騭延年增百福，至於陷地不遭傷」; 卷三 論陰騭延壽).
  - **陀羅 in the decade palace:** 全書 卷二 陀羅入限吉凶訣 「限遇陀羅事亦多，必然忍耐要謙和」.
  - **化忌 (birth, decade or year) in 兄弟 or 僕役:** no joint ventures, guarantees or lending with siblings or friends (倪海廈 天紀 10; 范振木 論命實務一, 十一).
  - **Year 化忌 in or clashing the Spouse palace:** marry after it passes (過忌成婚, 倪 天紀 12).
  - **Hard year:** study or teach (倪 天紀 12).
  - **巨門化忌 with 天刑:** suits police, military or legal work (倪 天紀 13).
  - **Wealth palace under pressure:** property and long-term holdings over speculation (范振木 論命實務十一).
  - **廉貞 命 with 七殺 in 夫妻:** a partner of steadier temperament (kunde.org.tw).
  
  Left out: feng shui remedies (倪's bed and desk directions) and anything about averting illness or death. Modern teachers are paraphrased and cited, not quoted.
- **Learn and Methods & sources pages, 2026-11-09:** the site is now three pages (`index.html`, `learn.html`, `about.html`, built as a Vite multi-page app) with a shared nav.
  - **Learn** (`src/learn.ts`) is generated from the rule data the analysis uses (PALACE_DOMAIN, MAJOR_NATURE, MINOR_NATURE, the quote maps, the iztro stem table, ALL_PATTERNS, GLOSSARY), so it can't drift from the readings. It has filters for patterns and the glossary.
  - **Methods & sources** is static HTML: the approach, the solar-time calculation, the school settings and 四化 tables, how patterns, palace ratings, periods and advice are made, sources, the cross-check results, and limits. Pattern counts are filled in live.
  - Both pages share the chart's 繁/简 setting (`src/ui/pageScript.ts`). `npm run t2s` now also scans the two HTML pages.
  - The service worker caches each page under its own URL (cache v2); before, every navigation was stored as `./`.
- **Elements, colours and zodiac, 2026-11-09** (`src/analysis/rules/elements.ts`):
  - **Star elements:** each main star's element, quoted from the 全書 (卷一 per-star sections; 太陰 from the 卷二 star table; 貪狼 noted as water body, wood qi).
  - **Colours:** the 五色 correspondences, shown as cultural background only. No colour or feng shui remedies, since the 紫微 classics give none.
  - **Zodiac:** the 生肖 from the birth-year branch, shown in the chart centre and the overview.
  - **Year notes:** 本命年 and clash-year (沖太歲) notes, informational with no score change. They quote 卷三 論大小限星辰過十二宮遇十二支所忌訣 where it names the year for that branch.
  - **Learn page:** new Elements and colours, and Chinese zodiac sections. The Western zodiac is deliberately not used.
- **小限 (age palace), 2026-11-09** (`src/analysis/xiaoxian.ts`):
  - **Placement:** per 全書 卷二 安小限訣. It matches iztro's 小限 ages for all branches and both genders.
  - **Year rows:** each one shows both palaces (流年 · 小限), with a 小限 reading.
  - **Scoring:** the 小限 reaching the birth 化祿 or 化權 counts +1 (「小限逢之主進財入仕之喜」, 「小限相逢，無有不吉」), and the birth 化忌 counts −1 (「小限逢之一年不足」).
  - **Overlaps:** 大限, 小限 and 流年 meeting are noted (論二限太歲吉凶). All three meeting on a 化忌 counts −1 (「二限太歲交臨，斷然蹭蹬」).
  - **Tests:** 倪海廈 命例實批2 (age 37 in 遷移) and 范振木 論命實務一 (民國91年 小限 in 遷移).
- **Compatibility (合婚), 2026-11-09** (`src/analysis/compat.ts`, `src/ui/compat.ts`):
  - **Source:** the 全書 has no two-chart method. Layers follow the modern 紫微斗數集成全書 (紫微斗數論合婚與夫妻關係大全), paraphrased: Life-palace stars, star groups with 互垣 and the stricter 夫妻-stars-are-partner's-命/身 rule, 五行局, and the current 大限 and 小限. Folk 生肖 relations (三合, 六合, 六沖, 六害, 刑, from 三命通會) come last, labelled as folk custom.
  - **Interpretation:** the book doesn't define 和合 and 克害, so stars are compared by their 全書 elements (same or 相生 = fit; 相剋 = friction). The 紫府廉武相 group is the app's own label.
  - **UI:** a partner form (gender, date, 時辰) under the analysis. It uses the main chart's settings and is kept in memory only. Each layer is rated on its own (Good fit / Mixed / Differs), with no overall score, and a shortcomings list is shown with every result.
  - **Not included:** flying-四化 overlays and the 古法 福德 balance.
- **Four Pillars (八字), 2026-11-09** (`src/analysis/bazi.ts`, `src/ui/bazi.ts`):
  - **Pillars:** from iztro with `yearDivide: 'exact'` (year from 立春, months from 節氣), checked against known dates. The day pillar follows the late-子-hour setting. A note shows when the month pillar differs on the day before or after.
  - **Readings:** Day Master (滴天髓 天干論), Ten Gods for stems and hidden stems (三命通會 卷五–六, 淵海子平 論日為主), hidden stems (淵海子平 地支藏遁歌), the element count, and the spouse palace and star (淵海子平 六親總篇, 論妻妾).
  - **Sources:** the verifier now also checks 三命通會 (卷一–九), 滴天髓 (42 sections) and 淵海子平 from Wikisource. 子平真詮 isn't on Wikisource.
  - **Compatibility:** the old folk-zodiac layer is now an 八字 layer: day-stem 合 or 七殺 clash, day-branch (spouse palace) relations weighted ×2, and year-branch relations.
  - **Left out:** 身強/身弱, 用神, 大運, 格局 and 神煞.

- **Tabbed results, 2026-11-09** (`src/ui/tabs.ts`): under the chart, a sticky tab bar (Overview · 10-year periods · Palaces · Patterns · 八字 · Compatibility) shows one reading at a time; the choice is remembered per browser and printing shows every tab. Inside tabs, secondary detail folds: pattern groups (structures start closed), the 八字 element balance, Ten Gods and spouse star, and the compatibility shortcomings (with a one-line summary always visible). The page went from about 7,300px to 2,200–3,500px.
- **Five-element pentagon, 2026-11-09:** an SVG in the 八字 tab. Nodes sit in 相生 order with the 相剋 star inside. Disc size is the visible count, a dashed ring adds the hidden stems, and the Day Master is outlined. Each label gives the role to the Day Master (印, 食傷, 財, 官殺, 比劫). A cited `bazi.cycle` finding goes with it (三命通會 論五行生剋, 淵海子平 論日為主).
- **This year at a glance, 2026-11-09** (`src/ui/glance.ts`): a short card above the tabs for the current nominal year, showing its tone, the current 大限 and its tone, the year and age palaces, where the year 化祿 and 化忌 land, the strongest reasons behind the score (up to three each way), any 本命年 or clash note, and the first advice note. Everything comes from the full year reading, and "Read the full year" opens that row in the 10-year periods tab. Hidden when the age is unknown.
- **Second star elements, 2026-11-10** (`src/analysis/rules/elements.ts`): the 全書 gives two elements for 七殺 (火、金, both volumes), 巨門 (水、金, 卷一) and 天同 (水金, 卷二 table), as well as 貪狼 (水, qi 木). The app still reads the first element. The second is now noted on the Learn page and in the evidence of the element and compatibility findings, and the 七殺 and 巨門 quotes are no longer cut off before it. This came from cross-checking mingming3.com, which also misquotes the 全書's 庚 四化 (the verse 「庚日武陰同為首」 gives 太陰 化科 and 天同 化忌) and calls 紫府同宮 in 寅申 a 偽格, against 骨髓賦 「紫府同宮，終身福厚」. Neither of those changes the app.
- **Full Chinese mode, 2026-11-10** (`src/i18n/`, `src/ui/langSwitch.ts`): user feedback asked for a full switch to Chinese, as in meihua-yishu. The English stays exactly as it was.
  - **Switch:** 繁 / 简 / EN buttons in every page header replace the old 繁/简 script setting. English uses Traditional terms. The choice is stored in `ziwei-chart:lang`. A returning user (a saved chart and no stored language) keeps English; a new visitor gets their browser's language.
  - **Readings:** sentences built in code carry both versions with `L(en, zh)`. Fixed strings in the rule data (pattern texts, star natures, 卷二 glosses, bases, Ten Gods, compatibility limits) are looked up by their English with `tr()` in `src/i18n/zh/*.ts`, written in Traditional and converted for Simplified at render. The short evidence lines of the 格局 rules go through a phrasebook (`src/i18n/evidence.ts`).
  - **Pages:** static HTML carries `data-zh` attributes. The Methods page has a full Chinese body in a `<template>`. The Learn glossary stays bilingual (中英對照) on purpose.
  - **Tests:** `tests/i18n.test.ts` checks that every fixed string has a Chinese version and that a 120-chart sweep (readings, periods, years, 八字, compatibility) leaves no English. A 1,500-chart run was clean too. The t2s map now also scans index.html and the dictionary.
  - **Wording:** the Chinese is a modern rendering of the same softened readings; the quoted 全書 lines stay as the source underneath.
- **Career and industry fit, 2026-12-28** (`src/analysis/career.ts`): user request. Eleven fields at the end of the overview, each a bar against an average chart, with the stars behind it; weak fields fold away.
  - **Sources:** the star → field table paraphrases the career entries in the modern 紫微斗數星性母本 (破軍 has none there, so its fields come from its pair entries and the 全書's 武職). 全書 lines add to it: 九官祿, 機月同梁作吏人, 武曲太陰多居財賦之任, 論人有無商賈之命, 論人命有無藝術者.
  - **Scoring (the app's own):** 官祿 ×3, 命 ×2, 財帛 ×1, then compared with each field's mean and spread over 1,000 charts (`FIELD_NORM`; a test checks they stay close). Raw scores favoured fields many stars mention, such as public service. Changing the table or weights means re-measuring `FIELD_NORM`.
  - **Disagreement shown:** for 巨門 in 官祿 the modern entry favours scholarship and the 全書 says 文人不耐久.
- **Star-specific 四化, 2026-12-28** (`src/analysis/rules/starMut.ts`): birth, decade and year 四化 readings now add what the transformation means on that star, after the general 全書 meaning, with a bright or weak note where the book makes one. Paraphrased from 紫微斗數星性母本; 36 of the 39 common-table pairs (none for 左輔化科, 右弼化科, 破軍化權). Illness, accident, prison and death predictions and the lines about women are left out. The Learn page lists them all under 四化.
- **Miscellaneous stars (雜曜), 2026-12-28** (`src/analysis/rules/miscStars.ts`): a folded note in each palace card explaining the small stars there, plus a list on the Learn page. They don't affect ratings. Paraphrased from 紫微斗數星性母本, with 全書 quotes for 天刑, 紅鸞 and 天喜 and 道藏 quotes for 三台八座 and 龍池鳳閣. Context rules: pairs count when both reach the palace through its 三方四正 (三台 and 八座 aren't read alone); 天刑 is strong at 寅卯酉戌; 陰煞 needs a malefic beside it; side voids (旁空) are skipped. 天傷, 天使 and 天月 are left out.
- **Stars in 10-year periods, by verse and by age, 2026-12-28** (`src/analysis/rules/periodStars.ts`): each period now gives the 全書 卷二 入限吉凶訣 for its main stars (all 14, good or hard verse by the verse's own condition) and, for eight stars, how the star plays out at that age (第幾大限), paraphrased from 紫微斗數星性母本. Ratings are unchanged. The two can disagree (天同 in working years: the 全書 says good for starting things, the modern book says hold steady), and the text says which is which. Death, bloodshed and ruin in the verses are left out.
