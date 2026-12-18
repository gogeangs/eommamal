import { familyStore, type FamilyStore } from './familyStore';
// Two-way sync between this device (localStorage) and the family's account (Firebase, see lib/backend.ts).
// Runs as a whole each time (the data is small): pull → merge → push → write back → tell the screens.
//
// Merge rules, against the state both sides had at the last sync ("base"):
//  · collected things only grow: words, phrases, finished books, learning days (union), best stars (max)
//  · settings, reading position and tricky-word counts: the side that changed since the base wins
//  · a child removed on one device is removed everywhere
import { backend } from './backend';
import { SHARED, KEYS, PROGRESS_DEFAULTS, RELOAD_EVENT, load, loadProfiles, prefix, type Profile, type Progress } from './progress';
import { PLAN_KEYS, dayKey } from './plan';

interface Child { id: string; name: string; avatar: string; position: number; progress: Progress }
type Base = { user: string; children: Record<string, Child> };

const BASE_KEY = 'emb-sync-base';
const DELETED_KEY = 'emb-deleted';

const LISTS = ['learned', 'written', 'traced', 'sentences', 'finished', 'learnedHome'] as const;
const MAX_MAPS = ['quizStars', 'dictStars'] as const;
const PICK_MAPS = ['pages', 'misses'] as const;
const SCALARS = ['lang', 'langChosen', 'mode', 'scope', 'dictMode', 'textSize', 'lastOpenedStoryId', 'target', 'parentLang'] as const;

/** JSON with object keys sorted, so the same data compares equal whatever order the server returns. */
const stable = (v: unknown): string =>
  v && typeof v === 'object'
    ? Array.isArray(v) ? `[${v.map(stable).join(',')}]` : `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(',')}}`
    : JSON.stringify(v) ?? 'null';
const same = (a: unknown, b: unknown) => stable(a) === stable(b);
const pick = <T,>(base: T, local: T, remote: T) => (same(local, base) ? remote : local);

export function mergeProgress(base: Progress, local: Progress, remote: Progress): Progress {
  // Only combine learning records from the same reset generation.
  if ((local.resetAt ?? 0) !== (remote.resetAt ?? 0)) {
    const newer = (local.resetAt ?? 0) > (remote.resetAt ?? 0) ? local : remote;
    const result = { ...PROGRESS_DEFAULTS, ...newer };
    for (const k of SHARED) Object.assign(result, { [k]: pick(base[k], local[k], remote[k]) });
    return result;
  }
  const out = { ...PROGRESS_DEFAULTS, ...remote } as Progress;
  for (const k of LISTS) out[k] = [...new Set([...(local[k] ?? []), ...(remote[k] ?? [])])];
  out.days = [...new Set([...(local.days ?? []), ...(remote.days ?? [])])].sort().slice(-120);
  for (const k of MAX_MAPS) {
    const m: Record<string, number> = { ...(remote[k] ?? {}) };
    for (const [id, n] of Object.entries(local[k] ?? {})) m[id] = Math.max(m[id] ?? 0, n);
    out[k] = m;
  }
  for (const k of PICK_MAPS) {
    const m: Record<string, number> = {};
    const ids = new Set([...Object.keys(local[k] ?? {}), ...Object.keys(remote[k] ?? {}), ...Object.keys(base[k] ?? {})]);
    for (const id of ids) {
      const v = pick(base[k]?.[id], local[k]?.[id], remote[k]?.[id]);
      if (typeof v === 'number' && (k === 'pages' || v > 0)) m[id] = v;
    }
    out[k] = m;
  }
  for (const k of SCALARS) (out as unknown as Record<string, unknown>)[k] = pick(base[k], local[k], remote[k]);
  return out;
}

function localChildren(store: FamilyStore): Child[] {
  return loadProfiles(store).map((pr: Profile, i: number) => ({ id: pr.id, name: pr.name, avatar: pr.avatar, position: i, progress: load(store, pr.id) }));
}

function writeLocal(store: FamilyStore, children: Child[]) {
  const { read: get, put } = store;
  const list = [...children].sort((a, b) => a.position - b.position);
  put('emb-profiles', list.map(({ id, name, avatar }) => ({ id, name, avatar })));
  for (const c of list) for (const k of KEYS) put(prefix(c.id) + k, c.progress[k]);
  const cur = get<string>('emb-profile', 'p1');
  if (!list.some((c) => c.id === cur) && list[0]) put('emb-profile', list[0].id);
}

export interface SyncResult { at: number; children: number }

