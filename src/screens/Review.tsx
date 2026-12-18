// Translation review: a native speaker reads every text of one language next to the Korean original,
// fixes typos and marks each line as checked. Corrections apply live on this device as a preview and are
// saved to the server (reviewers and admins), or handed over as a file when there is no server.
import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, type LangId } from '../content';
import { GROUPS, entries, koOf, shippedText, type Entry, type Group } from '../content/i18n';
import { LANG_IDS, type Pack, type ReviewMark } from '../content/pack';
import { contentStore, loadQaFromServer, publishedPack, saveReviewToServer, setPublishedPack } from '../lib/contentStore';
import type { QaDoc, QaItem } from '../lib/backend';
import { useAccount } from '../lib/account';
import { AccountPanel } from './AccountPanel';
import { readReport, type Reports } from '../lib/qaReport';
import { affected, decisions, inspect } from '../lib/liveQa';
import { Summary, Feedback, allowAction } from '../components/LiveQa';
import { useNav } from '../nav';

type Draft = { text: Partial<Record<LangId, Record<string, string | null>>>; review: Partial<Record<LangId, Record<string, ReviewMark | null>>> };
const DRAFT_KEY = 'emb-review-draft';
const NAME_KEY = 'emb-reviewer-name';
const LANG_KEY = 'emb-review-lang';

const load = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : f; } catch { return f; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };

const reviewLabels = { accepted: '정상 승인', revised: '수정 반영', native: '원어민 확인' };
type ReviewKind = keyof typeof reviewLabels;
type Filter = ReviewKind | 'live' | 'all' | 'todo' | 'ok' | 'fixed' | 'flag' | 'ai' | 'spell';
const FILTERS: { id: Filter; ko: string }[] = [
  { id: 'all', ko: '전체' },
  { id: 'live', ko: '실시간 확인' },
  { id: 'todo', ko: '검수 전' },
  { id: 'fixed', ko: '고침' },
  { id: 'flag', ko: '다시 볼 것' },
  { id: 'ok', ko: '확인함' },
  { id: 'ai', ko: '자동 검사' },
  { id: 'spell', ko: '맞춤법' },
];

const AI_NAME: Record<string, string> = { g: '제미나이', o: '지피티' };

