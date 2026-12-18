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
