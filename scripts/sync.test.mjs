import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

// Use the app's storage and merge code with two independent devices and an in-memory family.
const { outputFiles } = await build({
  stdin: { contents: "export { syncNow } from './src/lib/sync';", resolveDir: process.cwd() },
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
  return {getItem:k=>values.get(k), setItem:(k,v)=>values.set(k,v), removeItem:k=>values.delete(k)};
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
  assert.equal(b.getItem('emb-p2-learned'),undefined);
  assert.equal(server.has('p2'),false);
  assert.equal(JSON.parse(b.getItem('emb-profiles')).length,1);
});
