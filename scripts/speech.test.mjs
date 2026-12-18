import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const {outputFiles} = await build({entryPoints:['src/lib/speech.ts'],bundle:true,write:false,format:'cjs'});
const ko = {lang:'ko-KR',text:'아이'}, mn={lang:'mn-MN',text:'хүүхэд'};
function setup(voices) {
  let changed;
  const spoken=[], errors=[], timers=new Set();
  const document={querySelectorAll:()=>[]};
  const SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  const clearTimeout=fn=>timers.delete(fn);
  const window={setTimeout:fn=>{timers.add(fn);return fn},speechSynthesis:{
    getVoices:()=>voices,addEventListener:(_,f)=>{changed=f},
    speak:u=>spoken.push(u),cancel:()=>{},
  }};
  const mod={};
  new Function('module','document','window','SpeechSynthesisUtterance','clearTimeout',outputFiles[0].text)(mod,document,window,SpeechSynthesisUtterance,clearTimeout);
  mod.exports.onSpeechNotice(it=>{if(it) errors.push(it.lang)});
  return {...mod.exports,spoken,errors,changed,timers};
}
test('missing language skips only that language and prefers an installed voice',()=>{
  const x=setup([{lang:'ko-KR'},{lang:'ko_KR',localService:true}]);
  x.speak([mn,ko]);
  assert.deepEqual(x.errors,['mn-MN']);
  assert.equal(x.spoken[0].voice.localService,true);
  assert.equal(x.spoken[0].text,ko.text);
});
test('late voice list, stop, stale callbacks and repeated play',()=>{
  const voices=[];
  const x=setup(voices);
  x.speak([ko,mn]);
  voices.push(ko,mn); x.changed();
  assert.equal(x.spoken.length,1);
  x.stopSpeaking(); x.speak([mn]);
  x.spoken[0].onerror(); x.spoken[0].onend();
  assert.equal(x.spoken.length,2);
  assert.deepEqual(x.errors,[]);
  x.spoken[1].onend();
  assert.equal(x.timers.size,0);
});
test('an engine error advances once and a stalled utterance releases playback',()=>{
  const x=setup([ko,mn]);
  let ended=0;
  x.speak([ko,mn],()=>ended++);
  x.spoken[0].onerror(); x.spoken[0].onend();
  assert.equal(x.spoken.length,2);
  [...x.timers][0]();
  x.spoken[1].onend();
  assert.equal(ended,1);
  assert.deepEqual(x.errors,['ko-KR','mn-MN']);
});
test('empty list times out, and cancelling a pending request prevents late playback',()=>{
  const v=[],x=setup(v);
  x.speak([ko]); [...x.timers][0]();
  assert.deepEqual(x.errors,['ko-KR']);
  x.speak([mn]); x.stopSpeaking(); v.push(mn); x.changed();
  assert.equal(x.spoken.length,0);
});
