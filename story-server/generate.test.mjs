import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generate,prepare,charge,Problem} from './generate.mjs';
const write={action:'write',topic:'비 오는 날',age:'4~6세',count:4};
const draw={action:'draw',quality:'medium',cast:'아기 토끼',page:{ko:'안녕',scene:'꽃밭'}};
const answer=o=>({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(o)}]}]});
const tr={en:'Rain',ru:'Дождь',mn:'Бороо',uz:'Yomgʻir',zh:'雨',vi:'Mưa'};
test('허용된 요청과 분량만 생성',()=>{
  for(const bad of [{...write,count:9},{...write,topic:''},{...draw,quality:'max'},{...draw,reference:'https://example.com'},{action:'other'}])
    assert.throws(()=>prepare(bad),Problem);
  assert.throws(()=>prepare(write).parse(answer({pages:[]})),Problem);
});
test('첫 삽화가 있으면 참조 파일을 첨부하고 없으면 새로 생성',()=>{
  assert.equal(prepare(draw).path,'images/generations');
  const ref='data:image/webp;base64,'+Buffer.from('RIFF0000WEBP').toString('base64');
  const req=prepare({...draw,reference:ref});
  assert.equal(req.path,'images/edits');
  assert.equal(req.body.get('image[]').type,'image/webp');
  assert.equal(req.body.get('size'),'1536x1024');
});
test('제목과 본문의 여섯 언어를 모두 검증',()=>{
  const req=prepare({action:'translate',title:'비',pages:Array(4).fill('비')});
  const output={title:tr,pages:Array(4).fill(tr)};
  assert.deepEqual(req.parse(answer(output)),output);
  assert.throws(()=>req.parse(answer({...output,title:{...tr,vi:''}})),Problem);
});
test('한도 부족 시 외부 호출 차단',async()=>{
  let sent=false;
  await assert.rejects(generate(draw,'test',{reserve(){throw new Problem('한도');}},()=>{sent=true;}),Problem);
  assert.equal(sent,false);
});
test('예약과 정산, 응답이 불확실한 경우 보수적으로 집계',async()=>{
  const logs=[];
  const ledger={reserve:n=>logs.push(n),settle:(n,c)=>logs.push([n,c])};
  const usage={input_tokens:1000,output_tokens:1000,input_tokens_details:{text_tokens:500}};
  const res=await generate(draw,'dummy',ledger,async()=>Response.json({data:[{b64_json:'abcd'}],usage}));
  assert.equal(res.cost,55);
  assert.equal(charge(write,usage),9);
  await assert.rejects(generate(draw,'dummy',ledger,async()=>Response.json({},{status:429})));
  await assert.rejects(generate(draw,'dummy',ledger,async()=>{throw Error('timeout');}));
  assert.deepEqual(logs,[120,[120,55],120,[120,0],120,[120,120]]);
});
