import {build} from 'esbuild';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const {outputFiles}=await build({entryPoints:['src/lib/storyImport.ts'],bundle:true,write:false,platform:'node',format:'esm'});
const {manuscript,guessLayout,pairPages,storyCode,sortPictures}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));

test('한글 원고의 줄바꿈과 빈 줄 구분',()=>{
  const raw='\uFEFF달님\r\n안녕\r\n \r\n토끼';
  assert.equal(guessLayout(raw),'paragraphs');
  assert.deepEqual(manuscript(raw,'paragraphs'),[{ko:'달님\n안녕'},{ko:'토끼'}]);
  assert.equal(manuscript(raw,'lines').length,3);
  assert.equal(guessLayout('하나\n둘'),'lines');
});
test('구분선이 빈 줄보다 우선하며 빈 쪽은 생략',()=>{
  const raw='가\n\n나\n --- \n다\n---';
  assert.equal(guessLayout(raw),'divider');
  assert.deepEqual(manuscript(raw,'divider'),[{ko:'가\n\n나'},{ko:'다'}]);
});
test('그림이 남거나 부족해도 쪽과 빈 자리를 유지',()=>{
  const pages=manuscript('가\n나','lines');
  const paired=pairPages(pages,[null,{src:'둘'},{src:'셋'}]);
  assert.deepEqual(paired.map(p=>[p.ko,p.img]),[['가',undefined],['나','둘'],['','셋']]);
  assert.equal(pairPages(pages,[]).length,2);
  assert.equal(pairPages([],[]).length,1);
});
test('파일명 숫자 순으로 정렬',()=>{
  const files=[10,2,1].map(n=>({name:'그림'+n+'.png'}));
  assert.deepEqual(sortPictures(files),[files[2],files[1],files[0]]);
});
test('주소는 기존 입력 규칙을 따름',()=>assert.match(storyCode([]),/^[a-z]{2,20}$/));
