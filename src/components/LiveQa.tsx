import { LANGS } from '../content';
import type { Issue } from '../lib/liveQa';

const names = Object.fromEntries(LANGS.map(l=>[l.id,l.ko]));
const position = (f:Issue) => names[f.lang]+' · '+f.where.replace(/ · [a-zA-Z]\w*$/, '');
const count = (list:Issue[]) => new Set(list.map(f=>f.lang+':'+f.key)).size;

export function allowAction(list:Issue[], action:string, backup=false) {
  if (!list.length) return true;
  const errors = list.filter(f=>f.level==='error');
  const first = errors[0] ?? list[0];
  const msg = position(first)+'\n'+first.msg;
  if (errors.length && !backup) {
    window.alert('오류가 있는 문구 '+count(errors)+'개를 먼저 고쳐 주세요.\n\n'+msg+'\n\n이 기기의 초안은 유지됩니다.');
    return false;
  }
  return window.confirm('확인할 문구가 '+count(list)+'개 있어요.\n\n'+msg+'\n\n'+
    (errors.length ? '오류가 남은 파일은 게시하지 마세요. 백업용으로 내려받을까요?' : action+' 작업을 계속할까요?'));
}

export function Summary({list, total, filter}: {list:Issue[]; total:number; filter?:()=>void}) {
  const errors = list.filter(f=>f.level==='error');
  const ordered = [...errors,...list.filter(f=>f.level==='warn')];
  return <section className="live-check" aria-label="실시간 번역 검사">
    <strong>실시간 번역 검사</strong>
    <div role="status">검사 {total.toLocaleString('ko-KR')}개 · <b className={errors.length?'is-error':''}>오류 {count(errors)}개</b> · 확인 {count(list)-count(errors)}개</div>
    <small>이 기기에서 입력한 내용을 검사합니다. 오타는 기존 표현과 비교하므로 새 단어나 문법 오류는 놓칠 수 있어요.</small>
    {list.length>0 && <details><summary>확인할 문구 {count(list)}개 보기</summary>
      <ul>{ordered.map((f,i)=><li key={i}><b>{f.level==='error'?'오류':'확인'} · {position(f)}</b><br/>{f.msg}</li>)}</ul>
    </details>}
    {filter && list.length>0 && <button className="btn2 small" onClick={filter}>해당 문구만 보기</button>}
  </section>;
}

export function Feedback({issues}: {issues?:Issue[]}) {
  return <>{issues?.map((f,i)=><span key={i} className={'live-feedback '+f.level}>
    <b>{f.level==='error'?'오류':'확인'}</b> · {f.msg}
  </span>)}</>;
}
