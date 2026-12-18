// Bind each provider and each sync to one immutable storage namespace. Old callbacks
// cannot write to another account, even when an auth change happens during a request.
export function familyStore(uid: string | null) {
  let legacy: string | null | undefined;
  try {
    const base = localStorage.getItem('emb-legacy-owner') ?? localStorage.getItem('emb-sync-base');
    if (base === null) legacy = null;
    else {
      const owner = JSON.parse(base)?.user;
      if (typeof owner === 'string' && owner) {
        legacy = owner;
        if (!localStorage.getItem('emb-legacy-owner')) localStorage.setItem('emb-legacy-owner', JSON.stringify({ user: owner }));
      }
    }
  } catch { /* Unknown owner: never expose the unscoped data. */ }
  const scope = uid === legacy ? '' : uid ? 'emb-user:' + encodeURIComponent(uid) + ':' : 'emb-guest:';
  return {
    read<T>(key: string, fallback: T): T {
      try {
        const v = localStorage.getItem(scope + key);
        return v === null ? fallback : JSON.parse(v) as T;
      } catch { return fallback; }
    },
    put(key: string, value: unknown) {
      try { localStorage.setItem(scope + key, JSON.stringify(value)); } catch { /* memory only */ }
    },
    remove(key: string) {
      try { localStorage.removeItem(scope + key); } catch { /* unavailable */ }
    },
  };
}
export type FamilyStore = ReturnType<typeof familyStore>;
