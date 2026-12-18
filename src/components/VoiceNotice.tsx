import { useEffect, useState } from 'react';
import { onSpeechNotice, type SpeechItem } from '../lib/speech';
import { useProgress } from '../lib/progress';
import { g } from '../lib/grownUi';

export function VoiceNotice({ answer, reveal, quiz }: {
  answer?: string; reveal?: () => void; quiz?: boolean;
}) {
  const { p } = useProgress();
  const [failed, setFailed] = useState<SpeechItem | null>(null);
  useEffect(() => onSpeechNotice(setFailed), []);
  useEffect(() => {
    if (!failed || answer) return;
    const timer = setTimeout(() => setFailed(null), 4500);
    return () => clearTimeout(timer);
  }, [failed, answer]);
  if (!failed || (answer && answer !== failed.text)) return null;
  return <aside role="status" className={answer ? 'voice-help' : 'voice-help floating'}>
    <span lang={p.lang}>{g(p.lang, 'noTts')}</span>
    {answer && (quiz
      ? <p className="qword-read"><b lang={failed.lang}>{answer}</b><small>{g(p.lang, 'readWord')}</small></p>
      : <details onToggle={e => { if (e.currentTarget.open) reveal?.(); }}>
          <summary>{g(p.lang, 'showText')}</summary><b lang="ko">{answer}</b>
        </details>)}
  </aside>;
}
