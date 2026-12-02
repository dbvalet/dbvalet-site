import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Database, KeyRound, Lock, Radio, Terminal } from 'lucide-react';

type WireId = 'token' | 'tls' | 'ddl';

interface WireInfo {
  id: WireId;
  label: string;
  summary: string;
  spec: string;
}

const WIRES: WireInfo[] = [
  {
    id: 'token',
    label: 'Loopback token',
    summary:
      'Child connects to 127.0.0.1 with a random per-run token. Inherited PG* variables and DATABASE_URL are stripped first.',
    spec: '127.0.0.1 · single-run token only',
  },
  {
    id: 'tls',
    label: 'TLS verify-full',
    summary:
      'Proxy authenticates upstream as the temporary dbvalet_<id> login over verified TLS using the OS trust store or ?sslrootcert=.',
    spec: 'PostgreSQL 15-19 · verify-full',
  },
  {
    id: 'ddl',
    label: 'Keychain DDL',
    summary:
      'Admin login stays inside dbvalet solely to run CREATE ROLE, roll VALID UNTIL, terminate sessions, and DROP ROLE. It never enters child env.',
    spec: 'macOS Keychain / Linux Secret Service',
  },
];

const LIFECYCLE_FACTS = [
  {
    code: '15m TTL',
    title: 'Rolling password expiration',
    body: 'Every temporary login expires 15 minutes ahead and rolls forward every 5 minutes, capped by max_ttl_minutes (8 hours by default).',
  },
  {
    code: 'SIGNAL SAFE',
    title: 'Clean teardown on exit or Ctrl-C',
    body: 'SIGINT, SIGTERM, and SIGHUP forward cleanly to the child. Once it exits (or after a 5-second grace window), dbvalet drops the login.',
  },
  {
    code: 'dbvalet gc',
    title: 'Crash sweep via flock ledger',
    body: 'If your laptop reboots or dbvalet gets SIGKILL, the local ledger tracks the role so dbvalet gc or your next run sweeps it.',
  },
];

const SPRING = { type: 'spring' as const, stiffness: 680, damping: 44 };

