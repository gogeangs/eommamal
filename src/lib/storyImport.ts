import type { PackPage } from '../content/pack';

export type Layout = 'lines' | 'paragraphs' | 'divider';
export function storyCode(existing: string[]) {
  let id: string;
  do {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    id = 'book' + Array.from(bytes, n => String.fromCharCode(97 + n % 26)).join('');
  } while (existing.includes(id));
  return id;
}

export function guessLayout(text: string): Layout {
  const raw = text.replace(/\r\n?/g,'\n').trim();
  return /^[ \t]*---+[ \t]*$/m.test(raw) ? 'divider' : /\n[ \t]*\n/.test(raw) ? 'paragraphs' : 'lines';
}

export function manuscript(raw: string, layout: Layout): PackPage[] {
  const text = raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
  if (!text) return [];
  const sep = layout === 'lines' ? /\n/ : layout === 'paragraphs' ? /\n[ \t]*\n+/ : /^[ \t]*---+[ \t]*$/m;
  return text.split(sep).map(s=>s.trim()).filter(Boolean).map(ko=>({ko}));
}

export function sortPictures<T extends {name:string}>(files:T[]) {
  const collator = new Intl.Collator('ko',{numeric:true,sensitivity:'base'});
  return [...files].sort((a,b)=>collator.compare(a.name,b.name));
}

export function pairPages(pages: PackPage[], pictures: ({src:string}|null)[]) {
  return Array.from({length:Math.max(1,pages.length,pictures.length)},(_,i)=>({
    ...(pages[i] ?? {ko:''}), img:pictures[i]?.src, w:[] as string[],
  }));
}
