import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, KeyRound, Pause, Play, Radio, ShieldCheck, Trash2 } from 'lucide-react';

interface Beat {
  id: string;
  step: string;
  label: string;
  durationMs: number;
  caption: string;
  keychainState: { status: string; detail: string; active: boolean };
  proxyState: { status: string; detail: string; active: boolean };
  roleState: { status: string; detail: string; tone: 'emerald' | 'muted' | 'amber' };
  logState: { status: string; detail: string; active: boolean };
  lines: Array<{
    kind: 'cmd' | 'ok' | 'info' | 'dim' | 'sql' | 'result' | 'drop';
    text: string;
    badge?: string;
  }>;
}

const BEATS: Beat[] = [
  {
    id: 'launch',
    step: '01',
    label: 'Mint role',
    durationMs: 4200,
    caption: 'dbvalet reads the admin credential from your OS keychain and creates a temporary read-only login.',
    keychainState: {
      status: 'Admin fetched',
      detail: 'Stays inside dbvalet process',
      active: true,
    },
    proxyState: {
      status: 'Starting',
      detail: 'Binding 127.0.0.1:54321',
      active: false,
    },
    roleState: {
      status: 'dbvalet_7k2m9x4p1q8n5r3v',
      detail: 'VALID UNTIL +15m · read_only = on',
      tone: 'emerald',
    },
    logState: {
      status: 'Session opened',
      detail: 'runs/7k2m9x4p1q8n5r3v',
      active: true,
    },
    lines: [
      { kind: 'cmd', text: 'dbvalet run --role reader -- claude' },
      { kind: 'dim', text: '# reading dbvalet.toml -> database `app`, role `reader` (dbvalet_reader)' },
      { kind: 'ok', badge: 'ok', text: 'loaded admin login for `app` from OS keychain' },
      { kind: 'ok', badge: 'ok', text: 'connected over TLS verify-full (PostgreSQL 17.12)' },
      { kind: 'ok', badge: 'ok', text: 'created login `dbvalet_7k2m9x4p1q8n5r3v` (VALID UNTIL +15m, max_ttl 480m)' },
      { kind: 'info', text: 'role defaults: IN ROLE dbvalet_reader, default_transaction_read_only = on' },
    ],
  },
  {
    id: 'proxy',
    step: '02',
    label: 'Isolate env',
    durationMs: 4200,
    caption: 'Inherited PG* variables are stripped. The agent receives only a per-run token for the loopback proxy.',
    keychainState: {
      status: 'Isolated',
      detail: 'Real password never passed to child',
      active: true,
    },
    proxyState: {
      status: 'Listening',
      detail: '127.0.0.1:54321 -> db.example.test:5432',
      active: true,
    },
    roleState: {
      status: 'dbvalet_7k2m9x4p1q8n5r3v',
      detail: 'Active · rolling 15m TTL',
      tone: 'emerald',
    },
    logState: {
      status: 'Redaction armed',
      detail: 'Tokens & passwords -> [REDACTED]',
      active: true,
    },
    lines: [
      { kind: 'cmd', text: 'dbvalet run --role reader -- claude' },
      { kind: 'ok', badge: 'ok', text: 'proxy listening on 127.0.0.1:54321 (loopback only)' },
      { kind: 'ok', badge: 'ok', text: 'cleared inherited PG* variables and DATABASE_URL' },
      { kind: 'dim', text: '# environment handed to child process:' },
      { kind: 'info', text: 'PGHOST=127.0.0.1   PGPORT=54321   PGDATABASE=app' },
      { kind: 'info', text: 'PGUSER=dbvalet_7k2m9x4p1q8n5r3v   PGPASSWORD=<per-run-token>' },
      { kind: 'info', text: 'DATABASE_URL=postgresql://dbvalet_7k2m9x4p1q8n5r3v:<token>@127.0.0.1:54321/app' },
    ],
  },
  {
    id: 'query',
    step: '03',
    label: 'Query & log',
    durationMs: 4400,
    caption: 'Queries flow through the proxy over verified TLS and are recorded locally with secrets redacted.',
    keychainState: {
      status: 'Isolated',
      detail: 'Admin password unused during queries',
      active: true,
    },
    proxyState: {
      status: 'Forwarding',
      detail: 'TLS verify-full · 2 statements logged',
      active: true,
    },
    roleState: {
      status: 'dbvalet_7k2m9x4p1q8n5r3v',
      detail: 'SELECT on public.* via dbvalet_reader',
      tone: 'emerald',
    },
    logState: {
      status: '2 statements logged',
      detail: '~/.local/state/dbvalet/runs/7k2m9x4p1q8n5r3v',
      active: true,
    },
    lines: [
      { kind: 'dim', text: '# inside Claude Code session:' },
      { kind: 'sql', text: '2026-12-02T14:08:19Z [Q] SELECT count(*) FROM orders;' },
      { kind: 'result', text: ' -> 18,412 rows (read-only transaction)' },
      { kind: 'sql', text: '2026-12-02T14:08:21Z [Q] SELECT status, count(*) FROM orders GROUP BY 1;' },
      { kind: 'result', text: ' -> paid: 17,904 | pending: 412 | refunded: 96' },
      { kind: 'dim', text: '# if the agent prints env or logs DATABASE_URL, only the dead run token leaks' },
    ],
  },
  {
    id: 'teardown',
    step: '04',
    label: 'Exit & drop',
    durationMs: 4600,
    caption: 'When the command exits, dbvalet closes the proxy, terminates active sessions, and drops the login.',
    keychainState: {
      status: 'Idle',
      detail: 'Admin credential untouched in keychain',
      active: false,
    },
    proxyState: {
      status: 'Closed',
      detail: '127.0.0.1:54321 released',
      active: false,
    },
    roleState: {
      status: 'Dropped',
      detail: '0 leftover logins in PostgreSQL',
      tone: 'muted',
    },
    logState: {
      status: 'Saved locally',
      detail: 'Inspect with `dbvalet log 7k2m9x4p1q8n5r3v`',
      active: true,
    },
    lines: [
      { kind: 'dim', text: '# claude exited with status 0' },
      { kind: 'ok', badge: 'ok', text: 'stopped local proxy on 127.0.0.1:54321' },
      { kind: 'ok', badge: 'ok', text: 'terminated active sessions for `dbvalet_7k2m9x4p1q8n5r3v`' },
      { kind: 'drop', badge: 'drop', text: 'DROP ROLE dbvalet_7k2m9x4p1q8n5r3v' },
      { kind: 'dim', text: '# inspect later: dbvalet log 7k2m9x4p1q8n5r3v' },
      { kind: 'info', text: 'run complete · exit code 0 · 0 temporary logins remaining' },
    ],
  },
];

