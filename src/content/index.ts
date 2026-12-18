import { STORIES, V, ICON, UI as translatedUI, LANGS, CULTURE } from './data.js';
import type { LangId, Story } from './types';

export { STORIES, V, ICON, LANGS, CULTURE };
// Korean is the source language, never a seventh translation/review target.
export const READING_LANGS = [{ id: 'ko', name: '한국어', ko: '한국어', tts: 'ko-KR' } as const, ...LANGS];
export const UI = { ...translatedUI, ko: { read: '읽기', listen: '듣기', stop: '멈추기', lp: '듣고 그림을 골라요', sp: '낱말을 골라요', sph: '낱말을 골라요', ok: '잘했어요!' } };
export type { LangId, Story };

/** Every vocabulary id, in the order the word book shows them. */
export const ALL_WORDS = Object.keys(V);

/** Pseudo-story used when practising every word at once. */
export const ALL_STORY: Story = {
  id: 'all',
  title: { ko: '모든 낱말', ru: '', mn: '', vi: '', uz: '', zh: '', en: '' },
  sub: '',
  pages: [],
  words: ALL_WORDS,
};

export function findStory(id: string): Story {
  if (id === 'all') return ALL_STORY;
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown story: ${id}`);
  return s;
}

let KO_TO_ID: Record<string, string> = {};
/** Text that must never be split into vocabulary words (character names etc.). */
export const NOT_WORDS: string[] = ['나비', '조금', '비추', '비춰', '달려', '달아', '달콤', '살금', '새해', '해요', '해 주', '해져', '말했', '말하', '말았', '거짓말'];
let KO_RE = /$^/g;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Rebuilds word lists and lookups after content is added (content packs). */
export function refreshIndex() {
  ALL_WORDS.length = 0;
  ALL_WORDS.push(...Object.keys(V));
  KO_TO_ID = Object.fromEntries(ALL_WORDS.map((id) => [V[id].ko, id]));
  // Names and other words that merely contain a vocabulary word (나비 the cat ⊃ 비 "rain") stay plain text:
  // they are matched first (longer wins) but have no word id, so they are not turned into word buttons.
  const kos = [...ALL_WORDS.map((id) => V[id].ko).filter(Boolean), ...NOT_WORDS.filter((w) => !KO_TO_ID[w])]
    .sort((a, b) => b.length - a.length);
  KO_RE = kos.length ? new RegExp('(' + kos.map(esc).join('|') + ')', 'g') : /$^/g;
}
refreshIndex();

/** Splits a Korean sentence into plain text and vocabulary words, so words can be tapped. */
export function splitKorean(text: string): Array<{ text: string; word?: string }> {
  const out: Array<{ text: string; word?: string }> = [];
  let last = 0;
  for (const m of text.matchAll(KO_RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i) });
    out.push({ text: m[0], word: KO_TO_ID[m[0]] });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

export const syllables = (w: string) => [...w];

export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Shown when the phone cannot read the home language aloud: asks the parent to read that line. (Draft translations; native review pending.) */
export const NO_VOICE: Record<LangId, string> = {
  ru: 'На этом телефоне нет голоса для русского языка. Прочитайте эту строку ребёнку сами!',
  mn: 'Энэ утсанд монгол хэлээр унших дуу хоолой алга. Энэ мөрийг хүүхэддээ өөрөө уншиж өгөөрэй!',
  vi: 'Điện thoại này chưa có giọng đọc tiếng Việt. Bố mẹ hãy đọc câu này cho con nhé!',
  uz: "Bu telefonda o'zbekcha o'qiydigan ovoz yo'q. Bu qatorni farzandingizga o'zingiz o'qib bering!",
  zh: '这部手机没有中文朗读语音。请爸爸妈妈读给孩子听吧！',
  en: 'This phone has no English reading voice. Please read this line to your child!',
};

export const langById = (id: LangId | 'ko') => READING_LANGS.find((l) => l.id === id)!;

/** Finished word icons under public/images/words, with the light tile color each sits on. */
export const WORD_ART: Record<string, string> = {
  star: '#FFF1C7', night: '#E2E6F2', cat: '#FCE8D4', tree: '#E2EFDF', sky: '#FFF6DA',
  owl: '#F2E6D8', umbrella: '#EAF2F7', rain: '#FFF6DA', puppy: '#F3E9DC',
  frog: '#FFF1C7', sparrow: '#E6F0DF', rainbow: '#EAF2F7', seollal: '#EAF2F7', hanbok: '#E6F0DF',
  grandma: '#FFF1C7', pouch: '#FFF6DA', tteokguk: '#E6F0DF', yut: '#EAF2F7',
  woodcutter: '#F3E9DC', mountain: '#EAF2F7', axe: '#FFF6DA', pond: '#FFF1C7', spirit: '#E6F0DF', gold: '#EAF2F7',
  teacher: '#E6F0DF', friend: '#FCE8D4', toilet: '#EAF2F7', rice: '#FFF6DA',
  moon: '#E2E6F2', songpyeon: '#E6F0DF', persimmon: '#FFF1C7', family: '#FCE8D4',
  turnip: '#E6F0DF', grandpa: '#FCE8D4', mouse: '#F3E9DC',
  tiger: '#FFF1C7', tteok: '#FCE8D4', rope: '#F3E9DC', sun: '#EAF2F7',
  arrow: '#FFF1C7', ger: '#EAF2F7', horse: '#E6F0DF', mom: '#FCE8D4',
};

/** Word pairs whose pictures look alike; the word game never offers one as a wrong choice for the other. */
const LOOKALIKE: [string, string][] = [['sky', 'rainbow'], ['night', 'star'], ['rice', 'tteokguk'], ['moon', 'night'], ['tteok', 'songpyeon'], ['tteok', 'tteokguk'], ['sun', 'sky'], ['mom', 'family'], ['mom', 'teacher']];
export const looksAlike = (a: string, b: string) =>
  LOOKALIKE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** Questions in one sitting. Short enough for a 4–6-year-old. */
export const SESSION = 6;

/** Picks up to SESSION words, words not yet done first, in random order. */
export function pickSession(words: string[], done: string[]): string[] {
  if (words.length <= SESSION) return shuffle(words);
  const fresh = shuffle(words.filter((w) => !done.includes(w)));
  const old = shuffle(words.filter((w) => done.includes(w)));
  return shuffle([...fresh, ...old].slice(0, SESSION));
}
