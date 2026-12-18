import { ChatBook } from './ChatBook';
import { loadBook } from '../lib/chatBook';
import { useEffect, useMemo, useState } from 'react';
import type { PackStory } from '../content/pack';
import { scenePicture } from '../lib/imageTools';
import { guessLayout, manuscript, pairPages, sortPictures, storyCode, type Layout } from '../lib/storyImport';

type Picture = {name:string; src:string};
const modes: [Layout,string][] = [['lines','한 줄씩'],['paragraphs','빈 줄마다'],['divider','구분선마다']];
const trimSlots = (list: (Picture|null)[], minimum:number) => {
  while (list.length>minimum && !list[list.length-1]) list.pop();
  return list;
};

export function StoryImport({ existing, onCreate, onExit }: {
  existing: string[]; onCreate: (story:PackStory)=>void; onExit:()=>void;
}) {
  const [chatDirty,setChatDirty] = useState(false);
  const [chat,setChat] = useState(false);
  const [auto] = useState(()=>storyCode(existing));
  const [id,setId] = useState('');
  const [title,setTitle] = useState('');
  const [sub,setSub] = useState('');
  const [text,setText] = useState('');
  const [mode,setMode] = useState<Layout>();
  const layout = mode ?? guessLayout(text);
  const [pictures,setPictures] = useState<(Picture|null)[]>([]);
  const [busy,setBusy] = useState('');
  const [error,setError] = useState('');
  const [drag,setDrag] = useState(false);
  const [fit,setFit] = useState<'cover'|'contain'>('contain');
  const [backdrop,setBackdrop] = useState('#FFF7E6');
  const [check,setCheck] = useState(false);
  const pages = useMemo(()=>manuscript(text,layout),[text,layout]);
  const pairs = pairPages(pages,pictures);
  const n = pictures.filter(Boolean).length;
  const dirty = !!(title || text || sub || n || busy || id);
  useEffect(()=>{
    if (!dirty && !chatDirty) return;
    const warn = (event:BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty,chatDirty]);
  const invalid = id && (!/^[a-z]{2,20}$/.test(id) ? '영어 소문자 2~20자로 적어 주세요.' :
    existing.includes(id) || ['all','constructor','prototype'].includes(id) ? '사용할 수 없는 주소예요. 다른 이름을 적어 주세요.' : '');
  const top = () => window.scrollTo(0,0);
  const exit = () => {
    if (check) { setCheck(false); top(); return; }
    if ((!dirty && !chatDirty) || confirm('입력한 원고와 그림을 저장하지 않고 목록으로 돌아갈까요?')) onExit();
  };

  async function importChat(files:File[],raw:string) {
    if (busy || (dirty && !confirm('현재 입력한 원고와 그림을 가져온 동화로 바꿀까요?'))) return;
    setBusy('원고 확인 중…'); setError('');
    try {
      const book=await loadBook(files,raw);
      const next:(Picture|null)[]=[];
      const failed:string[]=[];
      for (const file of book.slots) {
        if (!file) { next.push(null); continue; }
        setBusy('그림 준비 중 · '+(next.length+1)+' / '+book.pages.length);
        try { next.push({name:file.name,src:await scenePicture(file,'#FFF7E6','contain')}); }
        catch { next.push(null); failed.push(file.name); }
      }
      setTitle(book.title); setSub(book.sub); setText(book.pages.join('\n')); setMode('lines');
      setPictures(next); setId(''); setChatDirty(false); setChat(false); setCheck(true); top();
      if (failed.length) setError('열리지 않은 그림을 다시 선택해 주세요. '+failed.join(', '));
      else if (book.sorted) setError('쪽 번호가 없어 파일명 순서로 배치했어요. 그림 순서를 확인해 주세요.');
    } catch (e) { setError(e instanceof Error ? e.message : '동화 파일을 읽지 못했어요.'); }
    finally { setBusy(''); }
  }

  async function openText(file:File) {
    if (text && !confirm('지금 입력한 원고를 파일 내용으로 바꿀까요?')) return;
    setBusy('원고를 읽고 있어요.'); setError('');
    try {
      const bytes = await file.arrayBuffer();
      let value:string;
      try { value = new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
      catch { value = new TextDecoder('euc-kr',{fatal:true}).decode(bytes); }
      if (!value.trim() || value.includes('\0')) throw new Error();
      setText(value); setMode(undefined);
      setTitle(prev=>prev.trim()?prev:file.name.replace(/\.txt$/i,''));
    } catch { setError('원고를 읽지 못했어요. 한글 텍스트 파일을 선택하거나 본문을 붙여 넣어 주세요.'); }
    finally { setBusy(''); }
  }

  async function addImages(files:File[], slot?:number) {
    if (busy || !files.length) return;
    setError('');
    const result:(Picture|null)[]=[];
    const failed:string[]=[];
    for (const file of sortPictures(files)) {
      setBusy('그림 준비 중 · '+(result.length+1)+' / '+files.length);
      try { result.push({name:file.name,src:await scenePicture(file,backdrop,fit)}); }
      catch { failed.push(file.name); result.push(null); }
    }
    setPictures(old=>{
      if (slot==null) return trimSlots([...trimSlots([...old],0),...result],0);
      if (!result[0]) return old;
      const next=[...old]; next[slot]=result[0]; return next;
    });
    setBusy('');
    if (failed.length) setError('열리지 않은 그림이 있어요. 해당 쪽을 확인해 주세요. '+failed.join(', '));
  }

  function move(from:number,to:number) {
    const next=pairs.map((_,i)=>pictures[i]??null);
    [next[from],next[to]]=[next[to],next[from]];
    setPictures(trimSlots(next,pages.length));
  }
  const create = () => {
    if (busy || invalid || !title.trim()) return;
    onCreate({id:id||auto,kind:'story',title:{ko:title.trim()},sub:sub.trim(),pages:pairs,phrases:[]});
  };
  return <div className="admin intake" lang="ko">
    <div className="top">
      <button className="ghost back" disabled={!!busy} onClick={exit}>‹ {check?'원고와 그림':'목록'}</button>
      <span className="k">{check?'2 / 2 · 쪽 확인':'1 / 2 · 원고와 그림'}</span>
    </div>
    <header><h1>{check?title.trim():'새 동화 등록'}</h1>
      <p className="lead">{check?'글은 그대로 두고 그림 순서만 조정할 수 있어요.':chat?'챗지피티에서 한글 원고와 삽화를 만든 뒤 이곳으로 가져오세요.':'제목만 입력해 시작하거나 원고와 그림을 한 번에 넣어 보세요.'}</p>
    </header>
    {!check && <div className="chips" role="group" aria-label="동화 등록 방식">
      <button className="chip" aria-pressed={!chat} disabled={!!busy} onClick={()=>{setChat(false);setError('');}}>직접 등록</button>
      <button className="chip" aria-pressed={chat} disabled={!!busy} onClick={()=>{setChat(true);setError('');}}>챗지피티로 만들기</button>
    </div>}
    {!chat && error && <p role="alert" className="admin-note warn">{error}</p>}
    {!check && (chat || chatDirty) && <div hidden={!chat} className="chat-container">
      <ChatBook busy={busy} load={importChat} onDirty={setChatDirty}/>
    </div>}
    {chat ? null : !check ? <>
      <section className="admin-card stack">
        <label className="field"><b>동화 제목</b><input id="ns-ko" placeholder="예: 달님을 만난 토끼" value={title} onChange={e=>setTitle(e.target.value)} /></label>
        <label className="field"><span className="label">한 줄 소개 · 선택</span><input value={sub} onChange={e=>setSub(e.target.value)} placeholder="책장에 보일 짧은 소개를 적어 주세요." /></label>
        <details><summary>상세 설정 · 주소 자동 생성</summary>
          <label className="field"><span className="label">주소용 이름 · 비우면 자동으로 정해져요</span>
            <input id="ns-id" value={id} placeholder={auto} onChange={e=>setId(e.target.value.trim().toLowerCase())} /></label>
          {invalid && <p role="alert" className="form-error">{invalid}</p>}
        </details>
      </section>
      <section className="admin-card stack">
        <div className="import-head"><h2>한글 원고</h2>
          <label className="btn2 small file-btn">원고 불러오기<input type="file" accept=".txt,text/plain" disabled={!!busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void openText(f);}} /></label>
        </div>
        <label className="field"><span className="k">제목을 제외한 본문을 붙여 넣거나 텍스트 파일을 불러오세요.</span>
          <textarea aria-label="한글 원고" value={text} disabled={!!busy} onChange={e=>setText(e.target.value)} placeholder={'달님이 창문을 두드렸어요.\n\n토끼는 살며시 눈을 떴어요.'} /></label>
        <div className="import-head"><b>쪽 나누기</b><span className="intake-badge">{pages.length}쪽</span></div>
        <div className="chips">{modes.map(([value,name])=><button key={value} className="chip" aria-pressed={layout===value} onClick={()=>setMode(value)}>{name}</button>)}</div>
        <p className="k">{layout==='divider'?'쪽 사이에 --- 만 적은 줄을 넣어 주세요.':layout==='paragraphs'?'빈 줄을 넣으면 다음 쪽이 시작돼요. 문단 안의 줄바꿈은 유지돼요.':'한 줄을 한 쪽으로 만들고 빈 줄은 건너뛰어요.'}</p>
      </section>
      <section className="admin-card stack">
        <div className="import-head"><h2>그림</h2><span className="intake-badge">{n}장</span></div>
        <label className={'import-drop'+(drag?' over':'')} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)}
          onDrop={e=>{e.preventDefault();setDrag(false);void addImages(Array.from(e.dataTransfer.files));}}>
          <b>＋ 그림 여러 장 선택</b><span>여기에 끌어 놓아도 돼요. 파일명 숫자 순으로 추가해요.</span>
          <input type="file" multiple accept="image/*" disabled={!!busy} className="sr-only" aria-label="그림 여러 장 선택" onChange={e=>{const files=Array.from(e.target.files??[]);e.target.value='';void addImages(files);}} />
        </label>
        {n>0 && <div className="filmstrip">{pictures.map((pic,i)=>pic && <figure key={i}><img src={pic.src} alt={pic.name}/><figcaption>{i+1}쪽</figcaption></figure>)}</div>}
        <details><summary>그림 맞춤 · {fit==='contain'?'전체 보이기':'화면 채우기'}</summary>
          <p className="k">다음에 추가할 그림부터 적용해요. 화면 채우기는 가장자리가 잘릴 수 있어요.</p>
          <div className="chips"><button className="chip" aria-pressed={fit==='contain'} onClick={()=>setFit('contain')}>전체 보이기</button>
            <button className="chip" aria-pressed={fit==='cover'} onClick={()=>setFit('cover')}>화면 채우기</button>
            <label className="bg-pick">여백 색 <input type="color" value={backdrop} onChange={e=>setBackdrop(e.target.value)} /></label></div>
        </details>
        {n>0 && <button className="ghost danger" disabled={!!busy} onClick={()=>{if(confirm('선택한 그림을 모두 뺄까요? 원고는 남아요.'))setPictures([]);}}>그림 다시 고르기</button>}
      </section>
    </> : <>
      <div className="import-head"><h2>전체 {pairs.length}쪽</h2><span>원고 {pages.length}쪽 · 그림 {n}장</span></div>
      {pairs.some(pg=>!pg.img || !pg.ko) && <p className="admin-note warn">본문 없는 쪽 {pairs.filter(pg=>!pg.ko).length}개 · 그림 없는 쪽 {pairs.filter(pg=>!pg.img).length}개<br/>빈 곳은 초안을 만든 뒤에도 채울 수 있어요.</p>}
      {pairs.map((page,i)=><article key={i} className="admin-card paired">
        <label className="admin-pic">
          {page.img?<img src={page.img} alt={pictures[i]?.name}/>:<b>＋ 그림 넣기</b>}
          <input type="file" accept="image/*" aria-label={i+1+'쪽 그림 선택'} disabled={!!busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void addImages([f],i);}}/>
        </label>
        <div><b>{i+1}쪽</b><p>{page.ko||'본문 없음'}</p>
          {pictures[i] && <><small>{pictures[i]?.name}</small><div className="picture-tools">
            <button disabled={!!busy||!i} onClick={()=>move(i,i-1)}>그림 ↑</button>
            <button disabled={!!busy||i===pairs.length-1} onClick={()=>move(i,i+1)}>그림 ↓</button>
            <button disabled={!!busy} onClick={()=>setPictures(old=>trimSlots(old.map((x,j)=>i===j?null:x),pages.length))}>빼기</button>
          </div></>}
        </div>
      </article>)}
    </>}
    {chat && error && <p role="alert" className="admin-note warn">{error}</p>}
    {!chat && <div className="import-actions">
      <span role="status">{busy || (check?'초안은 이 기기에만 저장돼요.':!title.trim()?'제목을 입력해 주세요.':'원고 '+pages.length+'쪽 · 그림 '+n+'장')}</span>
      <button className="play" disabled={!!busy||!!invalid||!title.trim()} onClick={()=>{
        if (check || (!pages.length && !n)) create();
        else {setCheck(true);top();}
      }}>{check||(!pages.length&&!n)?'초안 만들기':pairs.length+'쪽 배치 확인'}</button>
    </div>}
  </div>;
}
