// Read-aloud through the browser's speech engine. Recorded audio can replace this later
// (see docs/ROADMAP.md); callers only use speak() and stopSpeaking().

export interface SpeechItem {
  text: string;
  lang: string; // BCP-47, e.g. 'ko-KR'
  rate?: number;
  /** id of an element to highlight while this item is spoken */
  highlightId?: string;
  /**
   * Called with the character offset of each word as it is spoken.
   * Uses the engine's word-boundary events; when a voice does not send them,
   * offsets are estimated from text length so highlighting still moves along.
   */
  onWord?: (charIndex: number) => void;
  /** called when this item finishes */
  onDone?: () => void;
}

/** Character offsets where each word starts. */
export function wordStarts(text: string): number[] {
  const out: number[] = [];
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => { segment(t: string): Iterable<{ index: number; isWordLike?: boolean }> } }).Segmenter;
  if (Seg && /[\u3040-\u30ff\u3400-\u9fff]/.test(text)) {
    for (const s of new Seg(undefined, { granularity: 'word' }).segment(text)) if (s.isWordLike) out.push(s.index);
    return out;
  }
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push(m.index);
  return out;
}

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' ? window.speechSynthesis : undefined;

// Some browsers load voices asynchronously; screens can re-check through useVoices().
const voiceListeners = new Set<() => void>();
synth?.addEventListener?.('voiceschanged', () => voiceListeners.forEach((f) => f()));
export function onVoicesChanged(f: () => void) {
  voiceListeners.add(f);
  return () => { voiceListeners.delete(f); };
}

export const speechSupported = () => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';
const normalize = (s: string) => s.replace(/_/g, '-').toLowerCase();
function voices() {
  try { return synth?.getVoices() ?? []; } catch { return []; }
}
export const voicesLoaded = () => voices().length > 0;
export function pickVoice(code: string): SpeechSynthesisVoice | null {
  const wanted = normalize(code);
  const base = wanted.split('-')[0];
  const candidates = voices().filter(v => normalize(v.lang || '').split('-')[0] === base);
  const rank = (v: SpeechSynthesisVoice) => Number(normalize(v.lang) === wanted) + 2 * Number(!!v.localService);
  return candidates.sort((a,b) => rank(b) - rank(a))[0] ?? null;
}
export const hasVoice = (code: string) => !!pickVoice(code);

function clearHighlight() {
  document.querySelectorAll('.speaking').forEach(e => e.classList.remove('speaking'));
}

type Notice = (failed: SpeechItem | null) => void;
const notices = new Set<Notice>();
export function onSpeechNotice(fn: Notice) {
  notices.add(fn);
  return () => { notices.delete(fn); };
}
const notify = (item: SpeechItem | null) => notices.forEach(fn => fn(item));
let cancelQueue: (() => void) | undefined;

export function stopSpeaking() {
  cancelQueue?.();
  cancelQueue = undefined;
  try { synth?.cancel(); } catch { /* unavailable */ }
  clearHighlight();
  notify(null);
}

/** Skip unavailable languages, never substitute the device's unrelated default.
 * Each queue owns its callbacks, including delayed cancel/error events on mobile. */
export function speak(items: SpeechItem[], onEnd?: () => void): boolean {
  stopSpeaking();
  if (!synth || !speechSupported() || !items.length) {
    if (items.length) notify(items[0]);
    onEnd?.();
    return false;
  }
  const engine = synth;
  let index = 0;
  let cancelled = false;
  let dispose = () => {};
  const failed = new Set<string>();
  cancelQueue = () => { cancelled = true; dispose(); };
  function next() {
    if (cancelled) return;
    clearHighlight();
    while (index < items.length && failed.has(items[index].lang)) index++;
    if (index >= items.length) {
      cancelQueue = undefined;
      onEnd?.();
      return;
    }
    const it = items[index++];
    const voice = pickVoice(it.lang);
    if (!voice) {
      failed.add(it.lang);
      notify(it);
      next();
      return;
    }

    let settled = false;
    let boundary = false;
    const timers: number[] = [];
    let watchdog: number;
    function clean() {
      settled = true;
      clearTimeout(watchdog);
      timers.forEach(clearTimeout);
    }
    dispose = clean;
    function finish(error: boolean, timeout = false) {
      if (cancelled || settled) return;
      clean();
      if (timeout) { try { engine.cancel(); } catch { /* unavailable */ } }
      if (error) { failed.add(it.lang); notify(it); }
      else it.onDone?.();
      next();
    }
    try {
      const u = new SpeechSynthesisUtterance(it.text);
      u.lang = it.lang;
      u.voice = voice;
      u.rate = it.rate ?? 0.85;
      const started = () => {
        if (cancelled || settled) return;
        clearTimeout(watchdog);
        watchdog = window.setTimeout(() => finish(true, true), 8000 + it.text.length * 500 / u.rate);
        if (it.highlightId) document.getElementById(it.highlightId)?.classList.add('speaking');
        if (!it.onWord || boundary) return;
        const starts = wordStarts(it.text);
        const ms = (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(it.text) ? 260 : 75) / u.rate;
        let t = 0;
        starts.forEach((s,k) => {
          timers.push(window.setTimeout(() => {
            if (!settled && !cancelled && !boundary) it.onWord?.(s);
          }, t));
          t += Math.max(1, (starts[k+1] ?? it.text.length) - s) * ms + 60;
        });
      };
      u.onboundary = e => {
        if (settled || cancelled || (e.name && e.name !== 'word')) return;
        if (!boundary) { boundary = true; timers.forEach(clearTimeout); started(); }
        it.onWord?.(e.charIndex);
      };
      u.onstart = started;
      u.onend = () => finish(false);
      u.onerror = () => finish(true);
      watchdog = window.setTimeout(() => finish(true, true), 6000);
      engine.speak(u);
    } catch { finish(true); }
  }
  if (voicesLoaded()) next();
  else {
    // Some engines populate the voice list only after the first request.
    let waiting = true;
    const ready = () => { if (waiting && voicesLoaded()) start(); };
    const off = onVoicesChanged(ready);
    const timer = window.setTimeout(start, 1500);
    dispose = () => { waiting = false; off(); clearTimeout(timer); };
    function start() { if (waiting) { dispose(); next(); } }
  }
  return true;
}
