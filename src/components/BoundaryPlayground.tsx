import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Ban,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Skull,
  Terminal,
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface TraceLine {
  kind: 'cmd' | 'dim' | 'out' | 'err' | 'ok';
  text: string;
}

interface Scenario {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  icon: 'delete' | 'password' | 'kill';
  verdictTitle: string;
  verdictDetail: string;
  lines: TraceLine[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'delete',
    tag: 'MISHAP 01',
    title: 'Agent runs DELETE FROM orders',
    subtitle: 'Even after disabling default_transaction_read_only',
    icon: 'delete',
    verdictTitle: 'PostgreSQL itself blocks the write',
    verdictDetail:
      'dbvalet does not rely on fragile SQL regex filters. The proxy logs the query, and PostgreSQL grants on dbvalet_reader reject the mutation.',
    lines: [
      { kind: 'dim', text: '# agent tries a destructive query on the default reader role:' },
      { kind: 'cmd', text: "psql -c 'DELETE FROM orders WHERE created_at < now();'" },
      { kind: 'err', text: 'ERROR:  cannot execute DELETE in a read-only transaction (SQLSTATE 25006)' },
      { kind: 'dim', text: '# agent explicitly turns read-only off and retries:' },
      {
        kind: 'cmd',
        text: "psql -c 'SET default_transaction_read_only = off; DELETE FROM orders;'",
      },
      { kind: 'err', text: 'ERROR:  permission denied for table orders (SQLSTATE 42501)' },
      { kind: 'ok', text: 'statement recorded in runs/7k2m9x4p1q8n5r3v · 0 rows touched' },
    ],
  },
  {
    id: 'password',
    tag: 'MISHAP 02',
    title: 'Agent tries ALTER ROLE PASSWORD',
    subtitle: 'Attempting to bypass the proxy directly',
    icon: 'password',
    verdictTitle: 'Temporary role still dies on exit or max_ttl',
    verdictDetail:
      'Honest ADR-0002 limit: Postgres lets any login change its own password. When the run ends, dbvalet terminates direct sessions and drops the role anyway. Use pg_hba.conf / firewall rules for network isolation.',
    lines: [
      { kind: 'dim', text: '# agent resets its own temporary login password through the proxy:' },
      { kind: 'cmd', text: "psql -c \"ALTER ROLE CURRENT_USER PASSWORD 'bypass_pw';\"" },
      { kind: 'out', text: 'ALTER ROLE   # logged locally as ALTER ROLE CURRENT_USER PASSWORD [REDACTED]' },
      { kind: 'dim', text: '# command exits (or reaches max_ttl_minutes):' },
      { kind: 'ok', text: 'dbvalet -> pg_terminate_backend() kills all direct + proxied sessions' },
      { kind: 'ok', text: 'dbvalet -> DROP ROLE dbvalet_7k2m9x4p1q8n5r3v' },
      { kind: 'err', text: 'direct retry -> FATAL: role "dbvalet_7k2m9x4p1q8n5r3v" does not exist' },
    ],
  },
  {
    id: 'kill',
    tag: 'MISHAP 03',
    title: 'dbvalet crashes or gets SIGKILL',
    subtitle: 'Abrupt termination mid-session',
    icon: 'kill',
    verdictTitle: 'Password self-expires, ledger sweeps role',
    verdictDetail:
      'The loopback proxy closes immediately, the temporary login expires within 15 minutes on its own, and dbvalet gc (or your next run) drops it cleanly.',
    lines: [
      { kind: 'dim', text: '# force-killing dbvalet while Claude is still running:' },
      { kind: 'cmd', text: 'kill -9 $(pgrep dbvalet)' },
      { kind: 'out', text: 'proxy socket 127.0.0.1:54321 closed immediately by kernel' },
      { kind: 'out', text: 'role `dbvalet_f3oxlbbh7hr266nv` VALID UNTIL reaches +15m -> login expired' },
      { kind: 'dim', text: '# later, `dbvalet gc` or your next `dbvalet run` reads the flock ledger:' },
      { kind: 'cmd', text: 'dbvalet gc' },
      { kind: 'ok', text: '`app`: dropped the leftover login `dbvalet_f3oxlbbh7hr266nv`' },
    ],
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING = { type: 'spring' as const, stiffness: 680, damping: 44 };

function ScenarioIcon({ kind, active }: { kind: Scenario['icon']; active: boolean }) {
  const cls = `h-4 w-4 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`;
  if (kind === 'delete') return <Ban className={cls} aria-hidden="true" />;
  if (kind === 'password') return <KeyRound className={cls} aria-hidden="true" />;
  return <Skull className={cls} aria-hidden="true" />;
}

export function BoundaryPlayground() {
  const [selectedId, setSelectedId] = useState(SCENARIOS[0].id);
  const [runNonce, setRunNonce] = useState(0);

  const activeIndex = Math.max(
    0,
    SCENARIOS.findIndex((s) => s.id === selectedId)
  );
  const active = SCENARIOS[activeIndex];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setRunNonce((n) => n + 1);
  };

  const handleKeyDown = (event: React.KeyboardEvent, idx: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      handleSelect(SCENARIOS[(idx + 1) % SCENARIOS.length].id);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      handleSelect(SCENARIOS[(idx - 1 + SCENARIOS.length) % SCENARIOS.length].id);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="playground" className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">02 / Try to break it</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Test what happens when things go wrong.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-pretty text-[var(--text-muted)]">
              Pick a real mishap to inspect the exact terminal and PostgreSQL response.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left selector rail */}
            <div
              role="tablist"
              aria-label="Failure scenarios"
              className="flex flex-col gap-3 lg:col-span-5"
            >
              {SCENARIOS.map((item, idx) => {
                const isActive = item.id === active.id;
                return (
                  <SpotlightCard
                    key={item.id}
                    className={`rounded-2xl border transition-colors ${
                      isActive
                        ? 'border-[var(--accent-border)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelect(item.id)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className="press-tactile relative block w-full p-5 text-left cursor-pointer"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="playground-active-bar"
                          transition={SPRING}
                          className="absolute top-4 bottom-4 left-0 w-[3px] rounded-r-full bg-[var(--accent)]"
                        />
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                          {item.tag}
                        </span>
                        <ScenarioIcon kind={item.icon} active={isActive} />
                      </div>
                      <div className="mt-2 text-base font-medium text-[var(--text-primary)]">
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {item.subtitle}
                      </p>
                    </button>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Right live simulation console */}
            <div className="terminal-frame flex flex-col justify-between overflow-hidden rounded-2xl lg:col-span-7">
              <div>
                <div
                  className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5"
                  style={{ backgroundColor: 'var(--bg-terminal-bar)' }}
                >
                  <div className="flex items-center gap-2 font-mono-code text-xs text-zinc-300">
                    <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{active.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRunNonce((n) => n + 1)}
                    className="press-tactile inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono-code text-[11px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>

                <div className="min-h-[262px] p-5 font-mono-code text-[12px] leading-relaxed sm:p-6 sm:text-[12.5px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${active.id}-${runNonce}`}
                      initial={runNonce > 0 ? { opacity: 0, filter: 'blur(2px)' } : false}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className="space-y-2"
                    >
                      {active.lines.map((line, i) => (
                        <motion.div
                          key={`${active.id}-${runNonce}-${i}`}
                          initial={runNonce > 0 ? { opacity: 0, y: 5 } : false}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: runNonce > 0 ? Math.min(i * 0.055, 0.34) : 0,
                            ease: EASE_OUT,
                          }}
                          className="break-all sm:break-normal"
                        >
                          {line.kind === 'cmd' && (
                            <div className="flex items-start gap-2">
                              <span className="select-none text-emerald-400">$</span>
                              <span className="font-medium text-white">{line.text}</span>
                            </div>
                          )}
                          {line.kind === 'dim' && (
                            <div className="text-zinc-400">{line.text}</div>
                          )}
                          {line.kind === 'out' && (
                            <div className="pl-4 text-zinc-300">{line.text}</div>
                          )}
                          {line.kind === 'err' && (
                            <div className="rounded-md bg-red-500/10 px-2.5 py-1 text-red-300 ring-1 ring-red-400/20">
                              {line.text}
                            </div>
                          )}
                          {line.kind === 'ok' && (
                            <div className="mt-1 flex items-center gap-2 text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{line.text}</span>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Verdict footer bar */}
              <div className="border-t border-white/10 bg-emerald-500/[0.04] px-5 py-4 sm:px-6">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-medium text-white">{active.verdictTitle}</div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {active.verdictDetail}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
