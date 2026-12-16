import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useInView } from 'motion/react';
import { AlertTriangle, RotateCcw, ShieldCheck } from 'lucide-react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function LeakStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    if (inView && replayCount === 0) {
      setReplayCount(1);
    }
  }, [inView, replayCount]);

  const shouldAnimate = replayCount > 0;

  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">01 / Why a valet key</p>
              <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                An agent only has to print its environment once.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-pretty text-[var(--text-muted)]">
                One debug command, stack trace, or tool log puts your real database password in a transcript forever.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className="press-tactile inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-mono-code text-xs text-[var(--text-primary)] hover:border-[var(--accent-border)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Replay `env | grep DATABASE`</span>
            </button>
          </div>

          <div key={replayCount} className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Left: Without dbvalet */}
            <motion.div
              initial={shouldAnimate ? { opacity: 0.78, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="terminal-frame overflow-hidden rounded-2xl"
              style={{
                boxShadow:
                  '0 24px 60px -28px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(248, 113, 113, 0.26)',
              }}
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-red-950/30 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
                  <span className="text-sm font-medium text-white">Without dbvalet</span>
                </div>
                <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-red-300 ring-1 ring-red-400/25">
                  master key exposed
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono-code text-xs text-zinc-400">
                  <div className="text-zinc-400"># Agent checks why migration failed:</div>
                  <div className="mt-2 flex items-center gap-2 text-zinc-200">
                    <span className="text-red-400">$</span>
                    <span>env | grep DATABASE_URL</span>
                  </div>

                  <motion.div
                    initial={shouldAnimate ? { opacity: 0, y: 5 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: shouldAnimate ? 0.12 : 0,
                      ease: EASE_OUT,
                    }}
                    className="mt-3 break-all rounded-xl border border-red-500/30 bg-red-950/35 p-3.5 text-[12px] leading-relaxed"
                  >
                    <span className="text-zinc-400">DATABASE_URL=postgresql://</span>
                    <span className="rounded bg-red-500/25 px-1 py-0.5 font-semibold text-red-200">
                      app_admin:prod_9xK2mP7vQ4
                    </span>
                    <span className="text-zinc-400">@db.acme.io:5432/app</span>
                  </motion.div>
                </div>

                <div className="mt-5 space-y-2">
                  {[
                    'Saved verbatim in local session transcript',
                    'Sent upstream to model provider tool logs',
                    'Full admin password stays valid until manually rotated',
                  ].map((item, idx) => (
                    <motion.div
                      key={item}
                      initial={shouldAnimate ? { opacity: 0, x: -6 } : false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: shouldAnimate ? 0.2 + idx * 0.055 : 0,
                        ease: EASE_OUT,
                      }}
                      className="flex items-center gap-2.5 text-xs text-zinc-300"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                      <span>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right: With dbvalet */}
            <motion.div
              initial={shouldAnimate ? { opacity: 0.78, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: shouldAnimate ? 0.08 : 0, ease: EASE_OUT }}
              className="terminal-frame overflow-hidden rounded-2xl"
              style={{
                boxShadow:
                  '0 24px 60px -28px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(16, 185, 129, 0.32)',
              }}
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-emerald-950/30 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-sm font-medium text-white">With dbvalet</span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                  disposable token only
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono-code text-xs text-zinc-400">
                  <div className="text-zinc-400"># Same command inside `dbvalet run -- claude`:</div>
                  <div className="mt-2 flex items-center gap-2 text-zinc-200">
                    <span className="text-emerald-400">$</span>
                    <span>env | grep DATABASE_URL</span>
                  </div>

                  <motion.div
                    initial={shouldAnimate ? { opacity: 0, y: 5 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: shouldAnimate ? 0.18 : 0,
                      ease: EASE_OUT,
                    }}
                    className="mt-3 break-all rounded-xl border border-emerald-500/30 bg-emerald-950/25 p-3.5 text-[12px] leading-relaxed"
                  >
                    <span className="text-zinc-400">
                      DATABASE_URL=postgresql://dbvalet_7k2m9x4p1q8n5r3v:
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1 py-0.5 font-semibold text-emerald-200">
                      vlt_run_9f3c4a2e
                    </span>
                    <span className="text-zinc-400">@</span>
                    <span className="text-emerald-300">127.0.0.1:54321</span>
                    <span className="text-zinc-400">/app</span>
                  </motion.div>
                </div>

                <div className="mt-5 space-y-2">
                  {[
                    'Token only works on 127.0.0.1 for this single run',
                    'Proxy closes and login is dropped the instant Claude exits',
                    'Real admin password never leaves your OS keychain',
                  ].map((item, idx) => (
                    <motion.div
                      key={item}
                      initial={shouldAnimate ? { opacity: 0, x: -6 } : false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: shouldAnimate ? 0.26 + idx * 0.055 : 0,
                        ease: EASE_OUT,
                      }}
                      className="flex items-center gap-2.5 text-xs text-zinc-300"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
