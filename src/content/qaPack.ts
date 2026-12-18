import { STORIES } from './index';
import { entries, koOf } from './i18n';
import { LANG_IDS, type Pack } from './pack';
import type { LangId, Text } from './types';
import type { Row } from '../../scripts/qa/rules.mjs';

export type Changes = Partial<Record<LangId, Record<string, string | null>>>;
type Links = { id: string; pages: { w?: string[] }[] };
type Source = { where: string; group: string; ko: string; text: Partial<Text> };
type Snapshot = { rows: Map<string, Source>; stories: Map<string, Links> };
let base: Snapshot | undefined;

// Snapshot the source before the reader substitutes Korean or mutates translations.
export function captureQaSource() {
  if (base) return;
  const rows = new Map<string, Source>();
  for (const e of entries()) {
    const text = Object.fromEntries(LANG_IDS.map(l => [l, e.get(l)]));
    for (const l of e.koFor ? LANG_IDS : []) rows.set(l + ':' + e.key, { group:e.group, where:e.where, ko:koOf(e,l), text });
    rows.set(e.key, { group:e.group, where:e.where, ko:e.ko ?? '', text });
  }
  const stories = new Map(STORIES.map(s => [s.id, { id:s.id, pages:s.pages.map(p => ({w:[...p.w]})) }]));
  base = { rows, stories };
}

/** Raw editor input, then reviewer overrides. Null removes an override. No writes to live content. */
export function collectPack(pack: Pack, changes: Changes = {}, langs = LANG_IDS) {
  captureQaSource();
  const rows = new Map(base!.rows);
  const stories = new Map(base!.stories);
  function add(key: string, where: string, group: string, value: Partial<Text>) {
    rows.set(key, { where, group, ko:value.ko ?? '', text:{...rows.get(key)?.text,...value} });
  }
  for (const word of pack.words ?? []) add('word.' + word.id, '낱말 · ' + (word.ko || word.id), 'word', word);
  for (const s of pack.stories ?? []) {
    const root = 'story.' + s.id + '.';
    const name = (s.title.ko || s.id) + ' · ';
    add(root + 'title', name + '제목', 'story', s.title);
    const sub = rows.get(root + 'sub');
    if (sub && s.sub != null) rows.set(root + 'sub', {...sub, ko:s.sub, where:name+'책장 소개'});
    const old = stories.get(s.id)?.pages ?? [];
    if (s.pages.length || !old.length) {
      for (let i=s.pages.length; i<old.length; i++) rows.delete(root+'p'+(i+1));
      stories.set(s.id, { id:s.id, pages:s.pages.map((p,i) => ({w:p.w ?? old[i]?.w})) });
      s.pages.forEach((p,i) => add(root+'p'+(i+1), name+(i+1)+'쪽', 'story', p));
    }
  }
  const items = {} as Record<LangId, Row[]>;
  for (const lang of langs) {
    const list: Row[] = [];
    for (const [key, source] of rows) {
      if (key.includes(':')) continue;
      const {group,where,text,ko} = rows.get(lang+':'+key) ?? source;
      const read = (l:LangId) => {
        const v = changes[l]?.[key];
        const result = (v === undefined ? pack.text?.[l]?.[key] : v) ?? text[l];
        return typeof result === 'string' ? result : '';
      };
      // The English field can itself be edited. Keep an independent placeholder reference.
      const expected = base!.rows.get(key)?.text.en ?? ko;
      list.push({ key, group, where, ko, text:read(lang), en:read('en'), expected });
    }
    items[lang] = list;
  }
  return { items, STORIES:[...stories.values()] };
}
