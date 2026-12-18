import { useEffect, useState, type PointerEvent } from 'react';

export type Character={name:string;look:string;src?:string;ok?:boolean};
type Saved=Character & {id:string};
export type Box={x:number;y:number;w:number;h:number};

async function library(owner:string,change?:Saved|string):Promise<Saved[]>{
  return new Promise((resolve,reject)=>{
    const db=indexedDB.open('emb-character-'+owner,1);
    db.onupgradeneeded=()=>db.result.createObjectStore('sheets',{keyPath:'id'});
    db.onerror=()=>reject(db.error);
    db.onsuccess=()=>{
      const tx=db.result.transaction('sheets',change?'readwrite':'readonly');
      const store=tx.objectStore('sheets');
      if(typeof change==='string')store.delete(change);
      else if(change)store.put(change);
      const rows=store.getAll();
      tx.oncomplete=()=>resolve(rows.result);
      tx.onabort=()=>reject(tx.error);
      db.result.close();
    };
  });
}

export function Characters({owner,list,update,create,can,busy,locked,price}:{
  owner:string;list:Character[];update:(rows:Character[])=>void;create:(i:number)=>void;
  can:boolean;busy:boolean;locked:boolean;price:string;
}){
  const [items,setItems]=useState<Saved[]>([]);
  const [notice,msg]=useState('');
  async function sync(change?:Saved|string){
    try{setItems(await library(owner,change));msg(change?typeof change==='string'?'보관함에서 삭제했어요.':'보관함에 저장했어요.':'');}
    catch{msg('보관함을 사용할 수 없어요. 이 브라우저의 저장 공간을 확인해 주세요.');}
  }
  useEffect(()=>{void sync();},[owner]);
  const put=(i:number,c:Character)=>update(list.map((old,j)=>j===i?c:old));
  return <section className="admin-card stack">
    <h2>캐릭터 설정화 · {list.filter(c=>c.ok).length} / {list.length} 승인</h2>
    <small>정면·반측면·옆모습의 눈, 코, 입과 귀를 비교해 주세요. 보관함은 이 기기의 현재 브라우저에서만 사용할 수 있어요.</small>
    {list.map((c,i)=><div className="stack design-row" key={i}>
      <label className="field">이름<input maxLength={40} readOnly={busy||locked||!!c.ok} value={c.name}
        onChange={e=>put(i,{name:e.target.value,look:c.look})}/></label>
      <label className="field">얼굴과 옷차림<textarea maxLength={240} readOnly={busy||locked||!!c.ok} value={c.look}
        onChange={e=>put(i,{name:c.name,look:e.target.value})}/></label>
      {c.src&&<img src={c.src} alt={c.name+' 설정화'}/>}
      <div className="chips">
        {c.ok?<><b>승인 완료</b>
          {!locked&&<button disabled={busy} className="ghost" onClick={()=>put(i,{...c,ok:false})}>승인 취소</button>}
          {!items.some(t=>t.src===c.src)&&<button disabled={busy} className="btn2 small" onClick={()=>void sync({...c,id:crypto.randomUUID()})}>보관함에 저장</button>}</>:
          <>
            {c.src&&<button className="btn2 small" disabled={busy} onClick={()=>put(i,{...c,ok:true})}>설정화 승인</button>}
            <button className="btn2 small" disabled={!can||!c.name.trim()||!c.look.trim()} onClick={()=>create(i)}>설정화 {c.src?'다시 ':''}만들기 · 약 {price}</button>
            {list.length>1&&<button disabled={busy} className="ghost" onClick={()=>update(list.filter((_,j)=>i!==j))}>인물 제외</button>}
          </>}
      </div>
      {!locked&&!c.ok&&items.length>0&&<details><summary>보관함에서 가져오기 · 무료</summary>
        {items.map(t=><div className="stack" key={t.id}>
          <img src={t.src} alt={t.name}/><small>{t.name} · {t.look}</small>
          <div className="chips"><button disabled={busy} className="btn2 small" onClick={()=>put(i,{name:c.name.trim()||t.name,look:t.look,src:t.src})}>이 모습 사용</button>
            <button disabled={busy} className="ghost" onClick={()=>{if(confirm('보관함에서만 삭제할까요?'))void sync(t.id);}}>삭제</button></div>
        </div>)}</details>}
    </div>)}
    {!locked&&list.length<3&&<button className="ghost" disabled={busy} onClick={()=>update([...list,{name:'',look:''}])}>＋ 인물 추가</button>}
    {notice&&<small role="status">{notice}</small>}
  </section>;
}

function canvas(){
  const el=document.createElement('canvas');
  el.width=1200;el.height=800;
  return el.getContext('2d')!;
}
export function mask(box:Box){
  const ctx=canvas();
  ctx.fillRect(0,0,1200,800);
  ctx.clearRect(box.x,box.y,box.w,box.h);
  return ctx.canvas.toDataURL('image/png');
}
export async function composite(base:string,edited:string,box:Box){
  const ctx=canvas();
  const img=new Image();
  img.src=base;await img.decode();
  ctx.drawImage(img,0,0,1200,800);
  ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();
  img.src=edited;await img.decode();
  ctx.drawImage(img,0,0,1200,800);
  return ctx.canvas.toDataURL('image/webp',0.94);
}

export function Repair({src,fix,busy,can}:{src:string;fix:(box:Box,note:string)=>void;busy:boolean;can:boolean}){
  const [box,select]=useState<Box>();
  const [note,input]=useState('');
  const [origin,begin]=useState<{x:number;y:number}>();
  function point(e:PointerEvent<HTMLDivElement>){
    const r=e.currentTarget.getBoundingClientRect();
    const unit=(n:number)=>Math.max(0,Math.min(1,n));
    return {x:Math.round(1200*unit((e.clientX-r.left)/r.width)),y:Math.round(800*unit((e.clientY-r.top)/r.height))};
  }
  return <details><summary>부분 수정</summary>
    <div className="stack">
      <small>아래 그림에서 고칠 부분을 손가락이나 마우스로 드래그하세요. 얼굴 윤곽까지 조금 넉넉하게 선택하세요.</small>
      <div className="repair-area" onPointerDown={e=>{
        if(busy)return;
        e.currentTarget.setPointerCapture(e.pointerId);begin(point(e));select(undefined);
      }} onPointerMove={e=>{
        if(!origin)return;
        const p=point(e);
        select({x:Math.min(p.x,origin.x),y:Math.min(p.y,origin.y),w:Math.abs(p.x-origin.x),h:Math.abs(p.y-origin.y)});
      }} onLostPointerCapture={()=>begin(undefined)}>
        <img draggable={false} src={src} alt="수정 영역 선택"/>
        {box&&<span style={{left:box.x/12+'%',top:box.y/8+'%',width:box.w/12+'%',height:box.h/8+'%'}}/>}
      </div>
      <label className="field">수정할 내용<textarea disabled={busy} maxLength={300} value={note} onChange={e=>input(e.target.value)} placeholder="토끼의 두 눈 높이와 코 위치를 자연스럽게 맞춰 주세요."/></label>
      <button className="btn2 small" disabled={!can||!box||box.w<12||box.h<12||!note.trim()} onClick={()=>box&&fix(box,note)}>선택 영역만 수정하기</button>
    </div>
  </details>;
}