const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.35 };

export function HeroTerminalDemo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveIndex(BEATS.length - 1);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % BEATS.length);
    }, BEATS[activeIndex].durationMs);
    return () => window.clearTimeout(timer);
  }, [activeIndex, playing]);

  const beat = BEATS[activeIndex];

  const selectBeat = (index: number) => {
    setActiveIndex(index);
    setPlaying(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="terminal-frame overflow-hidden rounded-2xl">
        {/* Top bar: window controls + interactive beat scrubber */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3"
          style={{ backgroundColor: 'var(--bg-terminal-bar)' }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <span className="font-mono-code text-xs text-zinc-400">
              ~/shop : dbvalet run
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="tablist"
              aria-label="Run lifecycle stages"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-black/40 p-1 ring-1 ring-white/8"
            >
              {BEATS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectBeat(idx)}
                    className={`press-tactile relative rounded-md px-2.5 py-1 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="hero-beat-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-md bg-white/12 ring-1 ring-white/15"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span className={isActive ? 'text-emerald-400' : 'text-zinc-500'}>
                        {item.step}
                      </span>
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
              title={playing ? 'Pause walkthrough' : 'Play walkthrough'}
              className="press-tactile inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/30 text-zinc-400 hover:border-white/20 hover:text-white cursor-pointer"
            >
              {playing ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Main stage: Terminal left + Live proxy state rail right */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Terminal output */}
          <div className="flex flex-col justify-between border-b border-white/10 p-5 sm:p-6 lg:col-span-8 lg:border-r lg:border-b-0">
            <div className="min-h-[228px] font-mono-code text-[12.5px] leading-relaxed sm:text-[13px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={beat.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2"
                >
                  {beat.lines.map((line, i) => (
                    <div key={i} className="flex items-start gap-2.5 break-all sm:break-normal">
                      {line.kind === 'cmd' && (
                        <>
                          <span className="select-none text-emerald-400">$</span>
                          <span className="font-medium text-white">{line.text}</span>
                        </>
                      )}
                      {line.kind === 'ok' && (
                        <>
                          <span className="inline-flex shrink-0 items-center rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                            {line.badge ?? 'ok'}
                          </span>
                          <span className="text-zinc-200">{line.text}</span>
                        </>
                      )}
                      {line.kind === 'drop' && (
                        <>
                          <span className="inline-flex shrink-0 items-center rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                            {line.badge ?? 'drop'}
                          </span>
                          <span className="font-medium text-emerald-300">{line.text}</span>
                        </>
                      )}
                      {line.kind === 'sql' && (
                        <span className="text-sky-300">{line.text}</span>
                      )}
                      {line.kind === 'result' && (
                        <span className="pl-2 text-zinc-300">{line.text}</span>
                      )}
                      {line.kind === 'info' && (
                        <span className="text-zinc-300">{line.text}</span>
                      )}
                      {line.kind === 'dim' && (
                        <span className="text-zinc-500">{line.text}</span>
                      )}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/8 pt-4">
              <p className="text-xs leading-relaxed text-zinc-400">{beat.caption}</p>
              <span className="hidden shrink-0 font-mono-code text-[11px] text-zinc-500 sm:inline">
                {beat.step} / 04
              </span>
            </div>
          </div>

          {/* Right: Live boundary state rail */}
          <div className="flex flex-col justify-between gap-2.5 bg-white/[0.015] p-4 sm:p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-zinc-500">
                Boundary state
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-zinc-400">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    beat.proxyState.active ? 'bg-emerald-400' : 'bg-zinc-600'
                  }`}
                />
                {beat.proxyState.active ? 'proxy live' : beat.id === 'teardown' ? 'cleaned up' : 'booting'}
              </span>
            </div>

            <div className="space-y-2">
              <StateCard
                icon={<KeyRound className="h-3.5 w-3.5 text-zinc-400" />}
                label="OS Keychain"
                status={beat.keychainState.status}
                detail={beat.keychainState.detail}
                highlight={beat.keychainState.active}
              />
              <StateCard
                icon={<Radio className="h-3.5 w-3.5 text-zinc-400" />}
                label="Local Proxy"
                status={beat.proxyState.status}
                detail={beat.proxyState.detail}
                highlight={beat.proxyState.active}
              />
              <StateCard
                icon={
                  beat.id === 'teardown' ? (
                    <Trash2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  )
                }
                label="PostgreSQL Role"
                status={beat.roleState.status}
                detail={beat.roleState.detail}
                highlight={beat.roleState.tone === 'emerald'}
                dropped={beat.id === 'teardown'}
              />
              <StateCard
                icon={<Check className="h-3.5 w-3.5 text-zinc-400" />}
                label="Local Run Log"
                status={beat.logState.status}
                detail={beat.logState.detail}
                highlight={beat.logState.active}
              />
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

interface StateCardProps {
  icon: React.ReactNode;
  label: string;
  status: string;
  detail: string;
  highlight?: boolean;
  dropped?: boolean;
}

function StateCard({ icon, label, status, detail, highlight, dropped }: StateCardProps) {
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 transition-colors ${
        highlight
          ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
          : 'border-white/8 bg-white/[0.02]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
          {icon}
          {label}
        </span>
        <span
          className={`truncate font-mono-code text-[11px] font-medium ${
            dropped
              ? 'text-emerald-400'
              : highlight
                ? 'text-emerald-300'
                : 'text-zinc-300'
          }`}
        >
          {status}
        </span>
      </div>
      <p className="mt-1 truncate font-mono-code text-[11px] text-zinc-500">{detail}</p>
    </div>
  );
}
