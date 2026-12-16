import { useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  EyeOff,
  FileCode2,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ClaudeIcon, CodexIcon, GrokBuildIcon } from './EcosystemIcons';
import { useCopy } from '../lib/useCopy';
import { SpotlightCard } from './SpotlightCard';

interface RunEntry {
  id: string;
  agent: 'claude' | 'codex' | 'grok';
  label: string;
  db: string;
  role: 'reader' | 'writer';
  started: string;
  ttl: string;
  queries: Array<{ ts: string; sql: string; redacted?: boolean }>;
}

const RUNS: RunEntry[] = [
  {
    id: 'scpoghtauhiujcuq',
    agent: 'claude',
    label: 'Claude Code',
    db: 'app',
    role: 'reader',
    started: '14:08:19Z',
    ttl: '480m max',
    queries: [
      { ts: '14:08:19Z', sql: 'SELECT count(*) FROM orders;' },
      { ts: '14:08:21Z', sql: 'SELECT status, count(*) FROM orders GROUP BY 1;' },
      {
        ts: '14:08:26Z',
        sql: "SET app.session_token = '[REDACTED]';",
        redacted: true,
      },
    ],
  },
  {
    id: 'm7kq2v9n4x8p1r3b',
    agent: 'codex',
    label: 'Codex',
    db: 'staging',
    role: 'writer',
    started: '13:42:05Z',
    ttl: '120m max',
    queries: [
      { ts: '13:42:08Z', sql: 'CREATE TABLE tmp_backfill (id bigint primary key);' },
      { ts: '13:42:11Z', sql: 'INSERT INTO tmp_backfill SELECT id FROM orders LIMIT 50;' },
    ],
  },
  {
    id: 'r9w4x2t7c5h8n1q6',
    agent: 'grok',
    label: 'Grok Build',
    db: 'app',
    role: 'reader',
    started: '12:15:44Z',
    ttl: '240m max',
    queries: [
      {
        ts: '12:15:46Z',
        sql: 'SELECT table_name FROM information_schema.tables WHERE table_schema = $1;',
      },
      { ts: '12:15:49Z', sql: 'EXPLAIN ANALYZE SELECT * FROM invoices WHERE paid = false;' },
    ],
  },
];

interface SignalSpec {
  id: string;
  keycap: string;
  exitCode: string;
  behavior: string;
}

const SIGNALS: SignalSpec[] = [
  {
    id: 'sigint1',
    keycap: 'Ctrl-C',
    exitCode: 'child code',
    behavior: 'Reaches the agent directly; dbvalet waits cleanly for exit, then drops the login.',
  },
  {
    id: 'sigint2',
    keycap: '2× Ctrl-C',
    exitCode: '130',
    behavior: 'Forwards SIGTERM to the child, waits up to 5 seconds, then tears down and exits 130.',
  },
  {
    id: 'sigterm',
    keycap: 'SIGTERM',
    exitCode: '143',
    behavior: 'Forwards to the agent for supervisors & scripts; tears down after exit or 5s grace.',
  },
  {
    id: 'sighup',
    keycap: 'SIGHUP',
    exitCode: '129',
    behavior: 'Terminal hangup forwards to the child, ends sessions, drops login, and exits 129.',
  },
  {
    id: 'sigkill',
    keycap: 'SIGKILL',
    exitCode: 'gc sweep',
    behavior: 'Proxy dies immediately, password expires in <=15m, and dbvalet gc sweeps the role.',
  },
  {
    id: 'maxttl',
    keycap: 'max_ttl',
    exitCode: 'cut off',
    behavior: 'Proxy closes and login drops at the cap; child keeps running without DB access.',
  },
];

const ATTEST_CMD = 'gh attestation verify dbvalet-*.tar.xz -R dbvalet/dbvalet';
const TARGETS = ['macOS arm64', 'macOS x86_64', 'Linux arm64', 'Linux x86_64'];
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function RunAgentIcon({ agent }: { agent: RunEntry['agent'] }) {
  if (agent === 'claude') return <ClaudeIcon className="h-3.5 w-3.5 shrink-0" />;
  if (agent === 'codex') return <CodexIcon className="h-3.5 w-3.5 shrink-0" />;
  return <GrokBuildIcon className="h-3.5 w-3.5 shrink-0" />;
}

