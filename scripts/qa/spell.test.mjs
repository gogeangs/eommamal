import test from 'node:test';
import assert from 'node:assert/strict';
import { spellRules, tokens } from './spell.mjs';
import { runRules } from './rules.mjs';

test('ignore placeholders, links and Uzbek suffixes on variables', () => {
  assert.deepEqual(tokens("{name}ning {email}ni https://example.org/page O'g'il tog‘", 'uz'), ['Oʻgʻil','togʻ']);
  assert.deepEqual(tokens('Google {name} info@example.org', 'en'), []);
});
test('known names, repeated unknown words and rule-only language', async () => {
  const entries = [{key:'test',text:'Nabi umbrella umbrela umbrela'}];
  const rows = await spellRules('en',entries);
  assert.equal(rows.length,1);
  assert.equal(rows[0].level,'warn');
  assert.equal(rows[0].msg.split(': ')[1],'umbrela');
  assert.deepEqual(await spellRules('zh',entries),[]);
});
test('Vietnamese classifier may vary but the noun is required', () => {
  const src = { STORIES:[{id:'umbrella',pages:[{w:['umbrella']}]}] };
  const check = text => runRules({vi:[{key:'word.umbrella',ko:'우산',text:'cái ô',en:'umbrella'},
    {key:'story.umbrella.p1',ko:'우산',text,en:'umbrella'}]},src).vi.some(f=>f.code==='word');
  assert.equal(check('Chiếc ô vàng'),false);
  assert.equal(check('Chiếc áo vàng'),true);
});

import { reviewWarnings } from './decisions.mjs';
import { readFileSync } from 'node:fs';
test('approval only covers the exact warning, language and text', () => {
  const table = JSON.parse(readFileSync(new URL('../../src/content/reviewBaseline.json', import.meta.url)));
  const [id,d] = Object.entries(table).find(([,r]) => r.kind === 'accepted' && r.rules.length);
  const [lang,key] = id.split(':');
  const e = {...d,key};
  const [code,...parts] = d.rules[0].split('|');
  const f = {key, level:'warn',code,msg:parts.join('|')};
  assert.deepEqual(reviewWarnings(lang,e,[f]), []);
  for (const field of ['ko','en','text']) {
    const result = reviewWarnings(lang,{...e,[field]:e[field]+'!'},[f]);
    assert.ok(result.includes(f) && result.some(r=>r.code==='changed'));
  }
  const other = [{...f,level:'error'}, {...f,msg:'new'}];
  assert.deepEqual(reviewWarnings(lang,e,other),other);
  assert.deepEqual(reviewWarnings(lang,{...e,key:'other'},[f]),[f]);
});

test('local culture titles have their own scope but must still have text', () => {
  const head = { key:'culture.seollal.head', group:'culture', ko:'', en:'New Year around the world' };
  const run = text => runRules({ru:[{...head, text}, ...[1,2,3].map(i =>
    ({key:'other'+i, text:'обычное слово', ko:'낱말', en:'word'}))]}, {STORIES:[]}).ru.filter(f=>f.key===head.key);
  assert.deepEqual(run('Новый год в России'), []);
  assert.ok(run('').some(f=>f.code==='empty'));
});
