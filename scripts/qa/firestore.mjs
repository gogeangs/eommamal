// Minimal Firestore REST client for GitHub Actions, signed in with a service account
// (FIREBASE_SERVICE_ACCOUNT = the JSON key file's content). No extra npm packages.
import { createSign } from 'node:crypto';

export function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON'); }
}

async function token(sa) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const sig = createSign('RSA-SHA256').update(body).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${body}.${sig}` }),
  });
  if (!r.ok) throw new Error(`service account sign-in failed: ${r.status} ${await r.text()}`);
  return (await r.json()).access_token;
}

// Firestore's typed JSON <-> plain values
const enc = (v) => {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
};
const dec = (v) => {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(dec);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, dec(x)]));
  return null;
};

export async function firestore(sa) {
  const tk = await token(sa);
  const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
  const h = { authorization: `Bearer ${tk}`, 'content-type': 'application/json' };
  return {
    async get(path) {
      const r = await fetch(`${base}/${path}`, { headers: h });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`read ${path}: ${r.status} ${await r.text()}`);
      return dec({ mapValue: { fields: (await r.json()).fields ?? {} } });
    },
    /** replaces the whole document */
    async set(path, data) {
      const r = await fetch(`${base}/${path}`, { method: 'PATCH', headers: h, body: JSON.stringify({ fields: enc(data).mapValue.fields }) });
      if (!r.ok) throw new Error(`write ${path}: ${r.status} ${await r.text()}`);
    },
  };
}