export async function syncNow(userId: string, active = () => true): Promise<SyncResult> {
  const store = familyStore(userId);
  const { read: get, put } = store;
  const check = () => { if (!active()) throw new Error('계정이 변경됐어요.'); };
  check();
  const be = await backend();
  check();
  if (!be) throw new Error('서버가 설정되지 않았어요.');
  const today = dayKey();

  // 1. family: the earliest trial start seen anywhere
  const first = await be.ensureFamily(userId, get<string>(PLAN_KEYS.first, today) || today);

  check();
  // 2. children
  const rows = await be.getChildren(userId);
  check();
  const remote = new Map<string, Child>(rows.map((r) => [r.id, { id: r.id, name: r.name, avatar: r.avatar, position: r.position, progress: { ...PROGRESS_DEFAULTS, ...(r.progress as Progress) } }]));
  const baseAll = get<Base | null>(BASE_KEY, null);
  const base = baseAll?.user === userId ? baseAll.children : {};
  const deleted = new Set(get<string[]>(DELETED_KEY, []));
  const local = new Map(localChildren(store).map((c) => [c.id, c]));

  const snapshot = [...local.values()];
  // A clean device's placeholder is not a new child on an existing account.
  if (remote.size && !baseAll && !get('emb-profiles', null) && local.size === 1 &&
      same(local.get('p1')?.progress, PROGRESS_DEFAULTS)) local.clear();
  const merged: Child[] = [];
  for (const id of new Set([...local.keys(), ...remote.keys()])) {
    if (deleted.has(id)) continue;
    const l = local.get(id), r = remote.get(id), b = base[id];
    if (l && r) {
      const bp = b?.progress ?? (PROGRESS_DEFAULTS as Progress);
      merged.push({
        id,
        name: pick(b?.name ?? '', l.name, r.name),
        avatar: pick(b?.avatar ?? 'cat', l.avatar, r.avatar),
        position: l.position,
        progress: mergeProgress(bp, l.progress, r.progress),
      });
    } else if (l) {
      // Only here: new on this device — or deleted on another device since the last sync.
      if (b && !r) continue;
      merged.push(l);
    } else if (r) {
      if (b) continue; // removed on this device since the last sync
      merged.push(r);
    }
  }
  if (!merged.length) merged.push(local.get('p1') ?? localChildren(store)[0]);

  // 3. push what differs from the server
  const upserts = merged.filter((c) => !same(c, remote.get(c.id)));
  if (upserts.length) await be.putChildren(userId, upserts);
  check();
  const gone = [...remote.keys()].filter((id) => !merged.some((c) => c.id === id));
  if (gone.length) await be.deleteChildren(userId, gone);

  check();
  // 4. today's opened stories (free plan allowance is per family)
  const reads = get<{ day: string; ids: string[] }>(PLAN_KEYS.reads, { day: today, ids: [] });
  const ids = await be.markReads(userId, today, reads.day === today ? reads.ids : []);

  check();
  // 5. subscription bought in the app (also unlocks the web version when signed in)
  const sub = await be.getSubscription(userId);
  check();
  const serverActive = !!sub?.active && (!sub.until || new Date(sub.until) > new Date());
  const localSub = get<{ active: boolean; until?: string }>(PLAN_KEYS.sub, { active: false });
  if (serverActive) put(PLAN_KEYS.sub, { active: true, until: sub?.until });
  else if (localSub.active && localSub.until && new Date(localSub.until) < new Date()) put(PLAN_KEYS.sub, { active: false });

  // 6. write back and remember this state as the next base
  // An edit during network I/O already queued a follow-up sync. Keep it intact.
  if (!same(snapshot, localChildren(store))) return { at: Date.now(), children: localChildren(store).length };
  for (const id of local.keys()) {
    if (!merged.some(c => c.id === id)) {
      for (const key of KEYS) store.remove(prefix(id) + key);
    }
  }
  writeLocal(store, merged);
  put(PLAN_KEYS.first, first ?? today);
  put(PLAN_KEYS.reads, { day: today, ids: (ids as string[] | null) ?? [] });
  put(BASE_KEY, { user: userId, children: Object.fromEntries(merged.map((c) => [c.id, c])) } satisfies Base);
  put(DELETED_KEY, []);
  window.dispatchEvent(new Event(RELOAD_EVENT));
  return { at: Date.now(), children: merged.length };
}

export function clearFamily(userId: string) {
  const store = familyStore(userId);
  const ids = new Set(['p1', ...loadProfiles(store).map(p => p.id), ...store.read<string[]>(DELETED_KEY, [])]);
  for (const id of ids) for (const key of KEYS) store.remove(prefix(id) + key);
  for (const key of ['emb-profile', 'emb-profiles', DELETED_KEY, ...Object.values(PLAN_KEYS), BASE_KEY]) store.remove(key);
}
