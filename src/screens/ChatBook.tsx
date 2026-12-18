import { useEffect, useState } from 'react';
import { bookRequest } from '../lib/chatBook';

export function ChatBook({busy,load,onDirty}:{onDirty:(dirty:boolean)=>void;busy:string; load:(files:File[],raw:string)=>void}) {
  const [topic,setTopic]=useState('');
  const [extra,setExtra]=useState('');
  const [age,setAge]=useState('4~6세');
  const [count,setCount]=useState(6);
  const [copied,setCopied]=useState('');
  const [raw,setRaw]=useState('');
  const [files,setFiles]=useState<File[]>([]);
  useEffect(()=>onDirty(!!(topic || extra || raw || files.length || count!==6 || age!=='4~6세')),[topic,extra,raw,files,count,age,onDirty]);
  const prompt=bookRequest(topic,age,count,extra);
  const copy=async()=>{
    try { await navigator.clipboard.writeText(prompt); setCopied(prompt); }
    catch { setCopied('manual'); }
  };
  return <>
    <section className="admin-card stack chat-book">
      <h2>1. 동화 요청문 만들기</h2>
      <label className="field"><b>어떤 이야기를 만들까요?</b>
        <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="예: 처음 만난 친구와 우산을 나눠 쓰는 토끼" maxLength={300}/>
      </label>
      <div className="import-head">
        <div className="stack"><b>읽는 나이</b><div className="chips">{['4~6세','7~8세'].map(a=>
          <button key={a} className="chip" aria-pressed={age===a} onClick={()=>setAge(a)}>{a}</button>)}</div></div>
        <div className="stack"><b>동화 길이</b><div className="chips">{[4,6,8,10].map(n=>
          <button key={n} className="chip" aria-pressed={count===n} onClick={()=>setCount(n)}>{n}쪽</button>)}</div></div>
      </div>
      <label className="field">주인공이나 꼭 넣을 낱말 · 선택
        <input value={extra} onChange={e=>setExtra(e.target.value)} placeholder="예: 노란 장화, 빗방울, 함께" maxLength={400}/>
      </label>
      <div className="import-head">
        <button className="play" disabled={!topic.trim()} onClick={copy}>{copied===prompt?'요청문 복사 완료':'요청문 복사'}</button>
        <a className="btn2 small" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">챗지피티 열기 ↗</a>
      </div>
      <p className="k">새 대화에 요청문을 붙여 넣으세요. 원고를 확인한 뒤 “이대로 그림을 그리고 압축해 줘”라고 보내세요. 한 장만 바꾸려면 같은 대화에서 해당 쪽을 다시 그려 달라고 하세요.</p>
      {topic.trim() && <details open={copied==='manual'}><summary>{copied==='manual'?'자동 복사가 안 돼요. 아래 글을 직접 복사하세요.':'요청문 미리 보기'}</summary>
        <label className="field"><textarea aria-label="동화 요청문" readOnly value={prompt} onFocus={e=>e.target.select()}/></label>
      </details>}
    </section>
    <section className="admin-card stack chat-book">
      <h2>2. 원고와 삽화 가져오기</h2>
      <p className="k">이미 만든 동화가 있다면 여기서 시작하세요. 압축 파일 한 개 또는 원고와 그림 여러 장을 함께 선택하세요.</p>
      <label className="import-drop">
        <b>{files.length?files.length+'개 선택됨 · 다시 고르기':'동화 파일 선택'}</b>
        <span>압축 파일(.zip) 또는 원고(.txt)와 그림(.png, .jpg, .webp)</span>
        <input className="sr-only" type="file" aria-label="동화 파일 선택" accept=".zip,.txt,.png,.jpg,.jpeg,.webp" multiple disabled={!!busy}
          onChange={e=>{if(e.target.files?.length)setFiles(Array.from(e.target.files));e.target.value='';}}/>
      </label>
      {!!files.length && <div className="import-head"><small>{files[0].name}{files.length>1?' 외 '+(files.length-1)+'개':''}</small>
        <button className="ghost" disabled={!!busy} onClick={()=>setFiles([])}>선택 해제</button></div>}
      <details><summary>원고 파일이 없다면 본문 붙여 넣기{raw.trim()?' · 입력됨':''}</summary>
        <p className="k">제목과 소개 다음에 한 줄에 한 쪽씩 적어 주세요. 그림 이름은 01.png, 02.png처럼 쪽 번호로 맞춰 주세요.</p>
        <label className="field"><textarea disabled={!!busy} aria-label="챗지피티 원고" value={raw} onChange={e=>setRaw(e.target.value)}
          placeholder={'제목: 함께 쓰는 우산\n소개: 비 오는 날 만난 두 친구\n토끼가 우산을 폈어요.\n작은 새가 종종 다가왔어요.'}/></label>
      </details>
      <button className="play" disabled={!!busy||(!files.length&&!raw.trim())} onClick={()=>load(files,raw)}>{busy||'가져와서 배치 확인'}</button>
    </section>
  </>;
}
