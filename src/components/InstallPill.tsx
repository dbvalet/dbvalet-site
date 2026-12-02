import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface InstallPillProps {
  command?: string;
  compact?: boolean;
}

export function InstallPill({
  command = 'brew install dbvalet/tap/dbvalet',
  compact = false,
}: InstallPillProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied install command' : `Copy ${command}`}
      className={`press-tactile group inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left font-mono-code hover:border-[var(--accent-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
        compact ? 'h-9 px-3 text-xs' : 'h-11 px-3 text-xs sm:gap-2.5 sm:px-4 sm:text-[13px]'
      }`}
    >
      <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <span className="min-w-0 truncate text-[var(--text-primary)]">{command}</span>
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
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </span>
    </button>
  );
}
