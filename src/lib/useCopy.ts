import { useRef, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'manual';

// Reports "copied" only after the write resolves. If the Clipboard API is
// missing or rejects, select the text so the user can copy it by hand.
export function useCopy(resetMs = 1600) {
  const [state, setState] = useState<CopyState>('idle');
  const [shortcut, setShortcut] = useState('⌘C');
  const [manualLabel, setManualLabel] = useState('Press ⌘C');
  const timer = useRef<number | undefined>(undefined);

  const reset = () => {
    window.clearTimeout(timer.current);
    setState('idle');
  };

  const copy = async (text: string, el?: Element | null) => {
    window.clearTimeout(timer.current);
    let next: CopyState = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const isTouch =
        (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) ||
        /iphone|ipad|android/i.test(navigator.userAgent);
      if (isTouch) {
        setManualLabel('Long-press the command');
      } else {
        const platform =
          (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
          navigator.userAgent;
        const key = /mac/i.test(platform) ? '⌘C' : 'Ctrl+C';
        setShortcut(key);
        setManualLabel(`Press ${key}`);
      }
      if (el) window.getSelection()?.selectAllChildren(el);
      next = 'manual';
    }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), next === 'copied' ? resetMs : 4000);
  };

  const status =
    state === 'copied'
      ? 'Copied'
      : state === 'manual'
        ? manualLabel === 'Long-press the command'
          ? 'Copy blocked. Long-press the command, then choose Copy'
          : `${manualLabel} to copy`
        : '';

  return { state, shortcut, manualLabel, status, copy, reset };
}
