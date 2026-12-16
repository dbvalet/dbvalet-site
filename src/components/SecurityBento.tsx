import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Check, RefreshCw, ShieldAlert, ShieldCheck, Skull, Trash2 } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

type GateState = {
  pg15: boolean;
  tls: boolean;
  safeRole: boolean;
  adminOption: boolean;
};

type CrashPhase = 'running' | 'killed' | 'swept';

const GUARANTEES = [
  'Child receives only a single-run token for 127.0.0.1; inherited PG* and DATABASE_URL are stripped.',
  'Logins drop on normal exit, Ctrl-C/SIGTERM, or max_ttl; passwords self-expire within 15 minutes.',
  'Local SQL logs automatically replace run tokens and login passwords with [REDACTED].',
  'Apache-2.0 Rust binary with unsafe_code = "forbid", zero telemetry, and SLSA build attestations.',
];

const NON_CLAIMS = [
  'No SQL firewall in the proxy: PostgreSQL grants on the group role (and PUBLIC) are the boundary.',
  'default_transaction_read_only only guards against accidents; keep write grants off read roles.',
  'Protects against accidental leaks into transcripts, not a hostile process running as your OS user.',
  'PostgreSQL 14 (EOL) is refused; Supabase shared pooler (Supavisor) is unsupported in v0.1.',
];

const NON_CLAIM_LINKS = [
  { label: 'SECURITY.md', href: 'https://github.com/dbvalet/dbvalet/blob/main/SECURITY.md' },
  { label: 'Source', href: 'https://github.com/dbvalet/dbvalet' },
  { label: 'Report a vulnerability', href: 'https://github.com/dbvalet/dbvalet/security' },
];

