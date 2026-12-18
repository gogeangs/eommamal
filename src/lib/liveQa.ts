import { runRules, type Finding, type Row } from '../../scripts/qa/rules.mjs';
import { collectPack, type Changes } from '../content/qaPack';
import { LANG_IDS, type Pack } from '../content/pack';
import type { LangId } from '../content';
import reviewru from '../content/review/ru.json';
import reviewmn from '../content/review/mn.json';
import reviewvi from '../content/review/vi.json';
import reviewuz from '../content/review/uz.json';
import reviewzh from '../content/review/zh.json';
import reviewen from '../content/review/en.json';
import baseline from '../content/reviewBaseline.json';

type Decision = { kind: string; text: string; ko: string; en: string; question: string; rules: string[] };
export const decisions: Record<string, Decision> = { ...baseline, ...reviewru, ...reviewmn, ...reviewvi, ...reviewuz, ...reviewzh, ...reviewen };
export type Issue = Finding & { lang: LangId; where: string };
export type Report = ReturnType<typeof inspect>;
const tokens = (s: string) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [];
const vocabulary = new Map<string,Set<string>>();
function nearTypo(lang: LangId, text: string) {
  if (lang === 'zh') return;
  let known = vocabulary.get(lang);
  if (!known) {
    known = new Set(Object.entries(decisions).filter(([id,d]) => id.startsWith(lang+':') && d.kind !== 'native')
      .flatMap(([,d]) => tokens(d.text)));
    vocabulary.set(lang, known);
  }
  for (const word of tokens(text)) {
    if (word.length < 4 || word.length > 40 || known.has(word)) continue;
    for (let i=0; i<word.length-1; i++) {
      const swapped = word.slice(0,i)+word[i+1]+word[i]+word.slice(i+2);
      const shorter = word.slice(0,i)+word.slice(i+1);
      const doubled = word.slice(0,i)+word[i]+word.slice(i);
      const suggestion = known.has(swapped) ? swapped : word[i]===word[i+1] && known.has(shorter) ? shorter
        : known.has(doubled) ? doubled : '';
      if (suggestion) return '오타가 의심돼요. ‘'+word+'’와 기존 표현 ‘'+suggestion+'’을 비교해 주세요.';
    }
  }
}

export function inspect(pack: Pack, changes: Changes = {}, langs = LANG_IDS) {
  const src = collectPack(pack, changes, langs);
  const rules = runRules(src.items,src);
  const issues: Issue[] = [];
  const rows = new Map<string,Row>();
  const byId = new Map<string,Issue[]>();
  for (const lang of langs) {
    const grouped = new Map<string,Finding[]>();
    for (const f of rules[lang]) {
      const list = grouped.get(f.key) ?? [];
      list.push(f);
      grouped.set(f.key,list);
    }
    for (const row of src.items[lang]) {
      const { key, where, ko, en, text } = row;
      const id = lang+':'+key;
      rows.set(id,row);
      const d = decisions[id];
      const same = d && d.text === text && d.ko === ko && d.en === en;
      const add = (level: Finding['level'], code:string, msg:string) => {
        const issue = { key, lang, where, level, code, msg };
        issues.push(issue);
        const list = byId.get(id) ?? [];
        list.push(issue);
        byId.set(id,list);
      };
      for (const f of grouped.get(key) ?? []) {
        if (same && f.level === 'warn' && d.rules.includes(f.code+'|'+f.msg)) continue;
        add(f.level,f.code,f.msg.replace(/\([a-z]+\)가 이 쪽/, '가 이 쪽'));
      }
      if (!same && text.trim()) {
        const typo = nearTypo(lang,text);
        if (typo) add('warn','typo',typo);
        if (d) add('warn','changed','검수 당시와 원문 또는 번역이 달라졌어요. 뜻을 다시 확인해 주세요.');
      }
    }
  }
  return { issues, rows, byId };
}

// Reviewers only submit one language. Include dependent page warnings when a card changed.
export function affected(issues: Issue[], keys: string[], pack: Pack) {
  const touched = new Set(keys);
  const related = new Set<string>();
  if (keys.some(k=>k.startsWith('word.'))) {
    for (const s of collectPack(pack,{},[]).STORIES) s.pages.forEach((p,i)=>{
      if (p.w?.some(w=>touched.has('word.'+w))) related.add('story.'+s.id+'.p'+(i+1));
    });
  }
  return issues.filter(f=>touched.has(f.key) || (f.code==='word' && related.has(f.key)));
}

// Firestore transactions can retry. Do not publish a merge that introduces
// unchecked text or replaces a newer correction with the editor's old copy.
export function verifyPublication(checked: Pack, merged: Pack, server: Pack | undefined, opened: Pack) {
  const before = collectPack(checked).items;
  const after = collectPack(merged).items;
  for (const lang of LANG_IDS) {
    for (const [key, value] of Object.entries(server?.text?.[lang] ?? {})) {
      if (value !== opened.text?.[lang]?.[key] && value !== merged.text?.[lang]?.[key]) throw conflict();
    }
    if (after[lang].some((row,i)=>row.text !== before[lang][i]?.text)) throw conflict();
  }
}

export const conflict = () => new Error('서버에서 번역이 변경됐어요. 새로고침 후 최신 게시본과 비교해 주세요.');
