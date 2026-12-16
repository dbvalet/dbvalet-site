import { useRef, useState } from 'react';
import { useCopy } from '../lib/useCopy';

interface Step {
  id: string;
  label: string;
  command: string;
  description: string;
  output: { cls?: string; text: string }[];
  file?: {
    name: string;
    lines: { accent?: boolean; text: string }[];
  };
}

// Output is abridged from the README's examples.
const STEPS: Step[] = [
  {
    id: 'setup',
    label: 'Set up',
    command: 'dbvalet setup app',
    description:
      'Asks for the admin connection string with a hidden prompt and stores it in your OS keychain. Lets dbvalet_reader read the schemas you pick, creates dbvalet.toml and runs the doctor checks.',
    output: [
      { cls: 't-dim', text: '◇  Admin connection string' },
      { cls: 't-dim', text: '│  ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪' },
      { cls: 't-dim', text: '◇  Schemas dbvalet_reader may read' },
      { text: '│  public' },
      { cls: 't-ok', text: '◆  Stored the admin login for `app` in the keychain' },
      { cls: 't-ok', text: '◆  dbvalet_reader can read the tables in public of database `app`' },
      { cls: 't-ok', text: '◆  Created /home/dev/shop/dbvalet.toml' },
      { cls: 't-ok', text: '╰ 8 checks passed in 64ms' },
      { text: 'Ready. Start an agent with:' },
      { cls: 't-cmd', text: '  dbvalet run -- claude' },
    ],
  },
  {
    id: 'commit',
    label: 'Commit',
    command: 'git add dbvalet.toml && git commit -m "Add dbvalet config" -- dbvalet.toml',
    description:
      'dbvalet.toml lists the roles a run may use and how long a run may keep its login. It holds no address or password, and a change to it shows up in review.',
    output: [
      { cls: 't-ok', text: '[main 4e9a2c1] Add dbvalet config' },
      { text: ' 1 file changed, 5 insertions(+)' },
      { cls: 't-dim', text: ' create mode 100644 dbvalet.toml' },
    ],
    file: {
      name: 'dbvalet.toml',
      lines: [
        { accent: true, text: '[databases.app]' },
        { text: 'max_ttl_minutes = 480' },
        { text: '' },
        { accent: true, text: '[databases.app.roles]' },
        { text: 'reader = { member_of = "dbvalet_reader", read_only = true }' },
      ],
    },
  },
  {
    id: 'run',
    label: 'Run',
    command: 'dbvalet run -- claude',
    description:
      'Any command works. The child gets DATABASE_URL and the usual PG* variables, all pointing at the proxy. Read what it sent with dbvalet log.',
    output: [
      { cls: 't-brass', text: '╭ dbvalet  app · reader (read-only) · 127.0.0.1:35013 · ttl 15m (max 8h)' },
      { cls: 't-dim', text: '… claude works …' },
      { cls: 't-ok', text: '╰ dbvalet  dropped dbvalet_mbaujwlfy3pvali4 · 2 queries · 9m 41s  (dbvalet log --last)' },
    ],
  },
];

