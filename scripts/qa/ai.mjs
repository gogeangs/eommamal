// Two independent AI reviewers (Gemini and an OpenAI model). Each one scores every translation,
// says why, suggests a fix and translates it back into Korean (back-translation).
// Neither of them wrote the translations, so they do not share the writer's blind spots.

export const LANG_NAME = { ru: 'Russian', mn: 'Mongolian (Cyrillic)', vi: 'Vietnamese', uz: 'Uzbek (Latin script)', zh: 'Simplified Chinese', en: 'English' };

const RUBRIC = (lang) => `You are a strict native-speaker editor of ${LANG_NAME[lang]} checking translations for a picture-book web app
for children aged 4–8 from immigrant families in Korea. Parents read the parent-screen texts.
For each item compare TRANSLATION with SOURCE (Korean, or English when there is no Korean). ENGLISH_REF is only a hint.
Judge: same meaning (nothing added or lost), correct grammar and spelling, natural wording a native parent would use,
simple enough for a young child (story and child-screen texts), consistent names.
Folk-tale wording that follows a well-known traditional version in ${LANG_NAME[lang]} is fine.
Score 5 = correct and natural; 4 = correct, small style point; 3 = a real mistake a parent would notice;
2 = meaning is wrong or confusing; 1 = wrong language, nonsense or missing.
Return JSON only: {"items":[{"id":…, "score":1-5, "meaning_ok":true|false,
"reason_ko":"short reason in Korean (empty if score 5)", "reason_en":"same reason in English (empty if score 5)",
"fix":"corrected ${LANG_NAME[lang]} text, or empty string if no change is needed",
"back_ko":"faithful back-translation of TRANSLATION into Korean (translate what it says, not what it should say)"}]}`;

const payload = (items) => JSON.stringify(items.map((e, i) => ({
  id: i, where: e.where, SOURCE: e.ko || e.en, ENGLISH_REF: e.ko && e.en ? e.en : undefined, TRANSLATION: e.text,
})));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withRetry(fn, tries = 5) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (err) {
      const retry = /\b(429|500|502|503|504)\b|ECONNRESET|fetch failed/.test(String(err));
      if (!retry || i >= tries - 1) throw err;
      await sleep(2000 * 2 ** i);
    }
  }
}
const parse = (txt) => {
  const m = txt.match(/\{[\s\S]*\}/);
  const j = JSON.parse(m ? m[0] : txt);
  return Array.isArray(j) ? j : j.items ?? [];
};

export function gemini(apiKey, model = process.env.GEMINI_MODEL || 'gemini-2.5-flash') {
  return {
    id: 'g', name: `Gemini (${model})`,
    async judge(lang, items) {
      return withRetry(async () => {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: RUBRIC(lang) }] },
            contents: [{ role: 'user', parts: [{ text: payload(items) }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
        });
        if (!r.ok) throw new Error(`Gemini ${r.status}: ${(await r.text()).slice(0, 300)}`);
        const j = await r.json();
        return parse(j.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '{}');
      });
    },
  };
}

export function openai(apiKey, model = process.env.OPENAI_MODEL || 'gpt-4o-mini') {
  return {
    id: 'o', name: `OpenAI (${model})`,
    async judge(lang, items) {
      return withRetry(async () => {
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model, temperature: 0.1, response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: RUBRIC(lang) }, { role: 'user', content: payload(items) }],
          }),
        });
        if (!r.ok) throw new Error(`OpenAI ${r.status}: ${(await r.text()).slice(0, 300)}`);
        return parse((await r.json()).choices?.[0]?.message?.content ?? '{}');
      });
    },
  };
}

/** For tests and dry runs: a fake reviewer that dislikes texts containing "??". */
export function mock(id = 'm') {
  return {
    id, name: `mock-${id}`,
    async judge(_lang, items) {
      return items.map((e, i) => e.text.includes('??')
        ? { id: i, score: 2, meaning_ok: false, reason_ko: '뜻이 달라요(테스트)', reason_en: 'Meaning differs (test)', fix: e.text.replace('??', ''), back_ko: '(역번역)' }
        : { id: i, score: 5, meaning_ok: true, reason_ko: '', reason_en: '', fix: '', back_ko: e.ko || '' });
    },
  };
}

/** Runs one reviewer over a language in batches; returns results by key. */
export async function judgeAll(reviewer, lang, items, { batch = 20, log = () => {} } = {}) {
  const out = {};
  for (let i = 0; i < items.length; i += batch) {
    const part = items.slice(i, i + batch);
    let res = [];
    try { res = await reviewer.judge(lang, part); } catch (err) { log(`  ! ${reviewer.name} ${lang} ${i}: ${err.message}`); }
    for (const x of res) {
      const e = part[Number(x?.id)];
      if (!e) continue;
      out[e.key] = {
        score: Math.max(1, Math.min(5, Math.round(Number(x.score) || 0))) || null,
        meaningOk: x.meaning_ok !== false,
        reasonKo: String(x.reason_ko ?? '').slice(0, 300), reasonEn: String(x.reason_en ?? '').slice(0, 300),
        fix: String(x.fix ?? '').trim() === e.text.trim() ? '' : String(x.fix ?? '').slice(0, 600),
        back: String(x.back_ko ?? '').slice(0, 600),
      };
    }
    log(`  ${reviewer.name} ${lang}: ${Math.min(i + batch, items.length)}/${items.length}`);
  }
  return out;
}
