import { unzipSync } from 'fflate';
import { sortPictures } from './storyImport';

export function bookRequest(topic:string,age:string,count:number,extra:string) {
  return `엄마말 그림책에 등록할 만 ${age} 어린이용 창작 동화를 한국어로 만들어 주세요.
주제는 ${topic.trim()}입니다.
${extra.trim() ? '반영할 내용은 '+extra.trim()+'입니다.\n' : ''}총 ${count}쪽입니다. 이주배경 가정의 아이가 소리 내어 읽기 좋은 쉬운 말로 한 쪽에 한두 문장씩 써 주세요. 주인공이 작은 문제를 스스로 해결하는 즐거운 이야기로, 문화적 고정관념과 기존 작품의 캐릭터는 피해 주세요.
먼저 제목과 한 줄 소개, 쪽별 원고를 보여 주고 제가 승인할 때까지 기다려 주세요.
승인 후에는 설명문 대신 실제 삽화를 쪽마다 한 장씩 총 ${count}장 생성해 주세요. 각 장면은 별도의 가로 3:2 그림이고 첫 그림이 표지도 겸합니다. 첫 그림을 기준으로 인물 외모, 옷, 화풍을 유지해 주세요. 둥근 형태, 부드러운 평면 채색, 은은한 종이 질감, 잎사귀 초록과 해바라기 노랑을 사용해 주세요. 글자, 숫자, 워터마크, 테두리, 굵은 검은 선, 사진풍, 입체 표현, 여러 장면을 합친 그림은 제외해 주세요.
마지막에 원고와 실제 그림 파일을 story.zip 하나로 묶어 주세요. 그림 파일명은 01.png부터 ${String(count).padStart(2,'0')}.png까지 쪽 순서대로 지정하세요. 별도 표지는 넣지 마세요.
원고는 UTF-8 텍스트 파일 story.txt에 아래 형식으로 작성해 주세요. 첫 줄은 제목, 둘째 줄은 소개, 셋째 줄부터는 한 줄에 한 쪽씩 정확히 ${count}줄입니다. 대괄호와 쪽 번호는 빼 주세요.
제목: [동화 제목]
소개: [한 줄 소개]
[첫 쪽 본문]
[둘째 쪽 본문]
나머지 쪽도 이어서 써 주세요. 압축이 어려우면 같은 형식의 원고를 코드 블록으로 제공하고 삽화는 각각 내려받을 수 있게 해 주세요.`;
}

export function readBook(text:string) {
  const [first,second,...lines]=text.replace(/^\s*```[^\n]*\n|\n```\s*$/g,'').split(/\r\n?|\n/).map(s=>s.trim()).filter(Boolean);
  const title=first?.replace(/^제목\s*[:：]\s*/,'').trim();
  const sub=second?.replace(/^(한 줄 )?소개\s*[:：]\s*/,'').trim();
  if (!title || !sub || !/^(한 줄 )?소개\s*[:：]/.test(second) || !lines.length)
    throw new Error('첫 줄에 “제목: 동화 제목”, 둘째 줄에 “소개: 한 줄 소개”를 쓰고 다음 줄부터 한 쪽씩 넣어 주세요.');
  if (lines.length>32) throw new Error('한 번에 32쪽까지 가져올 수 있어요.');
  const pages=lines.map((line,i)=>{
    const match=line.match(/^\[?(\d+)\s*쪽\]?(?:\s*[:：.]\s*|\s+)(.*)$/);
    if (!match) return line;
    if (+match[1]!==i+1 || !match[2].trim()) throw new Error((i+1)+'쪽 원고와 쪽 번호를 확인해 주세요.');
    return match[2].trim();
  });
  return {title,sub,pages};
}

const limit=100*1024*1024;
const imageName=/\.(png|jpe?g|webp)$/i;
const supported=/\.(txt|png|jpe?g|webp)$/i;

function unpack(bytes:Uint8Array) {
  let size=0, entries=0;
  const names=new Set<string>();
  try {
    const data=unzipSync(bytes,{filter:f=>{
      const name=f.name.split('/').pop()!;
      if (!supported.test(name) || name.startsWith('.') || f.name.includes('__MACOSX/')) return false;
      size+=f.originalSize;
      if (size>limit || ++entries>33 || names.has(name.toLowerCase())) throw new Error();
      names.add(name.toLowerCase());
      return true;
    }});
    return Object.entries(data).map(([path,value])=>new File([new Uint8Array(value)],path.split('/').pop()!));
  } catch { throw new Error('압축 파일을 확인해 주세요. 같은 이름 없이 원고 한 개와 그림을 합쳐 100메가바이트까지 가능해요.'); }
}

export function matchPictures<T extends {name:string}>(files:T[],count:number) {
  if (files.length>count) throw new Error('본문보다 그림이 많아요. 별도 표지나 중복된 그림을 빼 주세요.');
  const slots:(T|null)[]=Array(count).fill(null);
  const numbers=files.map(f=>f.name.match(/^(?:(?:page|그림|장면)[ _-]*)?(\d+)(?:쪽)?\./i)?.[1]);
  if (numbers.some(n=>!n)) {
    if (files.length!==count || numbers.some(Boolean)) throw new Error('그림 이름을 쪽 번호에 맞게 01.png, 02.png처럼 지정해 주세요.');
    return {slots:sortPictures(files),sorted:true};
  }
  files.forEach((file,i)=>{
    const index=Number(numbers[i])-1;
    if (index<0 || index>=count || slots[index]) throw new Error(file.name+'의 쪽 번호가 중복되거나 원고 범위를 벗어났어요.');
    slots[index]=file;
  });
  return {slots,sorted:false};
}

export async function loadBook(files:File[], pasted:string) {
  if (files.reduce((sum,f)=>sum+f.size,0)>limit) throw new Error('파일을 합쳐 100메가바이트까지 가져올 수 있어요.');
  if (files.some(f=>/\.zip$/i.test(f.name))) {
    if (files.length!==1) throw new Error('압축 파일은 한 개만 선택해 주세요.');
    files=unpack(new Uint8Array(await files[0].arrayBuffer()));
  }
  const texts=files.filter(f=>/\.txt$/i.test(f.name));
  if (texts.length+(pasted.trim()?1:0)!==1) throw new Error('원고 파일 한 개를 포함하거나 원고를 붙여 넣어 주세요. 둘 중 하나만 사용해 주세요.');
  if (texts[0]?.size>100000) throw new Error('원고 파일이 너무 커요. 본문만 붙여 넣어 주세요.');
  const raw=texts.length?await texts[0].text():pasted;
  if (/[\u0000\uFFFD]/.test(raw)) throw new Error('원고 글자가 깨졌어요. 한글 원고를 직접 붙여 넣어 주세요.');
  const book=readBook(raw);
  return {...book,...matchPictures(files.filter(f=>imageName.test(f.name)),book.pages.length)};
}