export function QuickstartSection() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [replayStatus, setReplayStatus] = useState('');
  const { state, manualLabel, status, copy, reset } = useCopy();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const commandRef = useRef<HTMLSpanElement>(null);
  const replayTimer = useRef<number | undefined>(undefined);
  const step = STEPS[active];

  const select = (i: number, focus = false) => {
    setActive(i);
    setRun(0);
    setReplayStatus('');
    window.clearTimeout(replayTimer.current);
    reset();
    if (focus) tabRefs.current[i]?.focus();
  };

  const replay = () => {
    setRun((r) => r + 1);
    window.clearTimeout(replayTimer.current);
    setReplayStatus('Replaying simulation');
    replayTimer.current = window.setTimeout(() => setReplayStatus(''), 2500);
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const n = STEPS.length;
    const to: Record<string, number> = {
      ArrowDown: (i + 1) % n,
      ArrowRight: (i + 1) % n,
      ArrowUp: (i - 1 + n) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    select(to[e.key], true);
  };

  return (
    <>
      <div className="js-only mt-12 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12">
      <ol role="tablist" aria-label="Quickstart steps" aria-orientation="vertical" className="flex flex-col lg:col-span-5">
        {STEPS.map((s, i) => (
          <li key={s.id} role="presentation" className="border-t-[1.5px] border-[var(--rule)] last:border-b-[1.5px]">
            <button
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`qs-tab-${s.id}`}
              aria-selected={active === i}
              aria-controls="qs-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`qs-step group grid w-full cursor-pointer grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-4 pr-3 text-left transition-colors ${
                active === i ? 'bg-[var(--ink)] text-[var(--paper)]' : ''
              }`}
            >
              <span className="display pl-3 text-[2.25rem] leading-none">{i + 1}</span>
              <span className="min-w-0">
                <span className="display block text-[1.5rem] leading-tight">{s.label}</span>
                <code className="mono mt-1 block truncate text-[0.8125rem] opacity-85">{s.command}</code>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div id="qs-panel" role="tabpanel" aria-labelledby={`qs-tab-${step.id}`} className="flex flex-col gap-4 lg:col-span-7">
        <p className="order-1 max-w-[58ch] text-[1rem] leading-relaxed text-[var(--ink-2)]">{step.description}</p>
        <div className="term order-3 flex flex-col">
          <div className="term-bar">
            <code className="mono min-w-0 flex-1 basis-full py-1 text-[0.8125rem] break-words text-[var(--term-text)] sm:basis-0">
              <span className="t-dim select-none">$ </span>
              <span ref={commandRef}>{step.command}</span>
            </code>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                className="btn btn-term"
                data-state={state}
                onClick={() => copy(step.command, commandRef.current)}
                aria-label={state === 'copied' ? 'Copied command' : state === 'manual' ? `${manualLabel} to copy` : `Copy ${step.command}`}
              >
                {state === 'copied' ? 'Copied' : state === 'manual' ? manualLabel : 'Copy'}
              </button>
              <button
                type="button"
                className="btn btn-term"
                onClick={replay}
                aria-label={`Replay ${step.label.toLowerCase()} output (simulation)`}
              >
                Replay
              </button>
              <span role="status" className="sr-only">
                {status}
              </span>
              <span role="status" className="sr-only">
                {replayStatus}
              </span>
            </div>
          </div>
          <div key={`${active}-${run}`} className={`term-body ${step.file ? 'min-h-[6.5rem]' : 'min-h-[16.5rem]'} ${run ? 'replay' : ''}`}>
            {step.output.map((l, i) => (
              <div key={i} className={`${l.cls ?? ''} ${run ? 'play-in' : ''}`} style={run ? { animationDelay: `${i * 120}ms` } : undefined}>
                {l.text || ' '}
              </div>
            ))}
          </div>
          <p className="border-t border-[var(--term-rule)] px-4 py-2 text-[0.8125rem] text-[var(--term-dim)]">
            Simulated output.
          </p>
        </div>
        {step.file && (
          <div className="order-2 border-[1.5px] border-[var(--rule)] bg-[var(--paper-raised)]">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-soft)] px-4 py-2">
              <span className="mono text-[0.8125rem] font-semibold text-[var(--ink)]">{step.file.name}</span>
              <span className="code-caps text-[var(--muted)]">Committed config</span>
            </div>
            <pre className="mono whitespace-pre-wrap break-words px-4 py-3 text-[0.8125rem] leading-relaxed text-[var(--ink)]">
              {step.file.lines.map((l, i) => (
                <div key={i} className={l.accent ? 'text-[var(--brass)]' : undefined}>
                  {l.text || ' '}
                </div>
              ))}
            </pre>
          </div>
        )}
      </div>
      </div>
      <noscript>
        <ol className="mt-12 flex flex-col gap-8">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex flex-col gap-3 border-t-[1.5px] border-[var(--rule)] pt-5">
              <div className="flex items-baseline gap-3">
                <span className="display text-[2rem] leading-none text-[var(--muted)]">{i + 1}</span>
                <h3 className="display text-[1.5rem] leading-tight">{s.label}</h3>
              </div>
              <p className="order-1 max-w-[58ch] text-[1rem] leading-relaxed text-[var(--ink-2)]">{s.description}</p>
              <div className="term order-3 flex flex-col">
                <div className="term-bar">
                  <code className="mono py-1 text-[0.8125rem] break-words text-[var(--term-text)]">
                    <span className="t-dim select-none">$ </span>
                    {s.command}
                  </code>
                </div>
                <div className="term-body">
                  {s.output.map((l, j) => (
                    <div key={j} className={l.cls}>
                      {l.text || ' '}
                    </div>
                  ))}
                </div>
                <p className="border-t border-[var(--term-rule)] px-4 py-2 text-[0.8125rem] text-[var(--term-dim)]">
                  Simulated output.
                </p>
              </div>
              {s.file && (
                <div className="order-2 border-[1.5px] border-[var(--rule)] bg-[var(--paper-raised)]">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-soft)] px-4 py-2">
                    <span className="mono text-[0.8125rem] font-semibold text-[var(--ink)]">{s.file.name}</span>
                    <span className="code-caps text-[var(--muted)]">Committed config</span>
                  </div>
                  <pre className="mono whitespace-pre-wrap break-words px-4 py-3 text-[0.8125rem] leading-relaxed text-[var(--ink)]">
                    {s.file.lines.map((l, j) => (
                      <div key={j} className={l.accent ? 'text-[var(--brass)]' : undefined}>
                        {l.text || ' '}
                      </div>
                    ))}
                  </pre>
                </div>
              )}
            </li>
          ))}
        </ol>
      </noscript>
    </>
  );
}
