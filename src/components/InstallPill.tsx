import { useRef } from 'react';
import { useCopy } from '../lib/useCopy';

interface InstallPillProps {
  command?: string;
}

// The install action as a counter ticket: the command on the ticket, Copy on the stub.
export function InstallPill({ command = 'brew install dbvalet/tap/dbvalet' }: InstallPillProps) {
  const { state, shortcut, status, copy } = useCopy(1800);
  const commandRef = useRef<HTMLElement>(null);

  return (
    <div className="ticket">
      <div className="ticket-cmd">
        <span className="code-caps !text-[0.6875rem] text-[var(--muted)]" aria-hidden="true">
          Install · macOS &amp; Linux
        </span>
        <code ref={commandRef} className="mono">
          {/* allow line breaks after slashes, never inside a word */}
          {command.split('/').map((part, i) => (
            <span key={i}>
              {i > 0 && <wbr />}
              {i > 0 ? '/' : ''}
              {part}
            </span>
          ))}
        </code>
      </div>
      <button
        type="button"
        className="ticket-copy"
        data-state={state}
        onClick={() => copy(command, commandRef.current)}
        aria-label={state === 'copied' ? 'Copied install command' : `Copy ${command}`}
      >
        {state === 'copied' ? 'Copied' : state === 'manual' ? `Press ${shortcut}` : 'Copy'}
      </button>
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
