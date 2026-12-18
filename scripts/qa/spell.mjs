import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { loadModule } from 'hunspell-asm';

const uzBase = 'https://raw.githubusercontent.com/u2b3k/uz-hunspell/a27cccf4f7dd06734b0bc66d56ce759f9fc28b61/uz_UZ.';
function uzFile(ext, sha) {
  const bytes = execFileSync('curl', ['-fsSL', '--retry', '2', '--max-time', '60', uzBase + ext], { maxBuffer: 5000000 });
  if (createHash('sha256').update(bytes).digest('hex') !== sha) throw new Error('Uzbek dictionary checksum mismatch');
  return bytes;
}
function uzbek() {
  return {
    aff: uzFile('aff', '511e80a3876772f8ed1764810b14ffed51bba552e8d541064279801520a04872'),
    dic: uzFile('dic', '6ff0ae0c80286b93e826e4c7586378bca53316e84daba9caffa39507d6d1bc0b'),
  };
}

export function tokens(text, lang) {
  const source = lang === 'uz' ? text.replace(/\{\w+\}(?:ning|ni|dan|ga|da)\b/g, ' ') : text;
  const clean = source.normalize('NFC').replace(/https?:\/\/\S+|\S+@\S+|\{[^}]*\}/gu, ' ')
    .replace(/[‘’ʻʼ`]/gu, "'").replace(/\b(?:Project30s(?: Inc)?|App Store|Google Play|Google|Firebase|PWA|QR|PDF|AI|Android|iOS|YouTube|Chrome|Safari|WebP|WiFi)\b/g, ' ');
  const prepared = lang === 'uz' ? clean.replace(/([oOgG])'/g, '$1ʻ') : clean;
  const words = prepared.match(/[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)*/gu) ?? [];
  return [...new Set(words.map(w => lang === 'uz' ? w.replace(/'/g,'ʼ') : w)
    .filter(w => w.length > 1 && (lang === 'mn' || lang === 'ru' ? /^\p{Script=Cyrillic}/u : /^\p{Script=Latin}/u).test(w)))];
}

export async function misses(lang, entries) {
  const data = lang === 'uz' ? uzbek() : (await import('dictionary-' + lang)).default;
  const factory = await loadModule();
  const a = factory.mountBuffer(data.aff), d = factory.mountBuffer(data.dic);
  const dict = factory.create(a, d);
  try {
    const unknown = new Map();
    for (const e of entries) {
      for (const w of tokens(e.text,lang)) {
        if (dict.spell(w) || dict.spell(w.toLowerCase())) continue;
        if (!unknown.has(w)) unknown.set(w, []);
        unknown.get(w).push(e.key);
      }
    }
    return unknown;
  } finally {
    dict.dispose();
    factory.unmount(a);
    factory.unmount(d);
  }
}

// Exceptions for names, product names, loanwords and accepted regional spellings.
// These suppress only dictionary warnings, never the existing structural checks.
const allowed = {
  en: 'Nabi Seollal hanbok tteokguk yunnori axe Chuseok songpyeon ger Eommamal',
  vi: 'cún Nabi Mini Seollal hanbok tteokguk yutnori Chuseok songpyeon ger khỏe hòa Hủy',
  ru: 'дедку дедка Наби Минхо Соллаля Соллаль ханбок ттоккук юннори сонпхён',
  mn: 'Наби Набид Мини Минигийн Минхо Минхог Сөллалын Сөллал ханбок ттоггүг ютнори сонпён рүү руу',
  uz: 'Minho Minhoning Minhoni Sollal hanbok ttokguk yutnori Minining songpyon',
};
export async function spellRules(lang, entries) {
  if (lang === 'zh') return [];
  if (!Object.hasOwn(allowed, lang)) throw new Error('Unsupported dictionary');
  const skip = new Set(allowed[lang].toLowerCase().split(' '));
  const byKey = new Map();
  for (const [word, keys] of await misses(lang, entries)) {
    if (skip.has(word.toLowerCase())) continue;
    for (const k of keys) {
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(word);
    }
  }
  return Array.from(byKey, ([key, words]) => ({
    key, level: 'warn', code: 'spell',
    msg: '사전에 없는 표기 · Check spelling: ' + words.join(', '),
  }));
}
