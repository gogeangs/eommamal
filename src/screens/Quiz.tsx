import { VoiceNotice } from '../components/VoiceNotice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../lib/childUi';
import { ALL_WORDS, UI, V, findStory, langById, looksAlike, pickSession, shuffle } from '../content';
import { Bi, Progress, Tile, TopBar } from '../components/ui';
import { useProgress } from '../lib/progress';
import { speak, stopSpeaking } from '../lib/speech';

import { Result } from './Result';

interface Round { w: string; type: 'listen' | 'see'; opts: string[] }

const makeRounds = (words: string[]): Round[] =>
  shuffle(words).map((w, i) => ({
    w,
    type: i % 2 ? 'see' : 'listen',
    opts: shuffle([w, ...shuffle(ALL_WORDS.filter((x) => x !== w && !looksAlike(x, w))).slice(0, 2)]),
  }));

const sayKo = (id: string) => speak([{ text: V[id].ko, lang: 'ko-KR', rate: 0.7 }]);

/**
 * Word game: hear a word and pick the picture, or see a picture and pick the word.
 * The word is Korean, or — when the child learns the home language (p.target === 'home') — the home-language word,
 * with Korean as the helper.
 */
export function Quiz({ storyId }: { storyId: string }) {
  const { p, addWord, miss, hit } = useProgress();
  const home = p.target === 'home';
  const tts = langById(p.lang).tts;
  const replay = useRef<number>();
  /** The word being learned, as written. */
  const word = (id: string) => (home ? V[id][p.lang] : V[id].ko);
  /** The helper language next to it. */
  const helper = (id: string) => (home ? V[id].ko : V[id][p.lang]);
  const say = (id: string) => (home ? speak([{ text: V[id][p.lang], lang: tts, rate: 0.75 }]) : sayKo(id));
  const st = findStory(storyId);
  const [seed, setSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => makeRounds(pickSession(st.words, home ? p.learnedHome : p.learned)), [st, seed]);
  const [i, setI] = useState(0);
  const [stars, setStars] = useState(0);
  const [tried, setTried] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState<string | null>(null);
  const [readyNext, setReadyNext] = useState(false);
  const ui = UI[p.lang];
  const r = rounds[i];

  useEffect(() => {
    if (r?.type === 'listen') {
      const t = setTimeout(() => say(r.w), 250);
      return () => { clearTimeout(t); clearTimeout(replay.current); stopSpeaking(); };
    }
  }, [r]);

  if (!r) {
    return (
      <Result
        story={st}
        kind="quiz"
        stars={stars}
        words={rounds.map((x) => x.w)}
        onRetry={() => { setSeed((s) => s + 1); setI(0); setStars(0); }}
      />
    );
  }

  const choose = (id: string) => {
    if (right) return;
    clearTimeout(replay.current);
    if (id === r.w) {
      setRight(id);
      if (!tried) { setStars((s) => s + 1); hit(id); }
      addWord(home ? 'learnedHome' : 'learned', id);
      say(id);
      setReadyNext(true);
      // The child moves on with the 'next' button, at their own pace.
    } else {
      setWrong((w) => [...w, id]);
      if (!tried) miss(r.w);
      setTried(true);
      // Children who can't read yet need to hear the word again, not just see a shake.
      replay.current = window.setTimeout(() => say(r.w), 350);
    }
  };

  return (
    <>
      <TopBar quit tab="study" replace />
      <Progress label={<Bi row mo={t(p.lang,'play')} ko="낱말 놀이" />} i={i} n={rounds.length} />
      <section className="stack">
        {r.type === 'listen' ? (
          <>
            <p className="qtitle"><Bi mo={ui.lp} ko="듣고 그림을 골라요" /></p>
            <VoiceNotice key={i} answer={word(r.w)} quiz />
            <button className="btn2" onClick={() => say(r.w)}><span className="ico" aria-hidden="true">▶</span><Bi mo={t(p.lang,'listenAgain')} ko="다시 듣기" /></button>
          </>
        ) : (
          <>
            <p className="qtitle"><Bi mo={home ? ui.sph : ui.sp} ko={home ? '낱말을 골라요' : '한국어 낱말을 골라요'} /></p>
            <div className="qpic">
              <Tile id={r.w} />
              {p.lang !== 'ko' && <b lang={home ? 'ko' : p.lang}>{helper(r.w)}</b>}
            </div>
          </>
        )}
      </section>
      <div className={`opts n${r.opts.length}`}>
        {r.opts.map((id, n) => (
          <button
            key={id}
            className={`opt${right === id ? ' right' : ''}${wrong.includes(id) ? ' wrong' : ''}`}
            disabled={wrong.includes(id)}
            aria-label={r.type === 'listen' ? `${n + 1}번 그림` : word(id)}
            onClick={() => choose(id)}
          >
            {r.type === 'listen' ? <Tile id={id} /> : <span lang={home ? p.lang : 'ko'}>{word(id)}</span>}
          </button>
        ))}
      </div>
      <p className="fb" aria-live="polite">
        {right ? `${word(r.w)}${p.lang === 'ko' ? '' : ' · ' + helper(r.w)} — ${t(p.lang,'wellDone')}` : wrong.length ? `${t(p.lang,'retry')} · 다시 들어 보고 골라 볼까요?` : ''}
      </p>
      {readyNext && <button className="play next-round" onClick={() => {setI(x=>x+1);setTried(false);setWrong([]);setRight(null);setReadyNext(false);}}><Bi mo={t(p.lang,'next')} ko="다음" /><span className="ico" aria-hidden="true">▶</span></button>}
    </>
  );
}
