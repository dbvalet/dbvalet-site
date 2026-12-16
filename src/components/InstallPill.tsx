import { useRef } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useCopy } from '../lib/useCopy';

interface InstallPillProps {
  command?: string;
  compact?: boolean;
}

export function InstallPill({
  command = 'brew install dbvalet/tap/dbvalet',
  compact = false,
}: InstallPillProps) {
  const { state, shortcut, status, copy } = useCopy(1800);
  const commandRef = useRef<HTMLSpanElement>(null);
  const copied = state === 'copied';

  const handleCopy = () => copy(command, commandRef.current);

  return (
    <>
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied install command' : `Copy ${command}`}
      className={`press-tactile group inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left font-mono-code hover:border-[var(--accent-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
        compact ? 'min-h-9 px-3 py-1 text-xs sm:h-9 sm:py-0' : 'min-h-11 px-3 py-1 text-xs sm:h-11 sm:gap-2.5 sm:px-4 sm:py-0 sm:text-[13px]'
      }`}
    >
      <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <span ref={commandRef} className="min-w-0 break-words text-[var(--text-primary)] sm:truncate">{command}</span>
      <span
        className={`ml-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors sm:ml-1 ${
          copied
            ? 'bg-[var(--accent-soft)] text-[var(--accent-bright)]'
            : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : state === 'manual' ? (
          <span>Press {shortcut}</span>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </span>
    </button>
    <span role="status" className="sr-only">{status}</span>
    </>
  );
}