const PROOF_TILES = [
  { label: 'License', value: 'Apache-2.0' },
  { label: 'Memory safety', value: 'unsafe_code = "forbid"' },
  { label: 'Telemetry', value: 'Zero outbound calls' },
  { label: 'Release binaries', value: 'SLSA attested' },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function SecurityBento() {
  const [gate, setGate] = useState<GateState>({
    pg15: true,
    tls: true,
    safeRole: true,
    adminOption: true,
  });

  const [crashPhase, setCrashPhase] = useState<CrashPhase>('running');

  const toggleGate = (key: keyof GateState) => {
    setGate((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getVerdict = () => {
    if (!gate.pg15) {
      return {
        ok: false,
        code: 'REFUSED · PG 14 EOL',
        msg: 'doctor and run refuse PostgreSQL 14. Upgrade to PostgreSQL 15 through 19.',
      };
    }
    if (!gate.tls) {
      return {
        ok: false,
        code: 'REFUSED · TLS REQUIRED',
        msg: 'Remote hosts require TLS verify-full. Plaintext is allowed only on loopback with --allow-plaintext.',
      };
    }
    if (!gate.safeRole) {
      return {
        ok: false,
        code: 'REFUSED · DANGEROUS GROUP',
        msg: 'Group role holds SUPERUSER, CREATEROLE, BYPASSRLS, REPLICATION, or a built-in pg_* membership.',
      };
    }
    if (!gate.adminOption) {
      return {
        ok: false,
        code: 'REFUSED · MISSING ADMIN',
        msg: 'Admin login lacks ADMIN OPTION on the target group. doctor prints the exact GRANT to run.',
      };
    }
    return {
      ok: true,
      code: 'OK · RUN ALLOWED',
      msg: 'All 8 doctor prerequisites pass. Temporary login can be minted and cleanly dropped.',
    };
  };

  const verdict = getVerdict();

  return (
    <MotionConfig reducedMotion="user">
      <section id="security" className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">06 / Promises &amp; interactive labs</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Clear guarantees, honest boundaries.{' '}
              <span className="text-[var(--text-muted)]">
                Toggle the fail-closed rules below or trigger a crash sweep to see what dbvalet enforces.
              </span>
            </h2>
          </div>

          {/* Row 1: Two Interactive Micro-Labs (no terminal-box fatigue) */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Lab A: Interactive doctor pre-flight gate */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    Fail-closed pre-flight gate
                  </h3>
                  <span className="rounded-full bg-[var(--bg-surface-2)] px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    dbvalet doctor
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Toggle any prerequisite below. dbvalet refuses to start a run if any safety invariant fails.
                </p>

                <div
                  role="group"
                  aria-label="Test dbvalet pre-flight checks"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {(
                    [
                      ['pg15', 'PostgreSQL >= 15'],
                      ['tls', 'TLS verify-full'],
                      ['safeRole', 'No SUPERUSER / pg_*'],
                      ['adminOption', 'Admin holds ADMIN'],
                    ] as const
                  ).map(([key, label]) => {
                    const on = gate[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleGate(key)}
                        className={`press-tactile inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono-code text-[11px] transition-colors cursor-pointer ${
                          on
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            on ? 'bg-[var(--accent)]' : 'bg-[var(--danger)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.div
                key={verdict.code}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className={`mt-5 rounded-xl border p-4 ${
                  verdict.ok
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                    : 'border-[var(--danger-border)] bg-[var(--danger-soft)]'
                }`}
              >
                <div className="flex items-center gap-2 font-mono-code text-xs font-semibold">
                  {verdict.ok ? (
                    <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
                  )}
                  <span className={verdict.ok ? 'text-[var(--accent-bright)]' : 'text-[var(--danger)]'}>
                    {verdict.code}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {verdict.msg}
                </p>
              </motion.div>
            </SpotlightCard>

            {/* Lab B: Interactive Crash & Sweep Simulator */}
            <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    Crash recovery &amp; rolling TTL
                  </h3>
                  <span className="rounded-full bg-[var(--bg-surface-2)] px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    flock ledger
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Simulate an abrupt SIGKILL mid-run, then sweep the leftover login with dbvalet gc.
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                    <div className="font-mono-code text-[10px] uppercase text-[var(--text-muted)]">
                      Proxy
                    </div>
                    <div
                      className={`mt-1 font-mono-code text-xs font-medium ${
                        crashPhase === 'running'
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {crashPhase === 'running' ? 'Listening' : 'Closed'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                    <div className="font-mono-code text-[10px] uppercase text-[var(--text-muted)]">
                      Password
                    </div>
                    <div
                      className={`mt-1 font-mono-code text-xs font-medium ${
                        crashPhase === 'running'
                          ? 'text-[var(--accent)]'
                          : crashPhase === 'killed'
                            ? 'text-[var(--warn)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {crashPhase === 'running'
                        ? '+15m TTL'
                        : crashPhase === 'killed'
                          ? 'Expired'
                          : 'Dropped'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                    <div className="font-mono-code text-[10px] uppercase text-[var(--text-muted)]">
                      PG Role
                    </div>
                    <div
                      className={`mt-1 font-mono-code text-xs font-medium ${
                        crashPhase === 'swept'
                          ? 'text-[var(--accent)]'
                          : crashPhase === 'killed'
                            ? 'text-[var(--warn)]'
                            : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {crashPhase === 'running'
                        ? 'Active'
                        : crashPhase === 'killed'
                          ? 'In ledger'
                          : '0 left'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                <span className="font-mono-code text-xs text-[var(--text-muted)]">
                  {crashPhase === 'running' && 'dbvalet_f3oxlbbh7hr266nv active'}
                  {crashPhase === 'killed' && 'SIGKILL received · password expired · queued in ledger'}
                  {crashPhase === 'swept' && 'DROP ROLE confirmed · 0 leftover logins'}
                </span>

                <div className="flex items-center gap-2">
                  {crashPhase === 'running' && (
                    <button
                      type="button"
                      onClick={() => setCrashPhase('killed')}
                      className="press-tactile inline-flex items-center gap-1.5 rounded-full border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-1.5 font-mono-code text-[11px] font-medium text-[var(--danger)] cursor-pointer"
                    >
                      <Skull className="h-3 w-3" aria-hidden="true" />
                      <span>Simulate SIGKILL</span>
                    </button>
                  )}
                  {crashPhase === 'killed' && (
                    <button
                      type="button"
                      onClick={() => setCrashPhase('swept')}
                      className="press-tactile inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-3.5 py-1.5 font-mono-code text-[11px] font-medium text-[var(--cta-text)] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Run dbvalet gc</span>
                    </button>
                  )}
                  {crashPhase === 'swept' && (
                    <button
                      type="button"
                      onClick={() => setCrashPhase('running')}
                      className="press-tactile inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-1.5 font-mono-code text-[11px] text-[var(--text-primary)] cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                      <span>Reset lab</span>
                    </button>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Row 2: Scannable Guarantees vs Honest Limits */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="surface-panel specular-top overflow-hidden rounded-2xl p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-65"
              />
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3.5">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  What dbvalet guarantees
                </h3>
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-[var(--accent-bright)]">
                  enforced
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {GUARANTEES.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    <Check
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-panel specular-top rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3.5">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  What dbvalet intentionally does not claim
                </h3>
                <span className="rounded-full bg-[var(--bg-surface-2)] px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  threat model
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {NON_CLAIMS.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-muted)]">
                {NON_CLAIM_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2 hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </a>
                ))}
              </p>
            </div>
          </div>

          {/* Row 3: Compact verifiable proof strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PROOF_TILES.map((tile) => (
              <div key={tile.label} className="surface-panel specular-top rounded-xl px-4 py-3.5">
                <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {tile.label}
                </div>
                <div className="mt-1 font-mono-code text-sm font-medium text-[var(--text-primary)]">
                  {tile.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
