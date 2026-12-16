import { useEffect, useRef, useState } from 'react';

type Step = 1 | 2 | 3 | 4;

interface Line {
  step: Step;
  cls?: string;
  text: string;
}

// Status lines (╭ / ╰) break at their separators: short segments stay whole, long ones may still wrap
const statusParts = (s: string) =>
  s.split(/( · |  )/).map((seg, i) =>
    i % 2 === 0 && seg.length <= 24 ? (
      <span key={i} className="whitespace-nowrap">
        {seg}
      </span>
    ) : (
      seg
    ),
  );

const STEPS: { n: Step; label: string; caption: string }[] = [
  { n: 1, label: 'Cut', caption: 'dbvalet reads the admin login from your keychain and creates a temporary login for this run.' },
  { n: 2, label: 'Hand over', caption: 'The agent gets variables that point at a local proxy, with a per-run token as the password.' },
  { n: 3, label: 'Work', caption: 'The agent sends its SQL through the proxy, and the run log records it.' },
  { n: 4, label: 'Exit', caption: 'The agent exits. dbvalet stops the proxy, ends the login’s sessions and drops it.' },
];

// Output lines follow the README's run example; the run itself is a simulation.
const LINES: Line[] = [
  { step: 1, cls: 't-cmd', text: '$ dbvalet run -- claude' },
  { step: 1, cls: 't-brass', text: '╭ dbvalet  app · reader (read-only) · 127.0.0.1:35013 · ttl 15m (max 8h)' },
  { step: 2, cls: 't-dim', text: '# claude’s environment points at the proxy:' },
  { step: 2, text: 'PGHOST=127.0.0.1  PGPORT=35013  PGDATABASE=app' },
  { step: 2, text: 'PGPASSWORD=<per-run token>' },
  { step: 3, cls: 't-dim', text: '# what claude sends, as the run log records it:' },
  { step: 3, text: '[Q] SELECT count(*) FROM orders' },
  { step: 3, text: '[Q] SELECT status, count(*) FROM orders GROUP BY 1' },
  { step: 4, cls: 't-dim', text: '# claude exits' },
  { step: 4, cls: 't-ok', text: '╰ dbvalet  dropped dbvalet_mbaujwlfy3pvali4 · 2 queries · 9m 41s  (dbvalet log --last)' },
];

const DWELL_MS = 3200;
// The stamp lands (420ms) before the run counts as finished, so Pause can still catch it.
const STAMP_MS = 460;

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M2.5 8.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" />
    </svg>
  );
}

// Notches cut into the blank: [x, depth]. Same bitting as the master.
const BITTING: [number, number][] = [
  [122, 9], [146, 13], [170, 6], [194, 14], [218, 8], [242, 11],
];

