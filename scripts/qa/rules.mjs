// Free, offline checks — no AI. Each finding: { key, level: 'error' | 'warn', code, msg } (msg in Korean).
// error = almost certainly wrong (empty, wrong alphabet, Korean left in, lost placeholder)
// warn  = worth a look (odd length, inconsistent spelling, word card not found in the story text)

const HANGUL = /[가-힣ㄱ-ㆎ]/;
const CYR = /[Ѐ-ӿ]/g;
const LAT = /[A-Za-zÀ-ɏḀ-ỿ]/g;
const HAN = /[㐀-鿿]/g;
const count = (s, re) => (s.match(re) ?? []).length;

/** Which alphabet each language must use (Mongolian: Cyrillic; Uzbek: the official Latin alphabet). */
const SCRIPT = {
  ru: { re: CYR, name: '키릴 문자' },
  mn: { re: CYR, name: '키릴 문자' },
  uz: { re: LAT, name: '라틴 문자' },
  vi: { re: LAT, name: '라틴 문자' },
  en: { re: LAT, name: '라틴 문자' },
  zh: { re: HAN, name: '한자' },
};

/** Uzbek o‘/g‘ and the tutuq belgisi are written with several look-alike marks; one should be used throughout. */
const UZ_MARKS = { "'": "'", '‘': '‘', '’': '’', 'ʻ': 'ʻ', 'ʼ': 'ʼ', '`': '`' };
const uzMarks = (s) => [...s.matchAll(/[oOgG]([''‘’ʻʼ`])/g)].map((m) => m[1]);

/** Brand and product names stay in Latin letters in every language. */
const BRANDS = /\b(Google|Firebase|Project30s(?: Inc\.?)?|Claude|PWA|iPhone|Android|Safari|Chrome)\b/g;

const ph = (s) => [...(s.match(/\{\w+\}/g) ?? [])].sort().join(' ');
const endMark = (s) => { const m = s.trim().match(/[?!？！]$/); return m ? (m[0] === '？' ? '?' : m[0] === '！' ? '!' : m[0]) : ''; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 1; };

/**
 * @param items  { [lang]: [{ key, where, group, ko, en, text }] }
 * @param src    the loaded app content (STORIES, V) for word-card checks
 */
export function runRules(items, src) {
  const out = {};
  for (const [l, list] of Object.entries(items)) {
    const f = (out[l] = []);
    const add = (key, level, code, msg) => f.push({ key, level, code, msg });

    // length of this language compared with the source, for the "odd length" check
    const ratios = list.filter((e) => e.text && (e.ko || e.en)).map((e) => e.text.length / (e.ko || e.en).length);
    const mid = median(ratios);

    // the Uzbek mark most used across all texts
    let uzMain = null;
    if (l === 'uz') {
      const c = {};
      for (const e of list) for (const m of uzMarks(e.text)) c[m] = (c[m] ?? 0) + 1;
      uzMain = Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    }

    for (const e of list) {
      const t = e.text.trim();
      const bare = t.replace(/\{\w+\}/g, ' ').replace(BRANDS, ' ').trim(); // without {name} placeholders and brand names
      const src0 = e.ko || e.en;
      if (e.ko != null && !e.ko.trim() && (e.group === 'word' || (e.group === 'story' && !e.key.endsWith('.sub'))))
        add(e.key, 'error', 'source', '한국어 원문이 비어 있어요.');
      if (!t) { add(e.key, 'error', 'empty', '번역이 비어 있어요.'); continue; }
      if (HANGUL.test(t)) add(e.key, 'error', 'hangul', '번역에 한국어 글자가 남아 있어요.');
      if (l !== 'en' && e.en && t === e.en.trim() && /[a-z]{3}/i.test(bare)) {
        // one word may be a loanword (hanbok, yut …); a whole sentence left in English is a miss
        if (/\s/.test(bare)) add(e.key, 'error', 'untranslated', '영어 원문이 그대로 들어 있어요(번역 안 됨).');
        else add(e.key, 'warn', 'loanword', '영어와 똑같아요. 그 나라에서도 이렇게 쓰는 말인지 확인해 주세요.');
      }

      const sc = SCRIPT[l];
      if (sc) {
        const want = count(bare, sc.re);
        const letters = count(bare, CYR) + count(bare, LAT) + count(bare, HAN);
        // names and Latin abbreviations are fine; flag only when the wrong alphabet dominates
        if ((letters >= 3 && want / letters < 0.6) || (letters > 0 && !want && !/^[A-Z]{1,2}$/.test(bare))) add(e.key, 'error', 'script', `${sc.name}가 아닌 글자가 대부분이에요.`);
        else if (l === 'mn' && count(bare, LAT) >= 3 && count(bare, CYR) > 0) add(e.key, 'warn', 'mixed', '키릴 문자와 라틴 문자가 섞여 있어요.');
        else if (l === 'uz' && count(bare, CYR) > 0) add(e.key, 'warn', 'mixed', '우즈베크어 라틴 표기에 키릴 문자가 섞여 있어요.');
        else if (letters > want && (count(bare, HAN) && l !== 'zh' || count(bare, CYR) && sc.re !== CYR))
          add(e.key, 'warn', 'mixed', '다른 언어의 문자가 섞여 있어요.');
      }

      const want = ph(e.expected ?? e.en ?? ''), got = ph(t);
      if (want !== got) add(e.key, 'error', 'placeholder', `{…} 표시가 달라요: 원문 ${want || '없음'} / 번역 ${got || '없음'}`);

      // Country-specific card headings describe different content from the global English title.
      const localHeading = e.group === 'culture' && e.key.endsWith('.head') && !e.ko;
      if (!localHeading && src0 && src0.length >= 10) {
        const r = t.length / src0.length / mid;
        if (r > 2.6 || r < 0.38) add(e.key, 'warn', 'length', `길이가 원문에 비해 ${r > 1 ? '너무 길어요' : '너무 짧아요'}(뜻이 더해지거나 빠졌을 수 있어요).`);
      }

      const em = endMark(e.ko || e.en || '');
      if (em && !endMark(t) && !(l === 'mn' && /[?!]/.test(t))) add(e.key, 'warn', 'punct', `원문은 '${em}'로 끝나는데 번역은 아니에요.`);

      const q = count(t, /"/g);
      if (q % 2) add(e.key, 'warn', 'quote', '따옴표(")가 짝이 맞지 않아요.');

      if (uzMain) {
        const odd = uzMarks(t).filter((m) => m !== uzMain);
        if (odd.length) add(e.key, 'warn', 'uzmark', `o‘/g‘ 표기가 다른 글과 달라요(${[...new Set(odd)].join(' ')} → ${uzMain}).`);
      }
    }

    // A word card should use the same word the story page uses (first letters, so endings may differ).
    const byKey = new Map(list.map((e) => [e.key, e]));
    for (const s of src.STORIES) {
      s.pages.forEach((pg, i) => {
        const page = byKey.get(`story.${s.id}.p${i + 1}`);
        if (!page?.text) return;
        for (const w of pg.w ?? []) {
          const word = byKey.get(`word.${w}`)?.text?.trim();
          if (!byKey.has('word.'+w)) { add(page.key,'error','missing-word','연결된 낱말 카드가 없어요. 낱말 목록을 확인해 주세요.'); continue; }
          if (!word) continue;
          // only when the Korean page itself uses the word (some page words are only in the picture)
          const koWord = byKey.get(`word.${w}`)?.ko ?? '';
          if (koWord && !(page.ko ?? '').includes(koWord)) continue;
          const norm = (x) => x.toLowerCase().normalize('NFC').replace(/ё/g, 'е');
          // endings change (звезда → звёздочка, друг → друзья), so compare only the start of the word
          const stem = (x) => (l === 'zh' ? x.slice(0, Math.min(2, x.length)) : x.slice(0, Math.max(3, Math.min(x.length - 1, Math.ceil(x.length * 0.6)))));
          // Keep the single-letter noun ô even when the Vietnamese classifier changes.
          if (l === 'vi' && w === 'umbrella' && norm(word) === 'cái ô' &&
              /(?:^|[^\p{L}])(?:chiếc|cái) ô(?!\p{L})/u.test(norm(page.text))) continue;
          const parts = norm(word).split(/[\s,]+/).filter((p) => p.length > 1 || (l === 'zh' && p.length));
          const hay = norm(page.text);
          if (parts.length && !parts.some((p) => hay.includes(stem(p))))
            add(page.key, 'warn', 'word', `낱말 카드 '${word}'(${w})가 이 쪽 본문에 안 보여요. 같은 뜻을 다른 말로 썼는지 확인해 주세요.`);
        }
      });
    }
  }
  return out;
}