function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export function Review() {
  const nav = useNav();
  const acc = useAccount();
  const [lang, setLang] = useState<LangId>(() => load<LangId>(LANG_KEY, 'vi'));
  const [group, setGroup] = useState<Group>('story');
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [name, setName] = useState(() => load<string>(NAME_KEY, ''));
  const [draft, setDraft] = useState<Draft>(() => load<Draft>(DRAFT_KEY, { text: {}, review: {} }));
  const saveDialog = useRef<HTMLDialogElement>(null);
  const [reportError, setReportError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [, bump] = useState(0);
  const [serverQa, setQa] = useState<QaDoc | null>(null);
  const [reports, setReports] = useState<Reports | null>(null);
  const qa = reports ? reports[lang] : serverQa;
  async function openReport(file: File) {
    try {
      if (file.size > 5_000_000) throw new Error();
      const data = readReport(await file.text());
      setReports(data);
      if (!data[lang]) setLang(LANG_IDS.find(l => data[l])!);
      setFilter('ai');
      setQ('');
      setReportError('');
    } catch {
      setReportError('검사 보고서를 읽지 못했어요. 검사 결과 파일을 확인해 주세요.');
    }
  }

  useEffect(() => save(DRAFT_KEY, draft), [draft]);
  useEffect(() => save(NAME_KEY, name), [name]);
  useEffect(() => save(LANG_KEY, lang), [lang]);
  // AI cross-check results for this language (admins, and reviewers of this language)
  const canQa = acc.enabled && !!acc.email && acc.reviewLangs.includes(lang);
  useEffect(() => {
    setQa(null);
    if (!canQa) return;
    let live = true;
    void loadQaFromServer(lang).then((d) => { if (live) setQa(d); });
    return () => { live = false; };
  }, [lang, canQa]);
  const qaBy = useMemo(() => new Map((qa?.items ?? []).map((x) => [x.k, x] as [string, QaItem])), [qa]);
  const qaOf = (k: string) => { const x = qaBy.get(k); return x && x.v !== 'ok' ? x : undefined; };

  const all = useMemo(() => entries(), []);
  const [preview] = useState(() => contentStore.loadPreview());
  const pack = preview ?? publishedPack;
  const live = useMemo(() => inspect(pack, { [lang]: draft.text[lang] }, [lang]), [pack, draft.text, lang]);
  const underlying = useMemo(() => {
    const raw = { ...pack, text: { ...pack.text, [lang]: {} } };
    return inspect(raw, {}, [lang]).rows;
  }, [pack,lang]);
  const correction = (key:string, text:string) => underlying.get(lang+':'+key)?.text === text ? null : text;
  const currentText = (e:Entry) => live.rows.get(lang+':'+e.key)?.text ?? e.get(lang);
  const issues = (key:string) => live.byId.get(lang+':'+key);
  const decision = (e: Entry) => {
    const d = decisions[lang + ':' + e.key];
    if (!d) return;
    const current = d.ko === koOf(e, lang) && d.en === (live.rows.get(lang+':'+e.key)?.en ?? '') && d.text === currentText(e);
    return { kind: d.kind as ReviewKind, current, question: d.question };
  };
  const byKind = { accepted: 0, revised: 0, native: 0 };
  for (const e of all) {
    const d = decision(e);
    if (d) byKind[d.kind]++;
  }
  const batch = Object.hasOwnProperty.call(reviewLabels, filter);
  const acrossGroups = batch || filter === 'live' || filter === 'ai' || filter === 'spell';
  const dText = draft.text[lang] ?? {};
  const dMarks = draft.review[lang] ?? {};
  const pubMarks = publishedPack.review?.[lang] ?? {};
  const mark = (k: string): ReviewMark | undefined => (k in dMarks ? dMarks[k] ?? undefined : pubMarks[k]);
  const pending = new Set([...Object.keys(dText), ...Object.keys(dMarks)]).size;

  const counts = useMemo(() => {
    let done = 0, flag = 0;
    for (const e of all) { const m = mark(e.key); if (m) { if (!issues(e.key)?.some(f=>f.level==='error')) done++; if (m.s === 'flag') flag++; } }
    return { done, flag, total: all.length };
  }, [all, draft, lang, live]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = all.filter((e) => {
    if (!acrossGroups && e.group !== group) return false;
    const m = mark(e.key);
    if (filter === 'todo' && m) return false;
    if (filter === 'live') { if (!issues(e.key)) return false; }
    else if (batch) { if (decision(e)?.kind !== filter) return false; }
    else if (filter === 'spell') { if (!qaOf(e.key)?.rules?.some(r => r.c === 'spell')) return false; }
    else if (filter === 'ai') { if (!qaOf(e.key)) return false; }
    else if (filter !== 'all' && filter !== 'todo' && m?.s !== filter) return false;
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      return [e.where, currentText(e), koOf(e, lang), e.en ?? ''].some((x) => x.toLowerCase().includes(s));
    }
    return true;
  });

  const now = () => new Date().toISOString();
  const by = () => name.trim() || acc.email || undefined;
  const setText = (e: Entry, v: string) => {
    e.set(lang, v); // live preview on this device
    setDraft((d) => ({
      text: { ...d.text, [lang]: { ...(d.text[lang] ?? {}), [e.key]: correction(e.key,v) } },
      review: { ...d.review, [lang]: { ...(d.review[lang] ?? {}), [e.key]: { s: 'fixed', by: by(), at: now() } } },
    }));
  };
  const setMark = (e: Entry, m: ReviewMark | null) =>
    setDraft((d) => {
      const marks = { ...d.review[lang] };
      // A null mark is needed only to clear a previously published review.
      if (!m && !pubMarks[e.key]) delete marks[e.key];
      else marks[e.key] = m;
      return { ...d, review: { ...d.review, [lang]: marks } };
    });
  const revert = (e: Entry) => {
    const orig = shippedText(e.key, lang);
    if (orig == null) return;
    e.set(lang, orig);
    setDraft((d) => ({ ...d, text: { ...d.text, [lang]: { ...(d.text[lang] ?? {}), [e.key]: correction(e.key,orig) } } }));
    bump((n) => n + 1);
  };

  const clearLang = () => setDraft((d) => {
    const t = { ...d.text }; const r = { ...d.review }; delete t[lang]; delete r[lang];
    return { text: t, review: r };
  });

  /** Keeps what was saved in this session's idea of the published pack, so marks show as saved. */
  const absorb = () => {
    const p: Pack = JSON.parse(JSON.stringify(publishedPack));
    p.text = { ...(p.text ?? {}) }; p.review = { ...(p.review ?? {}) };
    const t = { ...(p.text[lang] ?? {}) }; const r = { ...(p.review[lang] ?? {}) };
    for (const [k, v] of Object.entries(dText)) { if (v == null) delete t[k]; else t[k] = v; }
    for (const [k, v] of Object.entries(dMarks)) { if (v == null) delete r[k]; else r[k] = v; }
    p.text[lang] = t; p.review[lang] = r;
    setPublishedPack(p);
  };

  function check(action:string, backup=false, target=pack) {
    const changes = { [lang]: dText };
    const result = target === pack ? live : inspect(target,changes,[lang]);
    const keys = [...Object.keys(dText), ...Object.keys(dMarks).filter(k=>dMarks[k]?.s==='ok')];
    if (!backup && keys.some(k=>!result.rows.has(lang+':'+k))) {
      window.alert('대상에 없는 문구가 있어요. 먼저 해당 동화나 낱말을 추가해 주세요.');
      return false;
    }
    return allowAction(affected(result.issues,keys,target),action,backup);
  }

  const saveServer = async () => {
    if (!check('서버 저장',false,publishedPack)) return;
    setBusy(true); setNotice('');
    try {
      await saveReviewToServer(lang, dText, dMarks);
      absorb(); clearLang();
      setNotice('서버에 저장했어요. 앱을 다시 열면 모든 기기에 반영돼요.');
    } catch (e) { setNotice(e instanceof Error && e.message.startsWith('서버에서 번역') ? e.message : '서버에 저장하지 못했어요. 로그인 상태와 저장 권한을 확인해 주세요.'); }
    setBusy(false);
  };

  const toAdminDraft = () => {
    const p: Pack = contentStore.loadDraft() ?? JSON.parse(JSON.stringify(publishedPack));
    p.text = { ...(p.text ?? {}) }; p.review = { ...(p.review ?? {}) };
    const t = { ...(p.text[lang] ?? {}) }; const r = { ...(p.review[lang] ?? {}) };
    for (const [k, v] of Object.entries(dText)) { if (v == null) delete t[k]; else t[k] = v; }
    for (const [k, v] of Object.entries(dMarks)) { if (v == null) delete r[k]; else r[k] = v; }
    p.text[lang] = t; p.review[lang] = r;
    if (!check('관리 화면으로 전달',false,p)) return;
    contentStore.saveDraft(p);
    clearLang();
    setNotice('관리 화면 작업 내용에 넣었어요. 관리 화면 → 내려받기·게시에서 게시해 주세요.');
  };

  const exportFile = () => {
    if (!check('검수 파일 내려받기',true)) return;
    download(`review-${lang}-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify({ kind: 'eommamal-review', lang, by: by(), at: now(), text: dText, review: dMarks }, null, 1));
    setNotice('파일을 내려받았어요. 이 파일을 운영자(biz@project30s.co.kr)에게 보내 주세요.');
  };

  const importFile = async (f: File) => {
    try {
      const j = JSON.parse(await f.text()) as { kind?: string; lang: LangId; text?: Record<string, string | null>; review?: Record<string, ReviewMark | null> };
      if (j.kind !== 'eommamal-review' || !LANG_IDS.includes(j.lang)) throw new Error('검수 파일이 아니에요.');
      if (Object.values(j.text ?? {}).some(v=>v!==null && typeof v!=='string')) throw new Error();
      const byKey = new Map(all.map((e) => [e.key, e]));
      for (const [k, v] of Object.entries(j.text ?? {})) { const e = byKey.get(k); if (e) e.set(j.lang, v ?? shippedText(k, j.lang) ?? e.get(j.lang)); }
      setDraft((d) => ({
        text: { ...d.text, [j.lang]: { ...(d.text[j.lang] ?? {}), ...(j.text ?? {}) } },
        review: { ...d.review, [j.lang]: { ...(d.review[j.lang] ?? {}), ...(j.review ?? {}) } },
      }));
      setFilter('all'); setQ('');
      setLang(j.lang);
      setNotice(`${LANGS.find((l) => l.id === j.lang)?.ko} 검수 파일을 불러왔어요.`);
    } catch { setNotice('검수 파일을 불러오지 못했어요. 파일 형식을 확인해 주세요.'); }
  };

  const canServer = acc.enabled && !!acc.email && acc.reviewLangs.includes(lang);
  const langName = LANGS.find((l) => l.id === lang)!;

  return (
    <div className="admin review" lang="ko">
      <div className="top">
        <button className="ghost back" onClick={() => nav({ view: 'admin' })}>‹ 관리 화면</button>
        <button className="btn2 small" onClick={() => nav({ view: 'home' })}>앱에서 보기</button>
      </div>
      <header>
        <div className="review-heading">
          <h1>번역 검수</h1>
          <button className="btn2 small" aria-haspopup="dialog" onClick={() => saveDialog.current?.showModal()}>저장·파일 관리</button>
        </div>
        <p className="lead">한국어 원문과 비교해 오타를 고치고, 확인한 줄은 ✓를 눌러 주세요. 고친 글은 이 기기에서 바로 앱에 보여요.</p>
      </header>

      <section className="admin-card stack">
        <div className="chips" role="group" aria-label="언어">
          {LANG_IDS.map((l) => {
            const L = LANGS.find((x) => x.id === l)!;
            return <button key={l} className="chip" aria-pressed={l === lang} onClick={() => { setLang(l); if (!reports?.[l] && !batch) setFilter('all'); }}>{L.ko}</button>;
          })}
        </div>
        <div className="stack">
          <b>번역 검수 결과 · {langName.ko}</b>
          <div className="chips" role="group" aria-label="번역 검수 결과">
            {(Object.keys(reviewLabels) as ReviewKind[]).map(k =>
              <button key={k} className="chip" aria-pressed={filter === k} disabled={!byKind[k]}
                onClick={() => { setQ(''); setFilter(filter === k ? 'all' : k); }}>
                {reviewLabels[k]} {byKind[k]}건
              </button>)}
          </div>
          <small>원어민 확인 대상은 {LANG_IDS.map(l => {
            const n = Object.entries(decisions).filter(([id, d]) => id.startsWith(l + ':') && d.kind === 'native').length;
            return n ? LANGS.find(x => x.id === l)!.ko + ' ' + n + '건' : '';
          }).filter(Boolean).join(', ')}입니다. 아래 진행률은 검수자가 직접 표시한 기록입니다.</small>
        </div>
        <div className="review-progress">
          <b>{counts.done} / {counts.total}</b> 검수함{counts.flag ? ` · ⚑ ${counts.flag}` : ''}
          <div className="mini-bar"><i style={{ width: `${(counts.done / Math.max(1, counts.total)) * 100}%` }} /></div>
        </div>
        <div className="chips">
          <label className="btn2 small">검사 결과 열기
            <input type="file" accept=".json" className="sr-only" onChange={ev => {
              const f = ev.target.files?.[0]; if (f) void openReport(f); ev.target.value = '';
            }} />
          </label>
          {reports && <button className="btn2 small" onClick={() => { setReports(null); setFilter('all'); }}>보고서 닫기</button>}
        </div>
        {reportError && <p className="admin-note warn" role="alert">{reportError}</p>}
        {reports && !qa && <p>이 언어의 검사 결과가 없습니다.</p>}
        {qa && (
          <p className="qa-summary">
            {reports ? '파일 검사 결과' : '자동 검사'} · <b className="qa-err">오류 {qa.counts?.error ?? 0}</b> · <b className="qa-chk">확인 필요 {qa.counts?.check ?? 0}</b>
            {qa.updated ? <small> · {qa.updated.slice(0, 10)}</small> : null}
          </p>
        )}
        <label className="field" htmlFor="rv-name"><span className="label">검수자 이름</span>
          <input id="rv-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="이름을 입력해 주세요" /></label>
      </section>

      <Summary list={live.issues} total={live.rows.size} filter={()=>{setQ('');setFilter('live');}} />
      <nav className="admin-tabs" aria-label="종류">
        {GROUPS.map((g) => (
          <button key={g.id} aria-current={!acrossGroups && g.id === group ? 'page' : undefined} onClick={() => { setGroup(g.id); if (acrossGroups) setFilter('all'); }}>{g.ko}</button>
        ))}
      </nav>
      <div className="review-tools">
        <div className="chips" role="group" aria-label="상태">
          {FILTERS.filter((f) => (f.id !== 'ai' && f.id !== 'spell') || qa).map((f) => <button key={f.id} className="chip" aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>{f.ko}</button>)}
        </div>
        <input className="review-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="찾기" aria-label="찾기" />
      </div>

      {(filter === 'ai' || filter === 'spell') && <p className="qa-summary">전체 분류 ({shown.length}) · 사전에 없는 단어도 올바른 표현일 수 있어요.</p>}
      <ol className="review-list">
        {shown.map((e) => {
          const cur = currentText(e);
          const d = decision(e);
          const m = mark(e.key);
          const ko = koOf(e, lang);
          const orig = shippedText(e.key, lang);
          const invalid = issues(e.key)?.some(f=>f.level==='error') ?? false;
          return (
            <li key={e.key} className={`review-item${m ? ` is-${m.s}` : ''}`}>
              <p className="review-where">{e.where.replace(/ · [a-zA-Z]\w*$/, '')}</p>
              {d && <p className="qa-summary">
                <b>{d.current ? reviewLabels[d.kind] : '검수 이후 변경 · 다시 확인'}</b>
                {d.question && <span> · {d.question}</span>}
              </p>}
              {ko && <p className="review-ko" lang="ko"><span>한국어</span>{ko}</p>}
              {!ko && lang !== 'en' && e.en && <p className="review-en" lang="en"><span lang="ko">영어 원문</span>{e.en}</p>}
              <label className="sr-only" htmlFor={`rv-${e.key}`}>{langName.ko}</label>
              <textarea aria-invalid={invalid} spellCheck disabled={busy} id={`rv-${e.key}`} lang={lang} rows={Math.min(6, Math.max(1, Math.ceil(cur.length / 38)))} value={cur}
                onChange={(ev) => setText(e, ev.target.value)} />
              <Feedback issues={issues(e.key)} />
              {(() => {
                const x = qaOf(e.key);
                if (!x) return null;
                const stale = x.t != null && x.t !== cur;
                return (
                  <div className={`qa-box qa-${x.v}`} role="note">
                    <p className="qa-head">{x.v === 'error' ? '오류 가능성 높음' : '확인 필요'}
                      {x.split && <small> · 두 검사 결과가 달라요</small>}
                      {stale && <small> · 검사 뒤 글이 바뀌었어요</small>}</p>
                    {x.rules?.filter(f => f.c !== 'native' || !d?.question).map((f, i) => <p key={i} className="qa-rule">• {f.m.replace(' · Check spelling:', ' —').replace(/\([a-z]+\)가 이 쪽/, '가 이 쪽')}</p>)}
                    {Object.entries(x.ai ?? {}).map(([id, o]) => (
                      <div key={id} className="qa-ai">
                        <p><b>{AI_NAME[id] ?? id}</b> {o.s ? `${o.s}/5` : ''}{o.ok === false ? ' · 뜻이 달라요' : ''}</p>
                        {o.rk && <p>{o.rk}</p>}
                        {o.back && <p className="qa-back"><span>역번역</span>{o.back}</p>}
                        {o.fix && o.fix !== cur && (
                          <p className="qa-fix"><span>제안</span><span lang={lang}>{o.fix}</span>
                            <button className="chip" onClick={() => setText(e, o.fix!)}>이 문장으로 고치기</button></p>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}
              {m?.s === 'flag' && (
                <input className="review-note" value={m.note ?? ''} placeholder="무엇이 문제인가요?"
                  onChange={(ev) => setMark(e, { ...m, note: ev.target.value })} />
              )}
              <div className="review-actions">
                <button className={`chip${m?.s === 'ok' ? ' on' : ''}`} disabled={busy || (invalid && m?.s!=='ok')} aria-pressed={m?.s === 'ok'} onClick={() => setMark(e, m?.s === 'ok' ? null : { s: 'ok', by: by(), at: now() })}>✓ 확인</button>
                <button className={`chip${m?.s === 'flag' ? ' on' : ''}`} aria-pressed={m?.s === 'flag'} onClick={() => setMark(e, m?.s === 'flag' ? null : { s: 'flag', by: by(), at: now() })}>⚑ 다시 보기</button>
                {orig != null && cur !== orig && <button className="ghost" onClick={() => revert(e)}>원래 글로</button>}
                {m?.s === 'fixed' && !invalid && <span className="badge-ok">고침</span>}
                {m?.by && <small className="review-by">{m.by}</small>}
              </div>
            </li>
          );
        })}
        {!shown.length && <li className="admin-note">해당하는 글이 없어요</li>}
      </ol>

      {pending > 0 && (
        <button className="btn2 small review-pending" aria-haspopup="dialog" onClick={() => saveDialog.current?.showModal()}>
          {busy ? '저장 중…' : `미저장 ${pending}건 · 저장하기`}
        </button>
      )}
      <dialog ref={saveDialog} className="admin-card review-save" aria-labelledby="review-save-title"
        onClose={() => setNotice('')} onCancel={ev => { if (busy) ev.preventDefault(); }}
        onClick={ev => { if (!busy && ev.target === ev.currentTarget) ev.currentTarget.close(); }}>
        <div className="stack">
          <div className="review-heading">
            <h2 id="review-save-title">저장·파일 관리</h2>
            <button className="ghost" disabled={busy} onClick={() => saveDialog.current?.close()}>닫기</button>
          </div>
          <p className="k"><b>{langName.ko} · 저장하지 않은 변경 {pending}개</b></p>
          {canServer ? (
            <button className="play" disabled={busy || !pending} onClick={saveServer}>{busy ? '저장 중…' : `서버에 저장 (${langName.ko})`}</button>
          ) : acc.enabled && !acc.email ? (
            <div className="stack"><p className="k">검수자 계정으로 로그인하면 서버에 바로 저장돼요.</p><AccountPanel compact /></div>
          ) : acc.enabled && acc.email ? (
            <p className="admin-note">{acc.email} 계정은 {langName.ko} 검수 권한이 없어요. 아래 파일로 보내 주세요.</p>
          ) : null}
          <button className="btn2" disabled={busy || !pending} onClick={exportFile}>검수 파일 내려받기</button>
          {acc.isAdmin || !acc.enabled ? (
            <>
              <label className="btn2 file-btn">검수 파일 불러오기
                <input type="file" disabled={busy} accept=".json" onChange={(ev) => { const f = ev.target.files?.[0]; if (f) void importFile(f); ev.target.value = ''; }} />
              </label>
              {!canServer && <button className="btn2" disabled={!pending} onClick={toAdminDraft}>관리 화면 작업 내용에 넣기 (파일 게시용)</button>}
            </>
          ) : null}
          {notice && <p className="admin-note" role="status">{notice}</p>}
        </div>
      </dialog>
    </div>
  );
}
