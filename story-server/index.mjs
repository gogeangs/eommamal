import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { createHash, randomUUID } from 'node:crypto';
import { Problem, generate, picture } from './generate.mjs';

initializeApp();
const db=getFirestore();
const key=defineSecret('OPENAI_API_KEY');
const config=db.doc('storyBudget/config');

export const storyStudio=onCall({
  region:'asia-northeast3',timeoutSeconds:300,maxInstances:3,concurrency:5,
  memory:'512MiB',secrets:[key],cors:['https://gogeangs.github.io']
},async ({auth,data:d})=>{
  if(!auth || !(await db.collection('admins').doc(auth.uid).get()).exists)
    throw new HttpsError('permission-denied','관리자 계정으로 로그인해 주세요.');
  const month=new Date(Date.now()+9*3600000).toISOString().slice(0,7);
  const usage=db.doc('storyBudget/'+month);
  async function status(){
    const [a,b]=await db.getAll(config,usage);
    return {studioVersion:2,month,limit:a.get('limit')??0,spent:b.get('spent')??0,held:b.get('held')??0};
  }
  try {
    if(d?.action==='status') return await status();
    if(d?.action==='limit'){
      if(!Number.isInteger(d.limit)||d.limit<0||d.limit>1000000) throw new Problem('월 한도는 0원부터 100만 원까지 입력해 주세요.');
      await config.set({limit:d.limit,by:auth.uid,updated:new Date()});
      return await status();
    }
    if(d?.action==='publishImage'){
      const {bytes,mime}=picture(d.src);
      const bucket=getStorage().bucket();
      const file=bucket.file('story-art/'+createHash('sha256').update(bytes).digest('hex')+'.'+mime.split('/')[1]);
      const token=randomUUID();
      try {
        await file.save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},
          metadata:{contentType:mime,metadata:{firebaseStorageDownloadTokens:token}}});
      } catch(e) { if(Number(e.code)!==412) throw e; }
      const [meta]=await file.getMetadata();
      const saved=meta.metadata?.firebaseStorageDownloadTokens?.split(',')[0];
      if(!saved) throw new Problem('삽화 다운로드 주소를 만들 수 없어요.');
      return {url:'https://firebasestorage.googleapis.com/v0/b/'+bucket.name+'/o/'+encodeURIComponent(file.name)+'?alt=media&token='+encodeURIComponent(saved)};
    }
    if(!/^[0-9a-f-]{36}$/.test(d?.requestId??'')) throw new Problem('요청 번호가 올바르지 않아요.');
    const op=usage.collection('jobs').doc(d.requestId);
    const ledger={
      reserve:hold=>db.runTransaction(async tx=>{
        const [a,b,c]=await tx.getAll(config,usage,op);
        if(c.exists) throw new Problem('이미 처리한 요청이에요. 사용액을 확인해 주세요.');
        const held=b.get('held')??0;
        const spent=b.get('spent')??0;
        if(spent+held+hold>(a.get('limit')??0)) throw new Problem('이번 달 남은 한도가 부족해요. 진행 중인 예약액도 확인해 주세요.');
        tx.set(usage,{spent,held:held+hold});
        tx.create(op,{uid:auth.uid,action:d.action,hold,at:new Date()});
      }),
      settle:(hold,cost)=>db.runTransaction(async tx=>{
        const [b,c]=await tx.getAll(usage,op);
        if(c.get('cost')!=null) return;
        tx.update(usage,{held:b.get('held')-hold,spent:b.get('spent')+cost});
        tx.update(op,{cost,finished:new Date()});
      })
    };
    const output=await generate(d,key.value(),ledger);
    return {...output,...await status()};
  } catch(e) {
    if(e instanceof Problem) throw new HttpsError('failed-precondition',e.message);
    console.error('storyStudio',e.name,typeof e.code==='number'?e.code:'');
    throw new HttpsError('internal',d?.action==='publishImage'?'그림 저장소 설정을 확인해 주세요.':'요청이 중단됐어요. 재시도 전에 사용액을 확인해 주세요.');
  }
});
