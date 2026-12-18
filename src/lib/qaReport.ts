import type { QaDoc, QaItem } from './backend';
import type { LangId } from '../content';
import { LANG_IDS } from '../content/pack';

export type Reports = Partial<Record<LangId, QaDoc>>;

// Local files never replace translations or reviewer marks. Only display plain-text findings.
export function readReport(input: string): Reports {
  const data = JSON.parse(input);
  const result: Reports = {};
  for (const lang of LANG_IDS) {
    const rows = data?.[lang];
    if (rows == null) continue;
    if (!Array.isArray(rows) || !rows.length) throw new Error('Empty report');
    const keys = new Set<string>();
    const counts: Record<string, number> = { ok: 0, check: 0, error: 0 };
    const items: QaItem[] = rows.map(r => {
      if (typeof r?.k !== 'string' || keys.has(r.k) || typeof r.t !== 'string' ||
          !['ok','check','error'].includes(r.v) || typeof r.h !== 'string') throw new Error('Invalid row');
      keys.add(r.k);
      counts[r.v]++;
      const rules = (r.rules ?? []).map((f: Record<string, unknown>) => {
        if (typeof f.m !== 'string' || typeof f.c !== 'string' ||
            (f.l !== 'warn' && f.l !== 'error')) throw new Error('Invalid finding');
        return { m: f.m, c: f.c, l: f.l };
      });
      return { k: r.k, t: r.t, h: r.h, v: r.v, rules };
    });
    result[lang] = { items, counts, updated: typeof rows[0].at === 'string' ? rows[0].at : undefined };
  }
  if (!Object.keys(result).length) throw new Error('Unknown report');
  return result;
}
