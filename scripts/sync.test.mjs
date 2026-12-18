import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

// Use the app's storage and merge code with two independent devices and an in-memory family.
const { outputFiles } = await build({
  stdin: { contents: "export { familyStore } from './src/lib/familyStore'; export { syncNow, clearFamily } from './src/lib/sync';", resolveDir: process.cwd() },
  write: false, platform: 'node', format: 'cjs', bundle: true,
  plugins: [{name:'mock-server',setup(b) {
    b.onResolve({filter:/^\.\/(backend|plan)$/}, a => ({path:a.path,namespace:'mock'}));
    b.onLoad({filter:/.*/,namespace:'mock'}, () => ({contents:
      "export const backend=()=>globalThis.family, PLAN_KEYS={first:'first',reads:'reads',sub:'sub'}, dayKey=()=> '2026-12-18'"}));
  }}],
});
const mod = {};
new Function('module', outputFiles[0].text)(mod);
const device = () => {
  const values = new Map();
  return {getItem:k=>values.get(k) ?? null, setItem:(k,v)=>values.set(k,v), removeItem:k=>values.delete(k)};
};
test('two devices merge within a generation, respect a reset and propagate deletion',async () => {
  const a=device(), b=device(), server=new Map();
  globalThis.window=new EventTarget();
  globalThis.family={
    ensureFamily:async()=>null, getChildren:async()=>structuredClone([...server.values()]),
    putChildren:async(_,rows)=>rows.forEach(r=>server.set(r.id,structuredClone(r))),
    deleteChildren:async(_,ids)=>ids.forEach(id=>server.delete(id)),
    markReads:async()=>[], getSubscription:async()=>null,
  };
  const sync=async d=>{
    Object.defineProperty(globalThis,'localStorage',{value:d,configurable:true});
    await mod.exports.syncNow('test');
  };
  for (const d of [a, b]) d.setItem('emb-sync-base',JSON.stringify({user:'test',children:{}}));
  a.setItem('emb-profiles',JSON.stringify(['p1','p2'].map(id=>({id,name:id,avatar:'cat'}))));
  a.setItem('emb-learned','["old"]');
  a.setItem('emb-quizStars','{"old":3}');
  a.setItem('emb-p2-learned','["second"]');
  await sync(a);
  await sync(b);
  b.setItem('emb-learned','["old","offline"]');
  b.setItem('emb-lang','"vi"');
  a.setItem('emb-resetAt','1');
  a.setItem('emb-learned','["new"]');
  a.removeItem('emb-quizStars');
  await sync(a);
  await sync(b);
  assert.equal(b.getItem('emb-learned'),'["new"]');
  assert.equal(b.getItem('emb-quizStars'),'{}');
  assert.equal(b.getItem('emb-lang'),'"vi"');
  assert.equal(b.getItem('emb-p2-learned'),'["second"]');
  b.setItem('emb-learned','["new","more"]');
  await sync(b);
  await sync(a);
  assert.equal(a.getItem('emb-learned'),'["new","more"]');
  a.setItem('emb-profiles',JSON.stringify([{id:'p1',name:'p1',avatar:'cat'}]));
  a.setItem('emb-deleted','["p2"]');
  await sync(a);
  await sync(b);
  assert.equal(b.getItem('emb-p2-learned'),null);
  assert.equal(server.has('p2'),false);
  assert.equal(JSON.parse(b.getItem('emb-profiles')).length,1);
});

test('shared device isolates old owner, guest and new accounts, including pending deletions',async () => {
  const d=device();
  Object.defineProperty(globalThis,'localStorage',{value:d,configurable:true});
  globalThis.window=new EventTarget();
  const {familyStore,syncNow,clearFamily}=mod.exports;
  const rows={A:[],B:[],C:[]};
  globalThis.family={
    ensureFamily:async()=>null, getChildren:async uid=>structuredClone(rows[uid]),
    putChildren:async(uid,changes)=>{rows[uid]=structuredClone(changes)},
    deleteChildren:async()=>assert.fail('unexpected deletion'),
    markReads:async()=>[],getSubscription:async()=>null,
  };
  d.setItem('emb-sync-base',JSON.stringify({user:'A',children:{}}));
  d.setItem('emb-profiles',JSON.stringify([{id:'p1',name:'A-only',avatar:'cat'}]));
  d.setItem('emb-learned','["old"]');
  d.setItem('emb-deleted','["p2"]');
  const a=familyStore('A'), b=familyStore('B'), guest=familyStore(null);
  guest.put('emb-learned',['guest']);
  await syncNow('B');
  assert.equal(rows.B[0].name,'');
  assert.deepEqual(rows.B[0].progress.learned,[]);
  assert.deepEqual(a.read('emb-deleted',[]),['p2']);
  b.put('emb-learned',['B-only']);
  await syncNow('A');
  await syncNow('B');
  assert.equal(rows.A[0].name,'A-only');
  assert.deepEqual(rows.A[0].progress.learned,['old']);
  assert.deepEqual(rows.B[0].progress.learned,['B-only']);
  rows.C=[{...rows.A[0],id:'p3',name:'C-only'}];
  await syncNow('C');
  assert.deepEqual(familyStore('C').read('emb-profiles',[]).map(x=>x.id),['p3']);
  clearFamily('A');
  assert.deepEqual(familyStore(null).read('emb-learned',[]),['guest']);
  assert.equal(familyStore('A').read('emb-profiles',null),null);
  assert.deepEqual(b.read('emb-learned',[]),['B-only']);
});

test('unowned progress stays guest-only and sign-out interrupts an in-flight fetch',async()=>{
  const d=device();
  Object.defineProperty(globalThis,'localStorage',{value:d,configurable:true});
  d.setItem('emb-learned','["guest"]');
  let active=true;
  globalThis.family={ensureFamily:async()=>null,getChildren:async()=>{active=false;return []}};
  await assert.rejects(mod.exports.syncNow('new',()=>active),/계정/);
  assert.deepEqual(mod.exports.familyStore('new').read('emb-learned',[]),[]);
  assert.deepEqual(mod.exports.familyStore(null).read('emb-learned',[]),['guest']);
});
