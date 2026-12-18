import { readFileSync } from 'node:fs';
const baseline = JSON.parse(readFileSync(new URL('../../src/content/reviewBaseline.json', import.meta.url), 'utf8'));

for (const lang of ['ru', 'mn', 'vi', 'uz', 'zh', 'en']) {
  const path = new URL(`../../src/content/review/${lang}.json`, import.meta.url);
  Object.assign(baseline, JSON.parse(readFileSync(path, 'utf8')));
}

// Never blanket-ignore a word, a rule, a new finding or a different translation.
export function reviewWarnings(lang, e, findings) {
  const d = baseline[lang + ':' + e.key];
  if (!d) return findings;
  if (d.ko !== e.ko || d.en !== e.en || d.text !== e.text) {
    return [...findings, { key: e.key, level: 'warn', code: 'changed', msg: '검수 당시와 원문 또는 번역이 달라졌어요. 다시 확인해 주세요.' }];
  }
  if (d.kind === 'native') {
    return [...findings, { key: e.key, level: 'warn', code: 'native', msg: '원어민 확인 요청 — ' + d.question }];
  }
  return findings.filter(f => f.level !== 'warn' || !d.rules.includes(f.code + '|' + f.msg));
}
