// Where content packs live. Today: a JSON file published with the app, plus drafts and
// previews in this browser. With a server (Firebase) the published pack comes from there,
// and the admin screen will not need to change.

import { emptyPack, type Pack, type ReviewMark } from '../content/pack';
import type { LangId } from '../content/types';
import { type QaDoc, backend } from './backend';

export interface ContentStore {
  /** The published pack, or null when none is published yet. */
  loadPublished(): Promise<Pack | null>;
  /** The editor's work in progress on this device. */
  loadDraft(): Pack | null;
  saveDraft(pack: Pack): void;
  /** Preview: the app shows this pack instead of the published one on this device. */
  loadPreview(): Pack | null;
  startPreview(pack: Pack): void;
  stopPreview(): void;
}

const DRAFT = 'emb-admin-draft';
const PREVIEW = 'emb-admin-preview';

function readJson(key: string): Pack | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as Pack) : null;
  } catch {
    return null;
  }
}

/** Thrown when the browser refuses to store more (usually too many large pictures). */
export class StorageFullError extends Error {}

function writeJson(key: string, pack: Pack) {
  try {
    localStorage.setItem(key, JSON.stringify(pack));
  } catch (e) {
    throw new StorageFullError(String(e));
  }
}

export const fileStore: ContentStore = {
  async loadPublished() {
    // With a server, the pack published from the admin screen wins; the file is the fallback.
    const be = backend();
    if (be) {
      try {
        const j = await Promise.race([be.then((x) => x.loadContent()), new Promise<null>((r) => setTimeout(() => r(null), 4000))]);
        if (j) return j;
      } catch { /* offline: use the file */ }
    }
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}content/pack.json`, { cache: 'no-cache' });
      if (!res.ok) return null;
      const j = (await res.json()) as Pack;
      return j && j.version === 1 ? j : null;
    } catch {
      return null;
    }
  },
  loadDraft: () => readJson(DRAFT),
  saveDraft: (pack) => writeJson(DRAFT, pack),
  // Keep just one copy of the illustrations. Older previews contain the full pack.
  loadPreview: () => {
    try {
      return readJson(localStorage.getItem(PREVIEW) === 'draft' ? DRAFT : PREVIEW);
    } catch { return null; }
  },
  startPreview: (pack) => {
    writeJson(DRAFT, pack);
    try { localStorage.setItem(PREVIEW, 'draft'); }
    catch (e) { throw new StorageFullError(String(e)); }
  },
  stopPreview: () => {
    try { localStorage.removeItem(PREVIEW); } catch { /* ignore */ }
  },
};

export const contentStore: ContentStore = fileStore;

/** The pack that was published when the app started (the admin screen starts from it). */
export let publishedPack: Pack = emptyPack();
export const setPublishedPack = (p: Pack | null) => { publishedPack = p ?? emptyPack(); };
export const previewActive = () => !!contentStore.loadPreview();

export async function publishToServer(pack: Pack, userId: string, onStep?: (msg: string) => void): Promise<Pack> {
  const p = backend();
  if (!p) throw new Error('서버가 설정되지 않았어요.');
  const out = JSON.parse(JSON.stringify(pack)) as Pack;
  out.updated = new Date().toISOString();
  const images=[...out.stories.flatMap(s=>s.pages),...out.words].filter(item=>item.img?.startsWith('data:'));
  for (const [i,item] of images.entries()) {
    onStep?.('그림 저장 중 · '+(i+1)+' / '+images.length);
    try {
      const {url}=await (await p).studio<{url:string}>({action:'publishImage',src:item.img});
      if (!url.startsWith('https://firebasestorage.googleapis.com/')) throw new Error();
      item.img=url;
    } catch { throw new Error('그림 저장소 연결을 확인해 주세요. 아래 콘텐츠 파일 내려받기도 사용할 수 있어요.'); }
  }
  if (JSON.stringify(out).length > 900_000) throw new Error('내용이 너무 커서 서버에 올릴 수 없어요. 파일로 게시해 주세요.');
  onStep?.('내용 저장 중');
  const result = await (await p).publishContent(out, userId, publishedPack) || out;
  setPublishedPack(result);
  return result;
}

/** Saves one language's translation corrections and review marks to the server (reviewers and admins). */
export async function saveReviewToServer(lang: LangId, texts: Record<string, string | null>, marks: Record<string, ReviewMark | null>) {
  const p = backend();
  if (!p) throw new Error('서버가 설정되지 않았어요.');
  try { await (await p).saveReview(lang, texts, marks, publishedPack); }
  catch (e) {
    const m = e instanceof Error ? e.message : String(e);
    throw new Error(/permission/i.test(m) ? '이 언어의 검수 권한이 없어요.' : m);
  }
}

/** Translation cross-check results for one language, or null (no server, no permission, never run). */
export async function loadQaFromServer(lang: LangId): Promise<QaDoc | null> {
  const p = backend();
  if (!p) return null;
  try { return await (await p).loadQa(lang); } catch { return null; }
}
