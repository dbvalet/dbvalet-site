import { useRef, useState } from 'react';
import { useCopy } from '../lib/useCopy';

const METHODS = [
  { id: 'brew', label: 'Brew', command: 'brew install dbvalet/tap/dbvalet' },
  { id: 'cargo', label: 'Cargo', command: 'cargo install --locked --git https://github.com/dbvalet/dbvalet' },
] as const;

type MethodId = (typeof METHODS)[number]['id'];

// The install action as a counter ticket: Brew | Cargo selector on top, command on the ticket, Copy on the stub.
export function InstallPill() {
  const [method, setMethod] = useState<MethodId>('brew');
  const { state, manualLabel, status, copy, reset } = useCopy(1800);
  const commandRef = useRef<HTMLElement>(null);
  const active = METHODS.find((m) => m.id === method) ?? METHODS[0];

  const selectMethod = (next: MethodId) => {
    setMethod(next);
    reset();
  };

  return (
    <div className="ticket-wrap">
      <div className="flex items-end justify-between gap-2">
        <div className="ticket-tabs" role="group" aria-label="Install method">
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="ticket-tab"
              aria-pressed={method === m.id}
              onClick={() => selectMethod(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="code-caps pb-1.5 !text-[0.6875rem] text-[var(--muted)]" aria-hidden="true">
          macOS &amp; Linux
        </span>
      </div>
      <div className="ticket">
        <div className="ticket-cmd">
          <code ref={commandRef} className="mono">
            {active.command}
          </code>
        </div>
        <button
          type="button"
          className="ticket-copy"
          data-state={state}
          onClick={() => copy(active.command, commandRef.current)}
          aria-label={state === 'copied' ? 'Copied install command' : `Copy ${active.command}`}
        >
          {state === 'copied' ? 'Copied' : state === 'manual' ? manualLabel : 'Copy'}
        </button>
        <span role="status" className="sr-only">
          {status}
        </span>
      </div>
    </div>
  );
}
