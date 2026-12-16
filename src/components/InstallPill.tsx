import { useEffect, useRef, useState } from 'react';
import { useCopy } from '../lib/useCopy';

const METHODS = [
  { id: 'brew', label: 'Brew', command: 'brew install dbvalet/tap/dbvalet' },
  { id: 'cargo', label: 'Cargo', command: 'cargo install --locked --git https://github.com/dbvalet/dbvalet' },
] as const;

type MethodId = (typeof METHODS)[number]['id'];

// The install action as a counter ticket: Brew | Cargo selector on top, command on the ticket, Copy on the stub.
export function InstallPill() {
  const [hydrated, setHydrated] = useState(false);
  const [method, setMethod] = useState<MethodId>('brew');
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const { state, manualLabel, status, copy, reset } = useCopy(1800);
  const scrollRef = useRef<HTMLDivElement>(null);
  const commandRef = useRef<HTMLElement>(null);
  const active = METHODS.find((m) => m.id === method) ?? METHODS[0];

  useEffect(() => setHydrated(true), []);

  const updateOverflow = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
    setScrollable(el.scrollWidth - el.clientWidth > 2);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateOverflow();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateOverflow);
      return () => window.removeEventListener('resize', updateOverflow);
    }
    const ro = new ResizeObserver(updateOverflow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [method]);

  const selectMethod = (next: MethodId) => {
    setMethod(next);
    reset();
  };

  return (
    <div className="ticket-wrap" data-hydrated={hydrated ? 'true' : undefined}>
      <div className="flex items-end justify-between gap-2">
        <div className="ticket-tabs js-only" role="group" aria-label="Install method">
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
        <span className="code-caps pb-1.5 !text-[0.75rem] text-[var(--muted)]">
          {/* narrow phones: two stacked lines, no dangling separator */}
          macOS &amp; Linux<span className="hidden @min-[23.5rem]:inline"> · </span>
          <span className="block @min-[23.5rem]:inline">PostgreSQL 15+</span>
        </span>
      </div>
      <div className="ticket">
        <div className="ticket-cmd-wrap">
          <div
            ref={scrollRef}
            className="ticket-cmd"
            onScroll={updateOverflow}
            {...(scrollable ? { tabIndex: 0, role: 'region', 'aria-label': 'Install command' } : {})}
          >
            <code ref={commandRef} className="mono" data-wrap={method === 'cargo' ? 'true' : undefined}>
              {method === 'cargo' ? (
                <>
                  cargo install --locked --git <wbr />
                  https://github.com/<wbr />dbvalet/<wbr />dbvalet
                </>
              ) : (
                active.command
              )}
            </code>
          </div>
          {canScrollRight && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="ticket-scroll-cue"
              title="Scroll command right"
              onClick={() => scrollRef.current?.scrollBy({ left: 160, behavior: 'smooth' })}
            >
              →
            </button>
          )}
        </div>
        <button
          type="button"
          className="ticket-copy js-only"
          data-state={state}
          onClick={() => copy(active.command, commandRef.current)}
          aria-label={state === 'copied' ? 'Copied install command' : state === 'manual' ? `${manualLabel} to copy` : `Copy ${active.command}`}
        >
          {state === 'copied' ? 'Copied' : state === 'manual' ? manualLabel : 'Copy'}
        </button>
        <span role="status" className="sr-only">
          {status}
        </span>
      </div>
      {method === 'cargo' && (
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--muted)]">
          Needs Rust 1.98 or later. On Linux, install the D-Bus headers first (Debian and Ubuntu:{' '}
          <code className="mono text-[var(--ink-2)]">sudo apt install libdbus-1-dev pkg-config</code>).
        </p>
      )}
      <noscript>
        <p className="mt-2 text-[0.8125rem] text-[var(--muted)]">
          Or with Cargo:{' '}
          <code className="mono text-[var(--ink)]">cargo install --locked --git https://github.com/dbvalet/dbvalet</code>. Needs Rust 1.98 or
          later; on Debian and Ubuntu, first <code className="mono text-[var(--ink)]">sudo apt install libdbus-1-dev pkg-config</code>.
        </p>
      </noscript>
    </div>
  );
}
