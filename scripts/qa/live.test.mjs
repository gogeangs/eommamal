import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const { outputFiles } = await build({
  entryPoints:['src/lib/liveQa.ts'], write:false, format:'esm', platform:'node', bundle:true,
  define:{'import.meta.env':'{}'}, loader:{'.webp':'empty','.png':'empty','.svg':'empty'},
});
const { inspect, affected, verifyPublication } = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const base = {version:1, stories:[], words:[]};
const codes = (report,id) => report.byId.get(id)?.map(f=>f.code) ?? [];

test('published base stays unchanged while checking independent editor drafts',()=>{
  const initial=inspect(base);
  assert.equal(initial.rows.size,2022);
  assert.deepEqual(initial.issues,[]);
  const mod=inspect(base,{en:{'story.star.title':'The little satr'}},['en']);
  assert.deepEqual(codes(mod,'en:story.star.title'),['typo','changed']);
  assert.deepEqual(inspect(base).issues,[]);
});
test('new story, missing fields, wrong script, placeholders and no Korean fallback',()=>{
  const input={...base, stories:[{id:'sky', title:{ko:'하늘',en:'Sky',ru:'天空'},pages:[{ko:'안녕 {name}',en:'Hi!',vi:'안녕'}]}]};
  const out=inspect(input);
  assert.equal(out.rows.size,2034);
  assert.ok(codes(out,'mn:story.sky.title').includes('empty'));
  assert.ok(codes(out,'ru:story.sky.title').includes('script'));
  assert.ok(codes(out,'vi:story.sky.p1').includes('hangul'));
  assert.ok(codes(out,'en:story.sky.p1').includes('placeholder'));
  assert.ok(codes(inspect(base,{en:{'ui.grown.confirmReset':'Erase?'}}),'en:ui.grown.confirmReset').includes('placeholder'));
});
test('order of precedence, explicit blanks, removed overrides and dependent pages',()=>{
  const pack={version:1,words:[{id:'sunny',ko:'햇살',en:'sunshine'}],
    stories:[{id:'day',title:{ko:'아침',en:'Morning'},pages:[{ko:'햇살',en:'Sunshine!',w:['sunny']}]}],
    text:{en:{'word.sunny':'rainbow'}}};
  const out=inspect(pack,{},['en']);
  assert.ok(affected(out.issues,['word.sunny'],pack).some(f=>f.code==='word'));
  const reset=inspect(pack,{en:{'word.sunny':null}},['en']);
  assert.equal(reset.rows.get('en:word.sunny').text,'sunshine');
  assert.deepEqual(reset.issues,[]);
  assert.ok(codes(inspect(pack,{en:{'word.sunny':'  '}}),'en:word.sunny').includes('empty'));
});
test('existing pages replaced, deleted pages removed, missing links flagged',()=>{
  const pack={...base,stories:[{id:'star',title:{ko:'별'},pages:[{ko:'하늘',ru:'',w:['absent']}]}]};
  const out=inspect(pack);
  assert.ok(!out.rows.has('ru:story.star.p2'));
  assert.ok(codes(out,'ru:story.star.p1').includes('empty'));
  assert.ok(codes(out,'en:story.star.p1').includes('missing-word'));
});
test('publishing cannot silently adopt or overwrite an unseen server correction',()=>{
  const edited={...base,text:{vi:{'story.star.title':'Ngôi sao'}}};
  assert.throws(()=>verifyPublication(base,edited,edited,base),/서버/);
  assert.throws(()=>verifyPublication(base,base,edited,base),/서버/);
  assert.doesNotThrow(()=>verifyPublication(edited,edited,edited,edited));
});
