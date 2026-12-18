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

const chat=await build({entryPoints:['src/lib/chatBook.ts'],bundle:true,write:false,platform:'browser',format:'esm'});
const {bookRequest,readBook,matchPictures,loadBook}=await import('data:text/javascript;base64,'+Buffer.from(chat.outputFiles[0].text).toString('base64'));
const raw='제목: 우산\r\n소개: 빗속의 친구들\r\n1쪽: 비가 와요.\r\n2쪽: 우산을 펴요.';
test('요청문에 주제, 쪽 수, 마지막 파일명을 포함',()=>{
  const prompt=bookRequest('비 오는 날','4~6세',8,'토끼');
  for (const word of ['비 오는 날','4~6세','8쪽','08.png','토끼','story.zip']) assert.ok(prompt.includes(word));
});
test('제목, 소개와 쪽별 본문을 구분하고 누락된 쪽 번호는 거부',()=>{
  assert.deepEqual(readBook(raw),{title:'우산',sub:'빗속의 친구들',pages:['비가 와요.','우산을 펴요.']});
  assert.throws(()=>readBook(raw.replace('2쪽','3쪽')));
  assert.throws(()=>readBook('제목만 있는 파일'));
});
test('같은 번호나 범위 밖의 그림은 거부',()=>{
  assert.throws(()=>matchPictures([{name:'01.png'},{name:'1.jpg'}],2));
  assert.throws(()=>matchPictures([{name:'03.png'}],2));
});
test('압축 안의 하위 폴더와 빠진 그림을 처리',async()=>{
  const {zipSync,strToU8}=await import('fflate');
  const file=new File([zipSync({'동화/story.txt':strToU8(raw),'동화/02.png':new Uint8Array([1])})],'story.zip');
  const book=await loadBook([file],'');
  assert.equal(book.slots[0],null);
  assert.equal(book.slots[1].name,'02.png');
  await assert.rejects(loadBook([file],raw));
});
