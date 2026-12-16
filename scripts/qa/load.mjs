// Loads the app's translatable texts (src/content) into Node, without a TypeScript runtime.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

export async function loadSource() {
  const out = await build({
    entryPoints: [fileURLToPath(new URL('./source.ts', import.meta.url))],
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    // the app's asset imports (images) are not needed here
    loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty', '.jpg': 'empty', '.css': 'empty', '.ttf': 'empty', '.woff2': 'empty' },
    define: { 'import.meta.env': '{}' },
  });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
}

/**
 * Every text to check, per language: { key, where, group, ko, en, text } — with the corrections
 * already published on the server applied (`overrides` = Pack.text from Firestore).
 */
export function collect(src, overrides = {}) {
  const items = {};
  for (const l of src.LANG_IDS) {
    items[l] = src.entries().map((e) => ({
      key: e.key, where: e.where, group: e.group,
      ko: src.koOf(e, l), en: e.en ?? '',
      text: overrides?.[l]?.[e.key] ?? e.get(l) ?? '',
    }));
  }
  return items;
}
