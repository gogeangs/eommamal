#!/usr/bin/env node
// Translation cross-check. Usage:
//   node scripts/qa/check.mjs [--langs=all|mn,uz] [--ai=auto|off|mock] [--force] [--no-write] [--report=qa-report.md]
//
// 1. Reads every translatable text of the app, with the corrections already published on the server.
// 2. Rule checks (free): empty, wrong alphabet, Korean left in, {placeholders}, odd length, spelling marks, word cards.
// 3. AI cross-check (when keys are set): Gemini and an OpenAI model each score every text, explain, suggest a fix
//    and back-translate it into Korean. Texts that did not change since the last run are not sent again.
// 4. Saves results to Firestore qa/{lang} (shown in the app's translation review screen) and writes a report.
//
// Environment: GEMINI_API_KEY, OPENAI_API_KEY (either or both), FIREBASE_SERVICE_ACCOUNT (JSON key),
//              GEMINI_MODEL, OPENAI_MODEL (optional).
import { createHash } from 'node:crypto';
import { appendFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { loadSource } from './load.mjs';
import { runRules } from './rules.mjs';
import { reviewWarnings } from './decisions.mjs';
import { gemini, judgeAll, LANG_NAME, mock, openai } from './ai.mjs';
import { firestore, serviceAccount } from './firestore.mjs';

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? (process.argv.includes(`--${n}`) ? true : d);
const log = (...a) => console.log(...a);
const hash = (e) => createHash('sha1').update(`${e.ko}\u0001${e.en}\u0001${e.text}`).digest('base64url').slice(0, 12);

const src = await loadSource();
const packPath = arg('pack', '');
const sa = packPath || process.argv.includes('--shipped') ? null : serviceAccount();
const db = sa ? await firestore(sa) : null;
log(db ? `Firestore: ${sa.project_id}` : 'Firestore: not configured (report only)');

const content = db ? await db.get('content/main') : null;
const path = packPath || 'public/content/pack.json';
const pack = content ?? (packPath || existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { stories:[], words:[] });
const snapshot = src.collectPack(pack);
const { items } = snapshot;
const langsArg = String(arg('langs', 'all'));
const langs = langsArg === 'all' ? src.LANG_IDS : langsArg.split(',').filter((l) => src.LANG_IDS.includes(l));

const aiMode = packPath ? 'off' : String(arg('ai', 'off'));
const reviewers = aiMode === 'off' ? [] : aiMode === 'mock' ? [mock('g'), mock('o')] : [
  process.env.GEMINI_API_KEY && gemini(process.env.GEMINI_API_KEY),
  process.env.OPENAI_API_KEY && openai(process.env.OPENAI_API_KEY),
].filter(Boolean);
log(`AI reviewers: ${reviewers.map((r) => r.name).join(', ') || 'none (rule checks only)'}`);

const rules = runRules(items, snapshot);
if (!langs.length) throw new Error('No valid language selected');
const spell = process.argv.includes('--spell');
if (spell) {
  const { spellRules } = await import('./spell.mjs');
  for (const lang of new Set(langs)) {
    const extra = await spellRules(lang, items[lang]);
    rules[lang].push(...extra);
    log(lang, lang === 'zh' ? 'rules only' : 'Hunspell warnings: ' + extra.length);
  }
}
const force = !!arg('force', false);
const write = !arg('no-write', false) && !!db;
const summary = [];
const full = {};

for (const lang of langs) {
  log(`\n${lang} — ${LANG_NAME[lang]}: ${items[lang].length} texts`);
  const prev = db && !force ? await db.get(`qa/${lang}`) : null;
  const prevBy = new Map((prev?.items ?? []).map((x) => [x.k, x]));

  // AI: only texts that are new or changed since the last run (or that this reviewer has not seen)
  const ai = {};
  for (const r of reviewers) {
    const todo = items[lang].filter((e) => e.text.trim() && (prevBy.get(e.key)?.h !== hash(e) || !prevBy.get(e.key)?.ai?.[r.id]));
    const reuse = items[lang].filter((e) => !todo.includes(e) && prevBy.get(e.key)?.ai?.[r.id]);
    for (const e of reuse) (ai[e.key] ??= {})[r.id] = prevBy.get(e.key).ai[r.id];
    if (todo.length) log(`  ${r.name}: ${todo.length} to check, ${reuse.length} unchanged`);
    const res = todo.length ? await judgeAll(r, lang, todo, { log }) : {};
    for (const [k, v] of Object.entries(res)) (ai[k] ??= {})[r.id] = v;
  }

  const rulesBy = {};
  for (const f of rules[lang] ?? []) (rulesBy[f.key] ??= []).push(f);

  const out = items[lang].map((e) => {
    const rf = reviewWarnings(lang, e, rulesBy[e.key] ?? []);
    const a = ai[e.key] ?? {};
    const scores = Object.values(a).map((x) => x?.score).filter(Boolean);
    const low = scores.length ? Math.min(...scores) : null;
    const split = scores.length >= 2 && Math.max(...scores) - Math.min(...scores) >= 2;
    const meaningBad = Object.values(a).some((x) => x && !x.meaningOk);
    const v = rf.some((f) => f.level === 'error') || (low != null && low <= 2) ? 'error'
      : rf.length || (low != null && low <= 3) || split || meaningBad ? 'check' : 'ok';
    const row = { k: e.key, h: hash(e), t: e.text, v, at: new Date().toISOString().slice(0, 10) };
    if (rf.length) row.rules = rf.map((f) => ({ l: f.level, c: f.code, m: f.msg }));
    if (Object.keys(a).length) row.ai = Object.fromEntries(Object.entries(a).filter(([, x]) => x).map(([id, x]) => [id, {
      s: x.score, ok: x.meaningOk, rk: x.reasonKo || undefined, re: x.reasonEn || undefined, fix: x.fix || undefined, back: x.back || undefined,
    }]));
    if (split) row.split = true;
    return JSON.parse(JSON.stringify(row)); // drops undefined fields (Firestore rejects them)
  });

  const counts = { ok: 0, check: 0, error: 0 };
  for (const r of out) counts[r.v]++;
  full[lang] = out;
  log(`  → ok ${counts.ok} · check ${counts.check} · error ${counts.error}`);
  summary.push({ lang, counts, out });

  if (write) {
    await db.set(`qa/${lang}`, {
      updated: new Date().toISOString(),
      models: reviewers.map((r) => ({ id: r.id, name: r.name })),
      counts, items: out,
    });
    log(`  saved qa/${lang}`);
  }
}

// Report (Korean): counts and the lines to look at first
const byName = new Map(items[langs[0]]?.map((e) => [e.key, e.where]) ?? []);
let md = `# 번역 교차 검사 결과\n\n- 검사: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC\n- AI: ${reviewers.map((r) => r.name).join(', ') || '없음'}\n- 맞춤법: ${spell ? 'Hunspell (중국어는 규칙만 검사) · 사전 미등록은 오류 확정이 아닙니다.' : '사용 안 함'}\n\n| 언어 | 문제 없음 | 확인 필요 | 오류 |\n|---|---|---|---|\n`;
for (const s of summary) md += `| ${LANG_NAME[s.lang]} | ${s.counts.ok} | ${s.counts.check} | ${s.counts.error} |\n`;
for (const s of summary) {
  const bad = s.out.filter((r) => r.v !== 'ok').sort((a, b) => (a.v === 'error' ? -1 : 1) - (b.v === 'error' ? -1 : 1));
  if (!bad.length) continue;
  md += `\n## ${LANG_NAME[s.lang]} (${bad.length})\n\n`;
  for (const r of bad) {
    const text = items[s.lang].find((e) => e.key === r.k)?.text ?? '';
    const why = [...(r.rules ?? []).map((f) => f.m), ...Object.entries(r.ai ?? {}).filter(([, x]) => x.rk).map(([id, x]) => `${id === 'g' ? 'Gemini' : id === 'o' ? 'GPT' : id} ${x.s}점: ${x.rk}`)];
    md += `- ${r.v === 'error' ? '🔴' : '🟡'} **${byName.get(r.k) ?? r.k}** — ${text.slice(0, 80)}\n  - ${why.join('\n  - ') || '두 AI의 점수가 크게 달라요'}\n`;
  }
}
const reportPath = arg('report', null);
if (reportPath) { writeFileSync(String(reportPath), md); writeFileSync(String(reportPath).replace(/\.md$/, '.json'), JSON.stringify(full, null, 1)); log(`\nreport: ${reportPath}`); }
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