export function FeatureBento() {
  const [selectedRunId, setSelectedRunId] = useState(RUNS[0].id);
  const [noSqlLog, setNoSqlLog] = useState(false);
  const [selectedSignalId, setSelectedSignalId] = useState(SIGNALS[0].id);
  const { state: attestState, shortcut, status, copy } = useCopy();
  const attestRef = useRef<HTMLElement>(null);
  const copiedAttest = attestState === 'copied';

  const activeRun = RUNS.find((r) => r.id === selectedRunId) ?? RUNS[0];
  const activeSignal = SIGNALS.find((s) => s.id === selectedSignalId) ?? SIGNALS[0];

  const copyAttest = () => copy(ATTEST_CMD, attestRef.current);

  return (
    <MotionConfig reducedMotion="user">
      <section id="capabilities" className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">04 / Built for real workflows</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Audited, signal-safe, and attested.{' '}
              <span className="text-[var(--text-muted)]">
                Every run leaves a redacted local trail, hands back created tables on exit, and ships with SLSA provenance.
              </span>
            </h2>
          </div>

          {/* Asymmetric 12-col Feature Bento */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Tile 1 (Span 7): Interactive dbvalet log Run Audit Inspector */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-medium text-[var(--text-primary)]">
                        Local SQL audit log &amp; redaction
                      </h3>
                      <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--accent-bright)]">
                        dbvalet log
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Stored under ~/.local/state/dbvalet/runs/. Tokens and passwords scrub to [REDACTED].
                    </p>
                  </div>

                  {/* Live --no-sql-log toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={noSqlLog}
                    onClick={() => setNoSqlLog((v) => !v)}
                    className={`press-tactile inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      noSqlLog
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-bright)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                    <span>--no-sql-log</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        noSqlLog ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                      }`}
                    />
                  </button>
                </div>

                {/* Run selector strip */}
                <div
                  role="tablist"
                  aria-label="Recent runs"
                  className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3"
                >
                  {RUNS.map((run) => {
                    const selected = run.id === activeRun.id;
                    return (
                      <button
                        key={run.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedRunId(run.id)}
                        className={`press-tactile flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-border)] bg-[var(--bg-canvas)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]/55 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                            <RunAgentIcon agent={run.agent} />
                            <span>{run.label}</span>
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono-code text-[9.5px] ${
                              run.role === 'writer'
                                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                                : 'bg-[var(--accent-soft)] text-[var(--accent-bright)]'
                            }`}
                          >
                            {run.role}
                          </span>
                        </div>
                        <span className="mt-1 font-mono-code text-[10px] text-[var(--text-muted)]">
                          {run.db} · {run.started}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Statement log pane */}
                <div className="mt-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-terminal)] p-4 font-mono-code text-[11.5px] leading-relaxed text-zinc-300">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2.5 text-[10.5px] text-zinc-500">
                    <span>run_id: {activeRun.id}</span>
                    <span>
                      db: {activeRun.db} · {activeRun.ttl} · sql_log:{' '}
                      <span className={noSqlLog ? 'text-amber-300' : 'text-emerald-400'}>
                        {noSqlLog ? 'disabled' : 'enabled'}
                      </span>
                    </span>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    {noSqlLog ? (
                      <motion.div
                        key="nosql"
                        initial={{ opacity: 0, filter: 'blur(2px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(2px)' }}
                        transition={{ duration: 0.18, ease: EASE_OUT }}
                        className="py-5 text-center text-xs text-zinc-400"
                      >
                        <span className="rounded-md border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-amber-300">
                          --no-sql-log active
                        </span>
                        <p className="mt-2.5 text-[11px] text-zinc-500">
                          Statement text and command arguments are kept off disk. Only run metadata is stored.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={activeRun.id}
                        initial={{ opacity: 0, filter: 'blur(2px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(2px)' }}
                        transition={{ duration: 0.18, ease: EASE_OUT }}
                        className="mt-3 space-y-2"
                      >
                        {activeRun.queries.map((q, idx) => (
                          <div key={idx} className="flex items-start gap-2 break-all sm:break-normal">
                            <span className="shrink-0 text-zinc-500">{q.ts}</span>
                            <span className="shrink-0 text-emerald-400">[Q]</span>
                            <span className={q.redacted ? 'text-amber-200' : 'text-zinc-200'}>
                              {q.sql}
                            </span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </SpotlightCard>

            {/* Tile 2 (Span 5): Multi-DB & REASSIGN OWNED handoff */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    Multi-DB &amp; ownership handoff
                  </h3>
                  <FileCode2 className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  Target multiple databases with --db and --role. Tables created during a write run are reassigned to the group role before DROP ROLE.
                </p>

                {/* Mini visual pipeline */}
                <div className="mt-5 space-y-2.5">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <div className="flex items-center justify-between font-mono-code text-[11px]">
                      <span className="text-[var(--text-muted)]">1. Write run creates table</span>
                      <span className="text-[var(--warn)]">--db staging --role writer</span>
                    </div>
                    <div className="mt-1.5 font-mono-code text-xs text-[var(--text-primary)]">
                      tmp_backfill <span className="text-[var(--text-muted)]">owned by</span>{' '}
                      dbvalet_m7kq...
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <ArrowRight
                      className="h-3.5 w-3.5 rotate-90 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5">
                    <div className="flex items-center justify-between font-mono-code text-[11px]">
                      <span className="text-[var(--accent-bright)]">2. Teardown reassigns</span>
                      <span className="text-[var(--accent-bright)]">automatic</span>
                    </div>
                    <div className="mt-1.5 font-mono-code text-[11.5px] text-[var(--text-primary)]">
                      REASSIGN OWNED TO app_writer
                      <br />
                      DROP ROLE dbvalet_m7kq...
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--border-hairline)] pt-3.5 font-mono-code text-[11px] text-[var(--text-muted)]">
                Zero orphaned tables · clean role teardown every time
              </div>
            </SpotlightCard>

            {/* Tile 3 (Span 6): Tactile Signal & Exit-Code Matrix */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    Predictable signal &amp; exit handling
                  </h3>
                  <Terminal className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  Click any signal to inspect how dbvalet forwards interrupts, waits for cleanup, and returns exit codes.
                </p>

                <div
                  role="tablist"
                  aria-label="Signal behaviors"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {SIGNALS.map((sig) => {
                    const selected = sig.id === activeSignal.id;
                    return (
                      <button
                        key={sig.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedSignalId(sig.id)}
                        className={`keycap press-tactile rounded-lg px-3 py-1.5 font-mono-code text-[11px] font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-border)] text-[var(--accent-bright)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {sig.keycap}
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.div
                key={activeSignal.id}
                initial={{ opacity: 0.45, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="mt-4 flex items-start justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
              >
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeSignal.behavior}
                </p>
                <span className="shrink-0 rounded-md bg-[var(--bg-surface-2)] px-2 py-1 font-mono-code text-[11px] font-medium text-[var(--text-primary)]">
                  exit {activeSignal.exitCode}
                </span>
              </motion.div>
            </SpotlightCard>

            {/* Tile 4 (Span 6): Supply-Chain SLSA Attestation & Native Rust Core */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    Attested Rust binaries, zero telemetry
                  </h3>
                  <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  Compiled with unsafe_code = &quot;forbid&quot; and signed via GitHub SLSA build provenance on every tagged release.
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {TARGETS.map((target) => (
                    <span
                      key={target}
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-secondary)]"
                    >
                      {target}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[var(--bg-terminal)] px-3.5 py-2.5">
                <code ref={attestRef} className="overflow-x-auto font-mono-code text-[11.5px] text-zinc-200">
                  <span className="mr-2 select-none text-emerald-400">$</span>
                  {ATTEST_CMD}
                </code>
                <button
                  type="button"
                  onClick={copyAttest}
                  aria-label={copiedAttest ? 'Copied verify command' : 'Copy verify command'}
                  className="press-tactile inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono-code text-[10.5px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                >
                  {copiedAttest ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : attestState === 'manual' ? (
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
            </SpotlightCard>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
