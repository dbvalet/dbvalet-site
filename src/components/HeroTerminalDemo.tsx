import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  Check,
  Clock,
  KeyRound,
  Lock,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

interface TerminalLine {
  kind: 'cmd' | 'ok' | 'info' | 'dim' | 'sql' | 'result' | 'drop';
  text: string;
  badge?: string;
}

interface Beat {
  id: string;
  step: string;
  label: string;
  durationMs: number;
  caption: string;
  proxyStatus: 'booting' | 'live' | 'closed';
  proxyLabel: string;
  proxyDetail: string;
  roleAlive: boolean;
  roleDropped: boolean;
  roleMeta: string;
  queryCount: number;
  logDetail: string;
  lines: TerminalLine[];
}

const BEATS: Beat[] = [
  {
    id: 'launch',
    step: '01',
    label: 'Mint role',
    durationMs: 4600,
    caption:
      'dbvalet reads your admin login from the OS keychain and mints a fresh read-only Postgres role for this single run.',
    proxyStatus: 'booting',
    proxyLabel: 'Binding 127.0.0.1:54321',
    proxyDetail: 'Loopback socket initializing',
    roleAlive: true,
    roleDropped: false,
    roleMeta: 'IN ROLE dbvalet_reader · read_only = on',
    queryCount: 0,
    logDetail: 'runs/7k2m9x4p1q8n5r3v opened',
    lines: [
      { kind: 'cmd', text: 'dbvalet run --role reader -- claude' },
      { kind: 'dim', text: '# dbvalet.toml -> database `app`, role `reader` (dbvalet_reader)' },
      { kind: 'ok', badge: 'ok', text: 'loaded admin credential for `app` from OS keychain' },
      { kind: 'ok', badge: 'ok', text: 'connected over TLS verify-full (PostgreSQL 17.12)' },
      {
        kind: 'ok',
        badge: 'ok',
        text: 'created login `dbvalet_7k2m9x4p1q8n5r3v` (VALID UNTIL +15m, max_ttl 480m)',
      },
      { kind: 'info', text: 'defaults: IN ROLE dbvalet_reader, default_transaction_read_only = on' },
    ],
  },
  {
    id: 'proxy',
    step: '02',
    label: 'Isolate env',
    durationMs: 4600,
    caption:
      'Inherited PG* variables are stripped before launch. The agent receives only a per-run loopback token.',
    proxyStatus: 'live',
    proxyLabel: 'Listening on 127.0.0.1:54321',
    proxyDetail: 'Forwarding -> db.example.test:5432',
    roleAlive: true,
    roleDropped: false,
    roleMeta: 'Active · rolling 15m password TTL',
    queryCount: 0,
    logDetail: 'Redaction armed -> [REDACTED]',
    lines: [
      { kind: 'cmd', text: 'dbvalet run --role reader -- claude' },
      { kind: 'ok', badge: 'ok', text: 'local proxy listening on 127.0.0.1:54321 (loopback only)' },
      { kind: 'ok', badge: 'ok', text: 'stripped inherited PG* variables and DATABASE_URL' },
      { kind: 'dim', text: '# environment handed to Claude Code:' },
      { kind: 'info', text: 'PGHOST=127.0.0.1   PGPORT=54321   PGDATABASE=app' },
      { kind: 'info', text: 'PGUSER=dbvalet_7k2m9x4p1q8n5r3v   PGPASSWORD=<per-run-token>' },
      {
        kind: 'info',
        text: 'DATABASE_URL=postgresql://dbvalet_7k2m9x4p1q8n5r3v:<token>@127.0.0.1:54321/app',
      },
    ],
  },
  {
    id: 'query',
    step: '03',
    label: 'Query & log',
    durationMs: 4800,
    caption:
      'Queries travel over verified TLS and record locally under ~/.local/state/dbvalet/runs with tokens redacted.',
    proxyStatus: 'live',
    proxyLabel: 'Forwarding TLS verify-full',
    proxyDetail: '127.0.0.1:54321 <-> PostgreSQL 17.12',
    roleAlive: true,
    roleDropped: false,
    roleMeta: 'SELECT granted via dbvalet_reader',
    queryCount: 2,
    logDetail: '2 statements saved · secrets redacted',
    lines: [
      { kind: 'dim', text: '# inside Claude Code session:' },
      { kind: 'sql', text: '2026-12-02T14:08:19Z [Q] SELECT count(*) FROM orders;' },
      { kind: 'result', text: ' -> 18,412 rows (read-only transaction)' },
      {
        kind: 'sql',
        text: '2026-12-02T14:08:21Z [Q] SELECT status, count(*) FROM orders GROUP BY 1;',
      },
      { kind: 'result', text: ' -> paid: 17,904 | pending: 412 | refunded: 96' },
      {
        kind: 'dim',
        text: '# real admin password never entered the child env or model context',
      },
    ],
  },
  {
    id: 'teardown',
    step: '04',
    label: 'Exit & drop',
    durationMs: 5200,
    caption:
      'The moment the command exits, dbvalet closes the proxy, terminates sessions, and drops the temporary login.',
    proxyStatus: 'closed',
    proxyLabel: 'Proxy closed',
    proxyDetail: '127.0.0.1:54321 released',
    roleAlive: false,
    roleDropped: true,
    roleMeta: '0 temporary logins remaining in Postgres',
    queryCount: 2,
    logDetail: 'Inspect anytime: dbvalet log 7k2m9x4p1q8n5r3v',
    lines: [
      { kind: 'dim', text: '# claude exited with status 0' },
      { kind: 'ok', badge: 'ok', text: 'closed local proxy on 127.0.0.1:54321' },
      { kind: 'ok', badge: 'ok', text: 'terminated active sessions for `dbvalet_7k2m9x4p1q8n5r3v`' },
      { kind: 'drop', badge: 'drop', text: 'DROP ROLE dbvalet_7k2m9x4p1q8n5r3v' },
      { kind: 'dim', text: '# per-run token is now useless; master key never left OS keychain' },
      { kind: 'info', text: 'run complete · exit code 0 · 0 leftover logins' },
    ],
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING_TAB = { type: 'spring' as const, stiffness: 680, damping: 44 };

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function HeroTerminalDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [0.985, 1]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [ttlSeconds, setTtlSeconds] = useState(899);

  const handleTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectBeat((idx + 1) % BEATS.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectBeat((idx - 1 + BEATS.length) % BEATS.length);
    }
  };

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setActiveIndex(BEATS.length - 1);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setHasInteracted(true);
      setActiveIndex((prev) => {
        const next = (prev + 1) % BEATS.length;
        if (next === 0) setTtlSeconds(899);
        return next;
      });
    }, BEATS[activeIndex].durationMs);
    return () => window.clearTimeout(timer);
  }, [activeIndex, playing]);

  useEffect(() => {
    if (!BEATS[activeIndex].roleAlive) return;
    const tick = window.setInterval(() => {
      setTtlSeconds((s) => (s > 1 ? s - 1 : 899));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [activeIndex]);

  const beat = BEATS[activeIndex];

  const selectBeat = (index: number) => {
    setHasInteracted(true);
    setActiveIndex(index);
    setPlaying(false);
    if (index === 0) setTtlSeconds(899);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={stageRef}
        style={reducedMotion ? undefined : { y: stageY, scale: stageScale }}
        className="terminal-frame overflow-hidden rounded-2xl"
      >
        {/* Top bar */}
        <div
          className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3"
          style={{ backgroundColor: 'var(--bg-terminal-bar)' }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <span className="font-mono-code text-xs text-zinc-400">~/shop : dbvalet run</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="tablist"
              aria-label="Run lifecycle stages"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-black/45 p-1 ring-1 ring-white/8"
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
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`press-tactile relative rounded-md px-2.5 py-1 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="hero-beat-pill"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-md bg-white/12 ring-1 ring-white/18"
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
              onClick={() => {
                setHasInteracted(true);
                setPlaying((p) => !p);
              }}
              aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
              title={playing ? 'Pause walkthrough' : 'Play walkthrough'}
              className="press-tactile inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/35 text-zinc-400 hover:border-white/20 hover:text-white cursor-pointer"
            >
              {playing ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Smooth stage progress beam along the titlebar bottom */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-white/5">
            {playing ? (
              <motion.div
                key={`progress-${beat.id}-${playing}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: beat.durationMs / 1000, ease: 'linear' }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-gradient-to-r from-emerald-500/40 via-emerald-400 to-emerald-300"
              />
            ) : (
              <div
                className="h-full bg-emerald-400/70 transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / BEATS.length) * 100}%` }}
              />
            )}
          </div>
        </div>

        {/* Main stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Streaming Terminal */}
          <div className="flex flex-col justify-between border-b border-white/10 p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="min-h-[246px] font-mono-code text-[12.5px] leading-relaxed sm:text-[13px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={beat.id}
                  initial={hasInteracted ? { opacity: 0, filter: 'blur(2px)' } : false}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(2px)' }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="space-y-2.5"
                >
                  {beat.lines.map((line, i) => (
                    <motion.div
                      key={`${beat.id}-${i}`}
                      initial={hasInteracted ? { opacity: 0, y: 5 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: hasInteracted ? Math.min(i * 0.055, 0.32) : 0,
                        ease: EASE_OUT,
                      }}
                      className="flex items-start gap-2.5 break-all sm:break-normal"
                    >
                      {line.kind === 'cmd' && (
                        <>
                          <span className="select-none text-emerald-400">$</span>
                          <span className="font-medium text-white">
                            {line.text}
                            {beat.id === 'launch' && (
                              <span
                                aria-hidden="true"
                                className="animate-cursor ml-1 inline-block h-3.5 w-1.5 translate-y-[2px] bg-emerald-400"
                              />
                            )}
                          </span>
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
                          <span className="inline-flex shrink-0 items-center rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300 ring-1 ring-emerald-400/30">
                            {line.badge ?? 'drop'}
                          </span>
                          <span className="font-medium text-emerald-300">{line.text}</span>
                        </>
                      )}
                      {line.kind === 'sql' && <span className="text-sky-300">{line.text}</span>}
                      {line.kind === 'result' && (
                        <span className="pl-2 text-zinc-300">{line.text}</span>
                      )}
                      {line.kind === 'info' && <span className="text-zinc-300">{line.text}</span>}
                      {line.kind === 'dim' && <span className="text-zinc-500">{line.text}</span>}
                    </motion.div>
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

          {/* Right: Living Valet Keycard & Boundary Monitor */}
          <div className="flex flex-col justify-between gap-3 bg-white/[0.015] p-5 lg:col-span-5">
            {/* Master key sealed in OS Keychain */}
            <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-zinc-400">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  Master key · OS Keychain
                </span>
                <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono-code text-[10px] text-zinc-300">
                  sealed
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 font-mono-code text-xs">
                <span className="text-zinc-400">app_admin</span>
                <span className="tracking-widest text-zinc-500">••••••••••••••••</span>
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-500">
                Used only by dbvalet for CREATE / DROP ROLE. Never passed to child processes.
              </p>
            </div>

            {/* Active Valet Keycard */}
            <motion.div
              animate={{
                borderColor: beat.roleAlive
                  ? 'rgba(16, 185, 129, 0.38)'
                  : 'rgba(255, 255, 255, 0.1)',
                backgroundColor: beat.roleAlive
                  ? 'rgba(16, 185, 129, 0.055)'
                  : 'rgba(255, 255, 255, 0.02)',
              }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="relative overflow-hidden rounded-xl border p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-zinc-300">
                  {beat.roleDropped ? (
                    <Trash2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  )}
                  Valet login
                </span>

                {beat.roleAlive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-code text-[11px] font-medium tabular-nums text-emerald-300">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    TTL {formatCountdown(ttlSeconds)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-emerald-300">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    DROPPED
                  </span>
                )}
              </div>

              <div
                className={`mt-2.5 font-mono-code text-sm font-medium transition-colors ${
                  beat.roleDropped ? 'text-zinc-500 line-through' : 'text-white'
                }`}
              >
                dbvalet_7k2m9x4p1q8n5r3v
              </div>
              <p className="mt-1 font-mono-code text-[11px] text-zinc-400">{beat.roleMeta}</p>

              {/* Proxy + Log micro-telemetry row */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/8 pt-3">
                <div className="rounded-lg bg-black/35 px-2.5 py-2">
                  <div className="flex items-center gap-1.5 font-mono-code text-[10px] uppercase tracking-wider text-zinc-500">
                    <span className="relative flex h-2 w-2">
                      {beat.proxyStatus === 'live' && (
                        <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          beat.proxyStatus === 'live'
                            ? 'bg-emerald-400'
                            : beat.proxyStatus === 'booting'
                              ? 'bg-amber-400'
                              : 'bg-zinc-600'
                        }`}
                      />
                    </span>
                    <Radio className="h-3 w-3 text-zinc-500" aria-hidden="true" />
                    Proxy
                  </div>
                  <div className="mt-1 truncate font-mono-code text-[11px] text-zinc-200">
                    {beat.proxyLabel}
                  </div>
                </div>

                <div className="rounded-lg bg-black/35 px-2.5 py-2">
                  <div className="flex items-center gap-1.5 font-mono-code text-[10px] uppercase tracking-wider text-zinc-500">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    SQL Log
                  </div>
                  <div className="mt-1 truncate font-mono-code text-[11px] text-zinc-200">
                    {beat.queryCount} {beat.queryCount === 1 ? 'query' : 'queries'} logged
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="flex items-center justify-between px-1 font-mono-code text-[11px] text-zinc-500">
              <span className="truncate">{beat.logDetail}</span>
              <span className="shrink-0 text-zinc-400">{beat.proxyDetail.split(' ')[0]}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
