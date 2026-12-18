import { Characters, Repair, mask, composite, type Box, type Character } from './StudioArt';
import { useEffect, useRef, useState } from 'react';
import { LANG_IDS, type PackStory } from '../content/pack';
import type { LangId } from '../content/types';
import { useAccount } from '../lib/account';
import { backend } from '../lib/backend';
import { scenePicture } from '../lib/imageTools';
import { AccountPanel } from './AccountPanel';

type Draft={title:string;sub:string;cast:string;pages:{ko:string;scene:string}[]};
type Row=Record<LangId,string>;
type Translation={title:Row;pages:Row[]};
type Budget={studioVersion?:number;limit:number;spent:number;held:number;month:string};
const qualityNames={low:'낮음',medium:'보통',high:'높음'};
type Quality=keyof typeof qualityNames;
type Work={characters?:Character[];checks?:Record<number,string|undefined>;topic:string;age:string;count:number;quality:Quality;draft?:Draft;images:string[];translation?:Translation;cost:number;approved:boolean};
const start:Work={topic:'',age:'4~6세',count:6,quality:'medium',images:[],cost:0,approved:false};
const won=(n:number)=>Math.ceil(n).toLocaleString('ko-KR')+'원';
const load=(key:string):Work=>{
  try {return JSON.parse(sessionStorage.getItem(key)??'null')??start;} catch {return start;}
};
async function call<T>(action:string,data:Record<string,unknown>={}){
  const be=await backend();
  if (!be) throw new Error('서버에 연결할 수 없어요.');
  return be.studio<T>({action,...data,requestId:crypto.randomUUID()});
}
function explain(e:unknown){
  return e instanceof Error && /[가-힣]/.test(e.message)?e.message:'생성 서버에 연결하지 못했어요. 인터넷 연결과 서버 배포 상태를 확인해 주세요.';
}