export function ArchitectureRail() {
  const [activeWire, setActiveWire] = useState<WireId>('token');
  const wire = WIRES.find((w) => w.id === activeWire) ?? WIRES[0];

  return (
    <MotionConfig reducedMotion="user">
      <section id="how-it-works" className="border-t border-[var(--border-hairline)] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">03 / How the boundary works</p>
              <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Three hops, one hard wall.{' '}
                <span className="text-[var(--text-muted)]">
                  The master key stays behind the loopback proxy and never crosses into the agent process.
                </span>
              </h2>
            </div>

            {/* Wire inspector selector */}
            <div
              role="tablist"
              aria-label="Inspect architecture wire"
              className="flex shrink-0 flex-wrap items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
            >
              {WIRES.map((item) => {
                const selected = item.id === activeWire;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveWire(item.id)}
                    className={`press-tactile relative whitespace-nowrap rounded-lg px-3 py-1.5 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      selected
                        ? 'text-[var(--cta-text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="wire-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[var(--cta-bg)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Signal-Flow Diagram */}
          <div className="surface-panel specular-top subtle-dot-grid mt-10 overflow-hidden rounded-2xl p-6 sm:p-8">
            <div className="relative grid grid-cols-1 items-center gap-5 lg:grid-cols-11 lg:gap-0">
              {/* Node 1: Agent */}
              <div
                className={`relative z-10 flex flex-col justify-between rounded-xl border bg-[var(--bg-canvas)] p-5 transition-colors lg:col-span-3 ${
                  activeWire === 'token'
                    ? 'border-[var(--accent-border)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                      Child process
                    </span>
                    <span className="rounded-full bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--text-muted)]">
                      untrusted env
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-medium text-[var(--text-primary)]">
                    AI agent or CLI
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Claude Code, Codex, Grok Build, or psql. Sees only a per-run token on loopback.
                  </p>
                </div>
                <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono-code text-[11px] text-[var(--text-secondary)]">
                  PGHOST=127.0.0.1
                  <br />
                  PGPASSWORD=&lt;run-token&gt;
                </div>
              </div>

              {/* Animated Wire 1: Agent -> Proxy + Hard Credential Wall */}
              <div className="relative flex flex-col items-center justify-center py-2 lg:col-span-1">
                {/* Vertical credential wall on desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden lg:block absolute inset-y-[-20px] left-1/2 -translate-x-1/2 border-l border-dashed border-[var(--border-strong)]"
                />
                <span className="relative z-10 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-code text-[9.5px] text-[var(--accent)]">
                  token
                </span>
                <svg
                  className="my-1.5 hidden h-6 w-full overflow-visible lg:block"
                  viewBox="0 0 80 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="12"
                    x2="80"
                    y2="12"
                    stroke="var(--border-strong)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="0"
                    y1="12"
                    x2="80"
                    y2="12"
                    stroke="var(--accent)"
                    strokeWidth={activeWire === 'token' ? '2.5' : '1.75'}
                    strokeLinecap="round"
                    className="animate-packet-right"
                  />
                </svg>
                <div className="h-6 w-px bg-[var(--accent)] lg:hidden" />
                <span className="relative z-10 font-mono-code text-[9.5px] text-[var(--text-muted)]">
                  127.0.0.1
                </span>
              </div>

              {/* Node 2: dbvalet Proxy + OS Keychain below */}
              <div className="relative z-10 flex flex-col gap-3 lg:col-span-3">
                <div
                  className={`rounded-xl border bg-[var(--bg-canvas)] p-5 transition-colors ${
                    activeWire === 'token' || activeWire === 'tls'
                      ? 'border-[var(--accent-border)]'
                      : 'border-[var(--border-hairline)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-[var(--accent)]">
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      dbvalet proxy
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--accent-bright)]">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-[var(--accent)]" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      </span>
                      live
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-medium text-[var(--text-primary)]">
                    Local proxy &amp; SQL log
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Swaps the per-run token for the temporary login and records SQL locally with tokens redacted.
                  </p>
                </div>

                {/* Vertical link to OS Keychain */}
                <div className="flex items-center justify-center gap-2">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <line
                      x1="12"
                      y1="24"
                      x2="12"
                      y2="0"
                      stroke="var(--border-strong)"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="12"
                      y1="24"
                      x2="12"
                      y2="0"
                      stroke="var(--warn)"
                      strokeWidth={activeWire === 'ddl' ? '2.5' : '1.75'}
                      strokeLinecap="round"
                      className="animate-packet-down"
                    />
                  </svg>
                  <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                    DDL only (never sent left)
                  </span>
                </div>

                <div
                  className={`rounded-xl border bg-[var(--bg-canvas)] px-4 py-3 transition-colors ${
                    activeWire === 'ddl'
                      ? 'border-amber-500/45'
                      : 'border-[var(--border-hairline)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-medium text-[var(--text-primary)]">
                      <Lock className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
                      OS Keychain Vault
                    </span>
                    <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                      app_admin
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    macOS Keychain or Linux Secret Service.
                  </p>
                </div>
              </div>

              {/* Animated Wire 2: Proxy -> PostgreSQL */}
              <div className="relative flex flex-col items-center justify-center py-2 lg:col-span-1">
                <span className="relative z-10 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-code text-[9.5px] text-[var(--accent)]">
                  TLS
                </span>
                <svg
                  className="my-1.5 hidden h-6 w-full overflow-visible lg:block"
                  viewBox="0 0 80 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="12"
                    x2="80"
                    y2="12"
                    stroke="var(--border-strong)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="0"
                    y1="12"
                    x2="80"
                    y2="12"
                    stroke={activeWire === 'ddl' ? 'var(--warn)' : 'var(--accent)'}
                    strokeWidth={activeWire === 'tls' || activeWire === 'ddl' ? '2.5' : '1.75'}
                    strokeLinecap="round"
                    className="animate-packet-right-delayed"
                  />
                </svg>
                <div className="h-6 w-px bg-[var(--accent)] lg:hidden" />
                <span className="relative z-10 font-mono-code text-[9.5px] text-[var(--text-muted)]">
                  verify-full
                </span>
              </div>

              {/* Node 3: PostgreSQL */}
              <div
                className={`relative z-10 flex flex-col justify-between rounded-xl border bg-[var(--bg-canvas)] p-5 transition-colors lg:col-span-3 ${
                  activeWire === 'tls' || activeWire === 'ddl'
                    ? 'border-[var(--accent-border)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      <Database className="h-3.5 w-3.5" aria-hidden="true" />
                      Upstream database
                    </span>
                    <span className="rounded-full bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--text-muted)]">
                      PG 15-19
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-medium text-[var(--text-primary)]">
                    PostgreSQL
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Enforces grants on dbvalet_reader (or your write group). Sessions end and login drops on exit.
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono-code text-[11px] text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <KeyRound className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    dbvalet_...
                  </span>
                  <span className="text-[10px] text-[var(--accent)]">CREATE / DROP</span>
                </div>
              </div>
            </div>

            {/* Active wire explanation footer */}
            <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <span className="mr-2 font-mono-code font-semibold text-[var(--accent)]">
                  {wire.label}:
                </span>
                {wire.summary}
              </p>
              <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-muted)]">
                {wire.spec}
              </span>
            </div>
          </div>

          {/* 3 lifecycle guarantees */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LIFECYCLE_FACTS.map((fact) => (
              <div key={fact.code} className="surface-panel specular-top rounded-xl p-5">
                <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
                  {fact.code}
                </span>
                <h3 className="mt-2.5 text-base font-medium text-[var(--text-primary)]">
                  {fact.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{fact.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
