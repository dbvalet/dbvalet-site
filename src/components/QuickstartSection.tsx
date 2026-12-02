import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Check, Copy, Play } from 'lucide-react';

interface Step {
  num: string;
  title: string;
  description: string;
  command: string;
  output?: string[];
  note?: string;
  isDoctor?: boolean;
}

const STEPS: Step[] = [
  {
    num: '01',
    title: 'Install dbvalet',
    description:
      'Install on macOS or Linux via Homebrew. Prebuilt SLSA-attested tarballs and cargo source builds are also available on GitHub Releases.',
    command: 'brew install dbvalet/tap/dbvalet',
    note: 'Or from source: cargo install --locked --git https://github.com/dbvalet/dbvalet',
  },
  {
    num: '02',
    title: 'Store your admin login in the OS keychain',
    description:
      'Save the admin connection string under a short name like app. Input is hidden and never written to your repository.',
    command: 'dbvalet login app',
    output: [
      'Admin connection string for `app`:',
      'Stored the admin login for `app` in the OS keychain.',
    ],
  },
  {
    num: '03',
    title: 'Prepare dbvalet_reader and check with doctor',
    description:
      'init creates the read-only group role, grants SELECT on public (plus default privileges), and writes dbvalet.toml. doctor verifies all 8 prerequisites.',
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
    num: '04',
    title: 'Run your agent and review the SQL log',
    description:
      'Commit dbvalet.toml, wrap your agent command, and inspect past runs locally whenever you want.',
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

export function QuickstartSection() {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [doctorRun, setDoctorRun] = useState(0);

  const handleCopy = async (command: string, index: number) => {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((curr) => (curr === index ? null : curr));
      }, 1600);
    } catch {
      // Ignore clipboard permission errors.
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="quickstart" className="border-t border-[var(--border-hairline)] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">06 / Quickstart</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Up and running in four commands.{' '}
              <span className="text-[var(--text-muted)]">
                Requires PostgreSQL 15 or later and a role with CREATEROLE.
              </span>
            </h2>
          </div>

          <div className="mt-12 space-y-4">
            {STEPS.map((step, index) => {
              const isCopied = copiedIndex === index;
              return (
                <div
                  key={step.num}
                  className="surface-panel specular-top grid grid-cols-1 gap-6 rounded-2xl p-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-8 items-center justify-center rounded-md border border-[var(--border-strong)] font-mono-code text-[11px] font-medium text-[var(--text-muted)]">
                        {step.num}
                      </span>
                      <h3 className="text-base font-medium text-[var(--text-primary)]">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                      {step.description}
                    </p>
                    {step.note && (
                      <p className="mt-3 font-mono-code text-xs text-[var(--text-muted)]">
                        {step.note}
                      </p>
                    )}
                    {step.isDoctor && (
                      <button
                        type="button"
                        onClick={() => setDoctorRun((r) => r + 1)}
                        className="press-tactile mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono-code text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-border)] cursor-pointer"
                      >
                        <Play className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        <span>Run 8 doctor checks</span>
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-7">
                    <div className="terminal-frame overflow-hidden rounded-xl">
                      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
                        <code className="overflow-x-auto font-mono-code text-[13px] text-white">
                          <span className="mr-2 select-none text-emerald-400">$</span>
                          {step.command}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(step.command, index)}
                          aria-label={isCopied ? 'Copied command' : `Copy ${step.command}`}
                          className="press-tactile inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono-code text-[11px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {step.output && (
                        <div
                          key={step.isDoctor ? `doc-${doctorRun}` : step.num}
                          className="overflow-x-auto px-4 py-3.5 font-mono-code text-[12px] leading-relaxed text-zinc-400"
                        >
                          {step.output.map((line, i) => {
                            if (line === '') {
                              return <div key={i} className="h-2" />;
                            }
                            if (line.startsWith('ok   ')) {
                              return (
                                <motion.div
                                  key={`${doctorRun}-${i}`}
                                  initial={doctorRun > 0 ? { opacity: 0, x: -6 } : false}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    duration: 0.18,
                                    delay: doctorRun > 0 ? i * 0.05 : 0,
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
                                className={
                                  line.startsWith('$ ') ? 'text-zinc-200' : 'text-zinc-400'
                                }
                              >
                                {line}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