export function AiBook({busy,setBusy,onFinish}:{busy:string;setBusy:(s:string)=>void;onFinish:(book:Omit<PackStory,'id'>)=>void}){
  const acc=useAccount();
  const key='emb-studio-1-'+acc.userId;
  const [w,set]=useState<Work>(()=>acc.isAdmin?load(key):start);
  const [budget,setBudget]=useState<Budget>();
  const [limit,setLimit]=useState('');
  const [error,setError]=useState('');
  const [warning,warn]=useState(false);
  const [stopping,stop]=useState(false);
  const halt=useRef(false);
  const active=useRef(false);
  const {topic,age,count,quality,draft,images,translation,cost,approved}=w;
  const patch=(value:Partial<Work>)=>set(old=>({...old,...value}));
  const price={low:34,medium:55,high:66}[quality];
  const [previous,setPrevious]=useState<{i:number;src:string;issue?:string}>();
  const missing=draft?.pages.map((_,i)=>i).filter(i=>!images[i])??[];
  const modern=(budget?.studioVersion??0)>=2;
  const characters=w.characters??[];
  const ready=!characters.length||modern&&characters.every(c=>c.ok&&c.src);
  const sheets=ready?characters:[];
  const pagePrice=(i:number)=>price+(i?12:0)+(sheets.length?12*sheets.length+10:0);
  const n=draft?characters.length:modern?2:0;
  const estimate=draft?cost+missing.length*(price+(n?12*n+10:0))+missing.filter(i=>i>0).length*12+
    characters.filter(c=>!c.src).length*(price+(images[0]?12:0))+(translation?0:25):
    45+count*price+(count-1)*12+(n?count*(12*n+10)+n*price:0);
  const available=budget?Math.max(0,budget.limit-budget.spent-budget.held):0;
  const can=!!budget && available>0 && !busy;
  const complete=draft&&draft.title.trim()&&draft.sub.trim()&&draft.cast.trim()&&draft.pages.every(p=>p.ko.trim()&&p.scene.trim());
  const refresh=async()=>{
    try {
      const b=await call<Budget>('status'); setBudget(b); setLimit(String(b.limit));
    } catch(e){setBudget(undefined);setError(explain(e));}
  };
  useEffect(()=>{
    active.current=true;
    if(acc.isAdmin){set(load(key));void refresh();}
    return ()=>{active.current=false;halt.current=true;};
  },[key,acc.isAdmin]);
  useEffect(()=>{
    if(!acc.isAdmin) return;
    try {
      if(w===start) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key,JSON.stringify(w));
      warn(false);
    } catch {warn(true);}
  },[w,key,acc.isAdmin]);
  useEffect(()=>{
    if(!warning)return;
    const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true;};
    window.addEventListener('beforeunload',guard);
    return ()=>window.removeEventListener('beforeunload',guard);
  },[warning]);
  async function run(label:string,task:()=>Promise<void>){
    if(busy) return;
    halt.current=false;stop(false);setError('');setBusy(label);
    try {await task();}
    catch(e){await refresh();setError(explain(e));}
    finally {setBusy('');stop(false);}
  }
  async function paid<T>(action:string,data:Record<string,unknown>){
    const b=await call<Budget & {result:T;cost:number}>(action,data);
    setBudget(b);set(old=>({...old,cost:old.cost+b.cost}));
    return b.result;
  }
  function write(){
    if(!confirm('주제와 연령, 쪽 수를 오픈에이아이에 보내 원고를 만들까요? 약 20원이며 한도에서 60원을 먼저 예약해요.'+(draft?' 지금 원고와 그림, 번역을 교체해요.':''))) return;
    void run('한글 원고를 쓰고 있어요…',async()=>{
      const {characters,...result}=await paid<Draft & {characters?:Character[]}>('write',{topic,age,count,design:modern});
      setPrevious(undefined);
      patch({characters,checks:{},draft:result,images:[],approved:false,translation:undefined});
    });
  }
  const updateCast=(characters:Character[])=>patch({characters,checks:{}});
  function extract(){
    if(!draft||!confirm('인물 설명과 각 쪽의 원고를 전송해 주요 인물을 찾을까요? 약 10원이 들어요. 기존 삽화는 유지해요.'))return;
    void run('인물을 찾고 있어요…',async()=>{
      const {characters}=await paid<{characters:Character[]}>('extract',{cast:draft.cast,pages:draft.pages});
      updateCast(characters);
    });
  }
  function sheet(i:number){
    const {name,look}=characters[i];
    if(!confirm(name+'의 이름과 외모'+(images[0]?', 첫 삽화':'')+'를 전송해 설정화를 만들까요? 약 '+won(price+(images[0]?12:0))+'이 들어요.'))return;
    void run(name+'의 설정화를 만들고 있어요…',async()=>{
      const {src}=await paid<{src:string}>('sheet',{quality,name,look,reference:images[0]});
      const url=await scenePicture(await (await fetch(src)).blob(),'#ffffff','contain');
      updateCast(characters.map((c,j)=>i===j?{name,look,src:url}:c));
    });
  }
  function replace(i:number,url:string,issue?:string){
    if(images[i])setPrevious({i,src:images[i],issue:w.checks?.[i]});
    set(old=>{
      const next=[...old.images];next[i]=url;
      return {...old,images:next,checks:{...old.checks,[i]:issue}};
    });
  }
  async function audit(i:number,original:string){
    if(!draft||halt.current||!active.current)return;
    setBusy((i+1)+'쪽 캐릭터를 비교하고 있어요…');
    const {issue}=await paid<{issue:string}>('audit',{original,page:draft.pages[i],sheets,reference:sheets.length?undefined:images[0]}).catch(e=>{throw new Error((i+1)+'쪽 그림은 유지했어요. 캐릭터 검사만 다시 시도할 수 있어요. '+explain(e));});
    set(old=>({...old,checks:{...old.checks,[i]:issue}}));
  }
  function repair(i:number,box:Box,note:string){
    if(!draft)return;
    if(!confirm((i+1)+'쪽 원본, 선택 영역, 수정 요청, 장면과 참고 그림을 전송해 수정할까요? '+(sheets.length?'검사 포함 ':'')+'약 '+won(pagePrice(i)+12)+'이 들어요. 다른 쪽은 유지해요.'))return;
    void run('선택한 부분을 고치고 있어요…',async()=>{
      const {src}=await paid<{src:string}>('repair',{quality,cast:draft.cast,page:draft.pages[i],sheets,original:images[i],mask:mask(box),note,reference:i?images[0]:undefined});
      const url=await composite(images[i],src,box);
      replace(i,url);
      if(sheets.length)await audit(i,url);
    });
  }
  async function draw(i:number){
    if(!draft)return;
    setBusy((i+1)+'쪽 그림을 만들고 있어요…');
    const {src}=await paid<{src:string}>('draw',{quality,cast:draft.cast,page:draft.pages[i],reference:i?images[0]:undefined,sheets});
    const url=await scenePicture(await (await fetch(src)).blob(),'#FFF7E6','contain');
    replace(i,url);
    if(sheets.length)await audit(i,url);
  }
  function single(i:number){
    if(!confirm((images[i]?'이 쪽만 교체해요. ':'')+(i+1)+'쪽을 그릴까요? 인물과 장면 설명, 본문과 참고 그림을 전송해요. '+(sheets.length?'설정화 비교 검사 포함 ':'')+'약 '+won(pagePrice(i))+'이 들어요.'))return;
    void run('그림 준비 중…',()=>draw(i));
  }
  function rest(){
    if(!draft||!images[0])return;
    const sum=missing.length*pagePrice(1)+(translation?0:25);
    if(!confirm('첫 그림을 기준으로 남은 삽화 '+missing.length+'장'+(translation?'':'과 6개 언어 번역')+'을 만들까요? 약 '+won(sum)+'이 들며 첫 그림과 원고를 전송해요.'+(sheets.length?' 설정화 전송과 새 삽화별 캐릭터 검사 비용을 포함해요.':'')))return;
    patch({approved:true});
    void run('준비 중…',async()=>{
      for(const i of missing){
        if(halt.current||!active.current)return;
        await draw(i);
      }
      if(halt.current||!active.current||translation)return;
      setBusy('제목과 본문을 6개 언어로 번역하고 있어요…');
      const result=await paid<Translation>('translate',{title:draft.title,pages:draft.pages.map(p=>p.ko)});
      if(!result.title||result.pages.length!==count||[result.title,...result.pages].some(row=>LANG_IDS.some(l=>!row[l]?.trim()))) throw new Error('번역에 빈 곳이 있어요. 번역을 다시 시도해 주세요.');
      patch({translation:result});
    });
  }
  function finish(){
    if(!draft||!translation||missing.length)return;
    onFinish({kind:'story',title:{ko:draft.title,...translation.title},sub:draft.sub,phrases:[],
      pages:draft.pages.map(({ko},i)=>({ko,img:images[i],w:[],...translation.pages[i]}))});
    try {sessionStorage.removeItem(key);} catch { /* storage unavailable */ }
  }
  const edit=(fields:Partial<Draft>)=>draft&&patch({draft:{...draft,...fields}});
  const step=!draft?1:!images[0]?2:!approved?3:!translation?4:5;
  const blocked=!!busy||!!images[0];
  return <div className="stack ai-book">
    <div className="admin-card stack">
      <div className="import-head"><h2>한 권 예상 비용</h2><strong className="intake-badge">약 {won(estimate)}</strong></div>
      <small>삽화 {count}장 · 제목과 본문 6개 언어 번역 포함 · 다시 그리기 별도</small>
      {modern?<small>{n?'캐릭터 '+n+'명'+(!draft?' 가정':'')+' · 새 설정화와 삽화별 검사 포함. 검사 결과는 직접 확인하세요. 자동으로 다시 그리지 않아요.':'기존 작업은 캐릭터를 추가하면 자동 검사를 사용할 수 있어요.'}</small>:
        budget&&<small>생성 서버 업데이트 후 설정화와 부분 수정을 사용할 수 있어요.</small>}
      {budget && <>
        <div className="import-head"><b>이 작업 {won(cost)}</b><span>이번 달 {won(budget.spent)} / {won(budget.limit)}</span></div>
        <progress value={Math.min(budget.spent+budget.held,budget.limit)} max={budget.limit||1}/>
        <details open={budget.limit===0}><summary>월 한도 설정 · 예약 중 {won(budget.held)}</summary>
          <div className="stack">
            <label className="field">모든 관리자 공통 한도(원)<input type="number" min="0" max="1000000" value={limit} onChange={e=>setLimit(e.target.value)}/></label>
            <button className="btn2 small" disabled={!!busy||!limit||Number(limit)===budget.limit} onClick={()=>{
              if(!confirm('매월 적용할 생성 한도를 '+won(Number(limit))+'으로 변경할까요?'))return;
              void run('한도 저장 중…',async()=>setBudget(await call<Budget>('limit',{limit:Number(limit)})));
            }}>월 한도 저장</button>
            <small>0원이면 생성이 중지돼요. 한국 시간 매월 1일에 사용액을 새로 계산해요. 요청마다 원고 60원, 그림 {won({low:90,medium:120,high:140}[quality])}, 번역 110원을 먼저 예약해요. 설정화 참조 한 장당 30원, 부분 수정 원본 30원, 검사나 인물 추출은 건당 35원을 추가 예약해요.</small>
          </div>
        </details>
      </>}
      <small>1달러 1,500원 기준 추정액이에요. 실제 청구액은 환율과 사용량에 따라 달라지며 세금과 서버 요금은 별도예요.</small>
      {!acc.isAdmin && <><b>실제 생성은 관리자 로그인 후 이용할 수 있어요.</b><AccountPanel compact/></>}
      {acc.isAdmin && !budget && <>
        <button className="btn2 small" disabled={!!busy} onClick={()=>{setError('');void refresh();}}>생성 서버 연결 확인</button>
        <a href="https://github.com/gogeangs/eommamal/blob/main/docs/STORY_STUDIO.md" target="_blank" rel="noopener noreferrer">처음 연결하는 방법</a>
      </>}
      {budget && available===0 && <small>생성 한도가 남아 있지 않아요. 월 한도 설정을 확인해 주세요.</small>}
    </div>
    <div className="import-head"><strong>{step} / 5 · {['주제 선택','원고 확인','첫 그림 확인','삽화와 번역','완성본 확인'][step-1]}</strong>
      {draft && <button className="ghost" disabled={!!busy} onClick={()=>{if(confirm('이 작업의 원고, 그림, 번역을 지우고 새로 시작할까요?')){setPrevious(undefined);set(start);setError('');}}}>새로 시작</button>}</div>
    {!draft && <section className="admin-card stack">
      <label className="field"><b>어떤 이야기를 만들까요?</b>
        <textarea value={topic} disabled={!!busy} maxLength={400} placeholder="예: 처음 만난 친구와 우산을 나눠 쓰는 토끼" onChange={e=>patch({topic:e.target.value})}/>
      </label>
      <small>실명이나 연락처 등 개인정보는 넣지 마세요. 생성에 필요한 내용만 오픈에이아이로 보내요.</small>
      <b>읽는 나이</b><div className="chips">{['4~6세','7~8세'].map(a=><button key={a} className="chip" disabled={!!busy} aria-pressed={age===a} onClick={()=>patch({age:a})}>{a}</button>)}</div>
      <b>동화 길이</b><div className="chips">{[4,6,8,10].map(n=><button key={n} className="chip" disabled={!!busy} aria-pressed={count===n} onClick={()=>patch({count:n})}>{n}쪽</button>)}</div>
      <b>그림 품질</b><div className="chips">{(Object.keys(qualityNames) as Quality[]).map(q=><button key={q} className="chip" disabled={!!busy} aria-pressed={quality===q} onClick={()=>patch({quality:q})}>{qualityNames[q]}</button>)}</div>
    </section>}
    {draft && <>
      <section className="admin-card stack">
        {(['title','sub','cast'] as const).map((k,i)=><label className="field" key={k}><b>{['제목','한 줄 소개','주인공 모습과 옷차림'][i]}</b>
          <input readOnly={blocked} value={draft[k]} maxLength={[100,200,400][i]} onChange={e=>edit({[k]:e.target.value})}/></label>)}
        {!images[0]?<button className="btn2 small" disabled={!can} onClick={write}>원고 다시 만들기</button>:
          <button className="btn2 small" disabled={!!busy} onClick={()=>{if(confirm('원고를 다시 편집하면 기존 삽화와 번역이 지워져요. 계속할까요?')){setPrevious(undefined);patch({images:[],checks:{},translation:undefined,approved:false});}}}>원고 다시 편집</button>}
      </section>
      {images[0]&&characters.length>0&&!ready&&<button className="ghost" disabled={!!busy} onClick={()=>{
        if(confirm('추가 중인 설정화를 지우고 기존 그림으로 계속할까요?'))updateCast([]);
      }}>설정화 추가 취소</button>}
      {characters.length>0?<Characters owner={key} list={characters} update={updateCast} create={sheet} can={can&&modern} busy={!!busy}
        locked={!!images[0]&&ready} price={won(price+(images[0]?12:0))}/>:
        modern&&<button className="btn2 small" disabled={!can||!complete} onClick={extract}>기존 원고에서 캐릭터 찾기 · 약 10원</button>}
      {draft.pages.map((p,i)=><section className="admin-card stack" key={i}>
        <div className="import-head"><h2>{i+1}쪽{i===0?' · 표지 겸용':''}</h2>
          {images[i] && <button className="btn2 small" disabled={!can||!ready} onClick={()=>single(i)}>다시 그리기</button>}</div>
        {images[i] && <img src={images[i]} alt={(i+1)+'쪽 삽화'}/>}
        {images[i]&&<>
          {w.checks?.[i]!=null?<p className={w.checks[i]?'admin-note warn':''}>{w.checks[i]?'확인 필요 · '+w.checks[i]:'캐릭터 검사 · 특이점 없음'}</p>:
            modern&&<small>캐릭터 미검사</small>}
          <div className="chips">
            {modern&&ready&&(sheets.length>0||i>0)&&<button className="ghost" disabled={!can} onClick={()=>{
              if(confirm('본문과 그림을 전송해 '+(sheets.length?'설정화':'첫 삽화')+'와 비교할까요? 약 10원이 들어요.'))void run('검사 중…',()=>audit(i,images[i]));
            }}>캐릭터 검사</button>}
            <label className="btn2 small">파일로 교체 · 무료<input hidden type="file" accept="image/png,image/jpeg,image/webp" disabled={!!busy} onChange={e=>{
              const file=e.target.files?.[0];e.target.value='';
              if(file&&confirm((i+1)+'쪽만 선택한 파일로 교체할까요?'))void run('그림 준비 중…',async()=>replace(i,await scenePicture(file,'#FFF7E6','contain')));
            }}/></label>
          </div>
          {previous?.i===i&&<details><summary>직전 그림 비교 · 되돌리기</summary>
            <img src={previous.src} alt="직전 그림"/>
            <button disabled={!!busy} className="btn2 small" onClick={()=>replace(i,previous.src,previous.issue)}>직전 그림으로 되돌리기</button>
          </details>}
          {modern&&<Repair src={images[i]} busy={!!busy} can={can&&ready} fix={(box,note)=>repair(i,box,note)}/>}
        </>}
        {images[0]?<p>{p.ko}</p>:(['ko','scene'] as const).map(k=><label key={k} className="field">{k==='ko'?'본문':'그림 설명'}
          <textarea value={p[k]} maxLength={k==='ko'?280:400} readOnly={blocked} onChange={e=>edit({pages:draft.pages.map((page,j)=>i===j?{...page,[k]:e.target.value}:page)})}/></label>)}
      </section>)}
    </>}
    {warning && <p className="admin-note warn">저장 공간이 부족해요. 초안을 만들기 전까지 이 화면을 유지해 주세요.</p>}
    <div className="import-actions">
      {error&&<div role="alert" className="form-error">{error}</div>}
      {busy?<><b role="status">{busy}</b>{approved&&!translation&&<button className="ghost" disabled={stopping} onClick={()=>{halt.current=true;stop(true);}}>{stopping?'중단 예정':'이번 요청 후 멈추기'}</button>}</>:
        !draft?<button className="play" disabled={!can||!topic.trim()} onClick={write}>한글 원고 만들기</button>:
        !ready&&!translation?<b>모든 캐릭터의 설정화를 승인해 주세요.</b>:
        !images[0]?<button className="play" disabled={!can||!complete} onClick={()=>single(0)}>원고 승인 후 첫 그림 만들기</button>:
        !translation?<button className="play" disabled={!can} onClick={rest}>{approved?'남은 작업 이어서 만들기':'첫 그림 승인 후 삽화·번역 만들기'}</button>:
        <><span>{Object.values(w.checks??{}).filter(Boolean).length?('그림 확인 필요 '+Object.values(w.checks??{}).filter(Boolean).length+'쪽 · '):''}게시 전 원고와 번역을 검수하세요.</span><button className="play" onClick={finish}>초안 저장하고 번역 검수</button></>}
    </div>
  </div>;
}
