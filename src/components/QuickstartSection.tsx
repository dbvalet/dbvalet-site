import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useInView } from 'motion/react';
import { Check, Copy, Play } from 'lucide-react';
import { useCopy } from '../lib/useCopy';
import { SpotlightCard } from './SpotlightCard';

interface Step {
  id: string;
  num: string;
  title: string;
  description: string;
  command: string;
  output: string[];
  isDoctor?: boolean;
}

const STEPS: Step[] = [
  {
    id: 'login',
    num: '01',
    title: 'Store admin login in the OS keychain',
    description:
      'Save your admin connection string under a short name like app. Input is hidden and never touches your repository.',
    command: 'dbvalet login app',
    output: [
      'Admin connection string for `app`:',
      'Stored the admin login for `app` in the OS keychain.',
    ],
  },
  {
    id: 'doctor',
    num: '02',
    title: 'Create dbvalet_reader and verify 8 checks',
    description:
      'init grants SELECT on public (plus default privileges) and writes dbvalet.toml. doctor checks all 8 prerequisites.',
    command: 'dbvalet init app && dbvalet doctor app',
    isDoctor: true,
    output: [
      'ok   the keychain holds an admin login for `app`',
      'ok   `app_admin` connects to db.example.test:5432/app',
      'ok   TLS verify-full using the OS trust store',
      'ok   PostgreSQL 17.12 is 15 or later',
      'ok   `app_admin` has CREATEROLE',
      'ok   `app_admin` can end the sessions of logins it creates',
      'ok   role `reader` (`dbvalet_reader`) has no dangerous attributes',
      'ok   `app_admin` holds ADMIN on role `reader` (`dbvalet_reader`)',
    ],
  },
  {
    id: 'run',
    num: '03',
    title: 'Commit dbvalet.toml, run, and inspect logs',
    description:
      'Wrap Claude Code, Codex, Grok Build, or psql. Review past runs anytime with dbvalet log or sweep leftovers with dbvalet gc.',
    command: 'dbvalet run -- claude',
    output: [
      '$ dbvalet log',
      "2026-11-30T11:01:16Z  scpoghtauhiujcuq  app  reader  psql -c 'SELECT count(*) FROM orders'",
      '',
      '$ dbvalet gc',
      '`app`: dropped the leftover login `dbvalet_f3oxlbbh7hr266nv`',
    ],
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING = { type: 'spring' as const, stiffness: 680, damping: 44 };

export function QuickstartSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });

  // Default to Step 02 (the 8 doctor checks) so visitors immediately see the real output & scroll cascade
  const [activeId, setActiveId] = useState<string>('doctor');
  const { state: copyState, shortcut, status, copy, reset: resetCopy } = useCopy();
  const commandRef = useRef<HTMLElement>(null);
  const copied = copyState === 'copied';
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    if (inView && replayNonce === 0) {
      setReplayNonce(1);
    }
  }, [inView, replayNonce]);

  const active = STEPS.find((s) => s.id === activeId) ?? STEPS[1];

  const selectStep = (id: string) => {
    setActiveId(id);
    resetCopy();
    setReplayNonce((n) => n + 1);
  };

  const handleCopy = () => copy(active.command, commandRef.current);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="quickstart"
        className="border-t border-[var(--border-hairline)] py-20 sm:py-26"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">03 / Quickstart</p>
              <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Three steps after install.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-pretty text-[var(--text-muted)]">
                Requires PostgreSQL 15 or later and a role with CREATEROLE.
              </p>
            </div>

            <span className="font-mono-code text-xs text-[var(--text-muted)]">
              Install: <code className="text-[var(--text-primary)]">brew install dbvalet/tap/dbvalet</code>
            </span>
          </div>

          {/* Compact 2-column stepper: Left steps, Right focused live console */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              role="tablist"
              aria-label="Quickstart steps"
              className="flex flex-col gap-3 lg:col-span-5"
            >
              {STEPS.map((step) => {
                const isSelected = step.id === active.id;
                return (
                  <SpotlightCard
                    key={step.id}
                    className={`rounded-2xl border transition-colors ${
                      isSelected
                        ? 'border-[var(--accent-border)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => selectStep(step.id)}
                      className="press-tactile relative block w-full p-5 text-left cursor-pointer"
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="quickstart-active-bar"
                          transition={SPRING}
                          className="absolute top-4 bottom-4 left-0 w-[3px] rounded-r-full bg-[var(--accent)]"
                        />
                      )}
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-7 items-center justify-center rounded-md border border-[var(--border-strong)] font-mono-code text-[11px] font-medium text-[var(--text-muted)]">
                          {step.num}
                        </span>
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {step.title}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                        {step.description}
                      </p>
                    </button>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Right: Focused live console */}
            <div className="terminal-frame flex flex-col justify-between overflow-hidden rounded-2xl lg:col-span-7">
              <div>
                <div
                  className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5"
                  style={{ backgroundColor: 'var(--bg-terminal-bar)' }}
                >
                  <code ref={commandRef} className="overflow-x-auto font-mono-code text-[13px] text-white">
                    <span className="mr-2 select-none text-emerald-400">$</span>
                    {active.command}
                  </code>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {active.isDoctor && (
                      <button
                        type="button"
                        onClick={() => setReplayNonce((n) => n + 1)}
                        className="press-tactile inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono-code text-[11px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                      >
                        <Play className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        <span>Run simulation</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={copied ? 'Copied command' : `Copy ${active.command}`}
                      className="press-tactile inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono-code text-[11px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : copyState === 'manual' ? (
                        <span>Press {shortcut}</span>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <span role="status" className="sr-only">{status}</span>
                  </div>
                </div>

                <div className="min-h-[250px] overflow-x-auto p-5 font-mono-code text-[12px] leading-relaxed text-zinc-400 sm:p-6">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${active.id}-${replayNonce}`}
                      initial={replayNonce > 0 ? { opacity: 0, filter: 'blur(2px)' } : false}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className="space-y-1.5"
                    >
                      {active.output.map((line, i) => {
                        if (line === '') return <div key={i} className="h-2" />;
                        if (line.startsWith('ok   ')) {
                          return (
                            <motion.div
                              key={`${replayNonce}-${i}`}
                              initial={replayNonce > 0 ? { opacity: 0, x: -6 } : false}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.18,
                                delay: replayNonce > 0 ? i * 0.048 : 0,
                                ease: EASE_OUT,
                              }}
                              className="flex items-start gap-2"
                            >
                              <span className="shrink-0 font-semibold text-emerald-400">ok</span>
                              <span className="text-zinc-300">{line.slice(5)}</span>
                            </motion.div>
                          );
                        }
                        return (
                          <div
                            key={i}
                            className={line.startsWith('$ ') ? 'text-zinc-200' : 'text-zinc-400'}
                          >
                            {line}
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-white/[0.02] px-5 py-3 font-mono-code text-[11px] text-zinc-400 sm:px-6">
                <span>Step {active.num} of 03</span>
                <span>
                  Also available via{' '}
                  <a
                    href="https://github.com/dbvalet/dbvalet/releases/tag/v0.1.0"
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-300 underline decoration-white/25 underline-offset-4 hover:text-white"
                  >
                    GitHub Releases
                  </a>{' '}
                  or cargo
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
