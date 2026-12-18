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
const src='data:image/webp;base64,'+Buffer.from('RIFF0000WEBP').toString('base64');
const mask='data:image/png;base64,iVBORw0KGgo=';
const character={name:'토토',look:'둥근 흰 토끼'};
const sheets=[{...character,src}];
test('신규 원고와 기존 원고에서 설정화용 인물을 추출',()=>{
  const pages=Array(4).fill(draw.page);
  const output={characters:[character],pages,title:'봄',sub:'들판',cast:'토끼'};
  assert.deepEqual(prepare({...write,design:true}).parse(answer(output)),output);
  const req=prepare({...output,action:'extract'});
  assert.deepEqual(req.parse(answer(output)).characters,[character]);
  assert.throws(()=>req.parse(answer({characters:[]})),Problem);
  assert.match(prepare({...character,action:'sheet',quality:'medium'}).body.prompt,/반측면/);
});
test('설정화 참조와 마스크 수정 범위, 입력 검증',()=>{
  const request={...draw,action:'repair',original:src,mask,sheets,note:'토끼 얼굴'};
  const body=prepare(request).body;
  assert.equal(body.getAll('image[]').length,2);
  assert.equal(body.get('mask').type,'image/png');
  assert.match(body.get('prompt'),/토토/);
  for(const bad of [{mask:src},{original:null},{note:''},{sheets:Array(4).fill(sheets[0])}])
    assert.throws(()=>prepare({...request,...bad}),Problem);
  assert.equal(charge(request,{input_tokens:1000,output_tokens:1000}),57);
});
test('검사에는 삽화와 기준 그림이 모두 필요하며 재생성하지 않음',()=>{
  const request={...draw,action:'audit',original:src,sheets};
  const req=prepare(request);
  assert.equal(req.path,'responses');
  assert.equal(req.body.input[0].content.filter(c=>c.type==='input_image').length,2);
  assert.equal(req.parse(answer({issue:''})).issue,'');
  assert.throws(()=>prepare({...request,sheets:[]}),Problem);
  assert.throws(()=>prepare({...request,original:'https://example.com'}),Problem);
});