function CutCopy({ runId }: { runId: number }) {
  return (
    <svg className="block h-auto w-full" viewBox="0 8 360 104" aria-hidden="true">
      {/* string from the bow to the tag's eyelet rim */}
      <path d="M51 66 C 58 98, 150 84, 180 101" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
      <g transform="rotate(-9 150 50)">
        <g stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round">
          <path
            d="M60 22 a28 28 0 1 0 0.01 0 Z M86 42 H98 V36 H104 V38 H262 L276 50 L262 62 H104 V64 H98 V58 H86 Z"
            fill="var(--brass-wash)"
            fillOpacity="0.55"
          />
          <path
            d="M60 22 a28 28 0 1 0 0.01 0 Z M86 42 H98 V36 H104 V38 H262 L276 50 L262 62 H104 V64 H98 V58 H86 Z"
            fill="url(#hatch)"
            stroke="none"
          />
          <circle cx="50" cy="50" r="9" fill="var(--paper)" />
          <path d="M110 55 H252 M110 58.5 H246" fill="none" strokeWidth="1" />
        </g>
        <g key={runId}>
          {BITTING.map(([x, d], i) => (
            <g key={x} className="notch" style={{ animationDelay: `${i * 110}ms` }}>
              <path d={`M${x - 9} 36.6 L${x} ${38 + d} L${x + 9} 36.6 Z`} fill="var(--paper)" />
              <path d={`M${x - 9} 38 L${x} ${38 + d} L${x + 9} 38`} fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

export function HeroTerminalDemo() {
  // Server render, no JS and reduced motion: the settled state, a finished run.
  // With motion, global.css shows step 1 until mount, so the run never visibly resets.
  const [step, setStep] = useState<Step>(4);
  const [mounted, setMounted] = useState(false);
  const [live, setLive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0);
  const [isReduced, setIsReduced] = useState(false);
  // First automatic start: step 1 is already on screen, so it is not inked in again (see global.css)
  const [quiet, setQuiet] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useRef(true);

  const start = (first = false) => {
    setQuiet(first);
    setRunId((r) => r + 1);
    setStep(1);
    setLive(true);
    setPaused(false);
    // Under reduced motion steps change only when the visitor asks.
    setPlaying(!reduced.current);
  };

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    reduced.current = mq.matches;
    setIsReduced(mq.matches);
    // A slow script: global.css already fell back to the finished run, so keep it rather than reset
    const stamp = document.querySelector('.hero-tag .stamp');
    const fellBack = !!stamp && getComputedStyle(stamp).visibility === 'visible';
    const autoplay = !mq.matches && !fellBack;
    setMounted(true);
    if (autoplay) setStep(1);
    let io: IntersectionObserver | undefined;
    if (autoplay) {
      const term = document.querySelector('.hero-term');
      if (term && typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io?.disconnect();
              start(true);
            }
          },
          { threshold: 0.4 },
        );
        io.observe(term);
      } else {
        start(true);
      }
    }
    const onChange = (e: MediaQueryListEvent) => {
      reduced.current = e.matches;
      setIsReduced(e.matches);
      if (e.matches) {
        setPlaying(false);
        setPaused(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing || reduced.current) return;
    const t =
      step === 4
        ? window.setTimeout(() => setPlaying(false), STAMP_MS)
        : window.setTimeout(() => setStep((s) => (s + 1) as Step), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [playing, step]);

  const pauseOnFocus = () => {
    if (playing) {
      setPlaying(false);
      setPaused(true);
    }
  };

  const select = (n: Step, focus = false) => {
    setPlaying(false);
    setPaused(false);
    setLive(true);
    setStep(n);
    if (focus) tabRefs.current[n - 1]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, n: Step) => {
    const last = STEPS.length as Step;
    const next: Record<string, Step> = {
      ArrowRight: n === last ? 1 : ((n + 1) as Step),
      ArrowLeft: n === 1 ? last : ((n - 1) as Step),
      Home: 1,
      End: last,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    select(next[e.key], true);
  };

  const done = !playing && !paused && step === 4;
  const toggle = () => {
    if (reduced.current) {
      if (step === 4) return start();
      setLive(true);
      setPlaying(false);
      setPaused(false);
      setStep((s) => (s + 1) as Step);
      return;
    }
    if (done) return start();
    setPaused(playing);
    setPlaying(!playing);
  };
  const transportLabel = isReduced
    ? step === 4
      ? 'Start over'
      : 'Next step'
    : done
      ? 'Run again'
      : playing
        ? 'Pause'
        : 'Play';
  const attrs = {
    'data-step': step,
    'data-live': live ? '' : undefined,
    'data-paused': paused ? '' : undefined,
    'data-mounted': mounted ? '' : undefined,
    'data-quiet': quiet ? '' : undefined,
  };
  // Ink-in order within a step: 50ms apart.
  const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

  return (
    <>
      <figure className="bench hero-tag" {...attrs}>
        <CutCopy runId={runId} />
        <div className="tag -mt-3 rotate-[1.25deg] sm:rotate-[2.5deg]">
          <span
            className="absolute -top-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-[2.5px] border-[var(--tag-ink)] bg-[var(--paper)] ring-1 ring-[var(--brass-wash)]"
            aria-hidden="true"
          />
          <div className="flex items-end justify-between gap-3 border-b-[2.5px] border-[var(--tag-ink)] px-5 pt-5 pb-2">
            <span className="display text-[2.75rem] leading-none">Reader</span>
            <span className="tag-key pb-1.5 text-right">Valet key · app</span>
          </div>
          <dl key={runId}>
            <div className="tag-row grid grid-cols-2 gap-3">
              <div>
                <dt className="tag-key">Holder</dt>
                <dd className="mono fill-in text-xl font-semibold" style={at(0)}>
                  claude
                </dd>
              </div>
              <div>
                <dt className="tag-key grid">
                  {/* both labels and values keep their space so the tag never changes height between steps */}
                  <span data-s="1" className={`[grid-area:1/1] ${step === 4 ? 'invisible' : ''}`} aria-hidden={step === 4 || undefined}>
                    Max run
                  </span>
                  <span data-s="4" className={`[grid-area:1/1] ${step === 4 ? '' : 'invisible'}`} aria-hidden={step !== 4 || undefined}>
                    Dropped after
                  </span>
                </dt>
                <dd className="mono tabular fill-in grid text-xl font-semibold" style={at(1)}>
                  <span data-s="1" className={`[grid-area:1/1] ${step === 4 ? 'invisible' : ''}`} aria-hidden={step === 4 || undefined}>
                    8h
                  </span>
                  <span data-s="4" className={`[grid-area:1/1] ${step === 4 ? '' : 'invisible'}`} aria-hidden={step !== 4 || undefined}>
                    9m 41s
                  </span>
                </dd>
              </div>
            </div>
            <div className="tag-row">
              <dt className="tag-key">Opens</dt>
              <dd className="mt-1.5 flex gap-2">
                <span className="door door-yes fill-in" style={at(2)}>
                  SELECT <Check />
                </span>
                <span className="door door-no fill-in" style={at(3)}>
                  <span className="sr-only">no </span>WRITE <Cross />
                </span>
                <span className="door door-no fill-in" style={at(4)}>
                  <span className="sr-only">no </span>ADMIN <Cross />
                </span>
              </dd>
            </div>
            <div className="tag-row">
              <dt className="tag-key">Token</dt>
              <dd className="mono grid text-[0.8125rem] tracking-[0.06em]">
                <span
                  data-s="1"
                  className={`[grid-area:1/1] text-[var(--tag-muted)] ${step >= 2 ? 'invisible' : ''}`}
                  aria-hidden={step >= 2 || undefined}
                >
                  not issued yet
                </span>
                <span data-s="2" className={`[grid-area:1/1] ${step >= 2 ? 'fill-in' : 'invisible'}`} aria-hidden={step < 2 || undefined}>
                  per-run · 127.0.0.1:35013
                </span>
              </dd>
            </div>
          </dl>
          <div className="flex min-h-[5.5rem] items-center justify-end px-4 pt-3.5 pb-3">
            {step === 4 && (
              <p data-s="4" className="stamp stamp-void">
                Void on exit
              </p>
            )}
          </div>
        </div>
        <figcaption className="mt-6 text-[0.8125rem] leading-snug text-[var(--muted)]">
          <span className="code-caps">Fig. 1b · </span>The cut copy: a temporary login that stops working at exit, or after 8 hours by default. Its password is kept valid 15 minutes ahead and moved forward every 5 minutes.
        </figcaption>
      </figure>

      <div className="bench hero-term term" {...attrs}>
        <div className="term-bar js-only">
          <div role="tablist" aria-label="Run steps" className="flex flex-wrap gap-1">
            {STEPS.map((s, i) => (
              <button
                key={s.n}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`run-tab-${s.n}`}
                aria-selected={step === s.n}
                aria-controls="run-panel"
                tabIndex={step === s.n ? 0 : -1}
                onClick={() => select(s.n)}
                onFocus={pauseOnFocus}
                onKeyDown={(e) => onKeyDown(e, s.n)}
                className="term-tab"
              >
                {s.n} {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-term"
            onClick={toggle}
          >
            {transportLabel}
          </button>
        </div>
        <div
          id="run-panel"
          role="tabpanel"
          aria-labelledby={`run-tab-${step}`}
          tabIndex={0}
          onFocus={pauseOnFocus}
        >
          <div className="term-body min-h-[14rem]">
            {LINES.map((l, i) => (
              <div
                key={`${runId}-${i}`}
                data-s={l.step}
                className={`${l.cls ?? ''} ${l.step === step ? 'fill-in' : ''} ${l.step > step ? 'invisible' : ''}`}
                style={at(i - LINES.findIndex((x) => x.step === step))}
                aria-hidden={l.step > step || undefined}
              >
                {/^[╭╰]/.test(l.text) ? statusParts(l.text) : l.text}
              </div>
            ))}
          </div>
          <p className="grid border-t border-[var(--term-rule)] px-4 py-2.5 text-[0.8125rem] leading-snug text-[var(--term-dim)]">
            {STEPS.map((s, i) => (
              <span
                key={s.n}
                data-s={s.n}
                className={`[grid-area:1/1] ${i + 1 === step ? '' : 'invisible'}`}
                aria-hidden={i + 1 !== step || undefined}
              >
                {s.caption} <span className="whitespace-nowrap">Simulated run.</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </>
  );
}
