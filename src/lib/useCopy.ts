import { useRef, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'manual';

// Reports "copied" only after the write resolves. If the Clipboard API is
// missing or rejects, select the text so the user can copy it by hand.
export function useCopy(resetMs = 1600) {
  const [state, setState] = useState<CopyState>('idle');
  const [shortcut, setShortcut] = useState('⌘C');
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
      const platform =
        (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
        navigator.userAgent;
      setShortcut(/mac|iphone|ipad/i.test(platform) ? '⌘C' : 'Ctrl+C');
      if (el) window.getSelection()?.selectAllChildren(el);
      next = 'manual';
    }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), next === 'copied' ? resetMs : 4000);
  };

  const status =
    state === 'copied' ? 'Copied' : state === 'manual' ? `Press ${shortcut} to copy` : '';

  return { state, shortcut, status, copy, reset };
}
