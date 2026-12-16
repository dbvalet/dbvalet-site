import { useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '../lib/useCopy';
import {
  AwsIcon,
  ClaudeIcon,
  CodexIcon,
  GrokBuildIcon,
  LocalhostIcon,
  NeonIcon,
  PostgresIcon,
  PsqlIcon,
  SupabaseIcon,
  WriteRoleIcon,
} from './EcosystemIcons';
import { SpotlightCard } from './SpotlightCard';

interface TomlLine {
  kind: 'section' | 'kv' | 'blank';
  section?: string;
  key?: string;
  value?: string;
}

interface TabConfig {
  id: string;
  label: string;
  icon: 'claude' | 'codex' | 'grok' | 'psql' | 'writer';
  summary: string;
  command: string;
  toml: TomlLine[];
  output: string[];
}

const TABS: TabConfig[] = [
  {
    id: 'claude',
    label: 'Claude Code',
    icon: 'claude',
    summary:
      'Launch Claude Code with a read-only temporary login. Claude queries the schema through standard PG* environment variables.',
    command: 'dbvalet run -- claude',
    toml: [
      { kind: 'section', section: '[databases.app]' },
      { kind: 'kv', key: 'max_ttl_minutes', value: '480' },
      { kind: 'blank' },
      { kind: 'section', section: '[databases.app.roles]' },
      { kind: 'kv', key: 'reader', value: '{ member_of = "dbvalet_reader", read_only = true }' },
    ],
    output: [
      '$ dbvalet run -- claude',
      'Claude Code inherits DATABASE_URL -> 127.0.0.1:54321/app',
      'role: reader (dbvalet_reader, default_transaction_read_only = on)',
      'on exit -> sessions terminated, temporary login dropped',
    ],
  },
  {
    id: 'codex',
    label: 'Codex',
    icon: 'codex',
    summary:
      'Wrap Codex CLI directly. If the agent prints its environment or logs a connection string, only the per-run token appears.',
    command: 'dbvalet run -- codex',
    toml: [
      { kind: 'section', section: '[databases.app]' },
      { kind: 'kv', key: 'max_ttl_minutes', value: '480' },
      { kind: 'blank' },
      { kind: 'section', section: '[databases.app.roles]' },
      { kind: 'kv', key: 'reader', value: '{ member_of = "dbvalet_reader", read_only = true }' },
    ],
    output: [
      '$ dbvalet run -- codex',
      'Codex inherits PGHOST=127.0.0.1 PGPORT=54321 PGDATABASE=app',
      'inherited DATABASE_URL and PG* from parent shell cleared first',
      'every query logged to ~/.local/state/dbvalet/runs/<run-id>',
    ],
  },
  {
    id: 'grok-build',
    label: 'Grok Build',
    icon: 'grok',
    summary:
      'Start a Grok Build agent session or TUI task inside dbvalet. Add --no-sql-log when you want SQL text kept off disk.',
    command: 'dbvalet run --no-sql-log -- grok-build',
    toml: [
      { kind: 'section', section: '[databases.app]' },
      { kind: 'kv', key: 'max_ttl_minutes', value: '240' },
      { kind: 'blank' },
      { kind: 'section', section: '[databases.app.roles]' },
      { kind: 'kv', key: 'reader', value: '{ member_of = "dbvalet_reader", read_only = true }' },
    ],
    output: [
      '$ dbvalet run --no-sql-log -- grok-build',
      'sql_log: disabled (statement text and command arguments stay off disk)',
      'temporary login expires 15m ahead, capped at 240m max_ttl',
      'returns the child command exit code when finished',
    ],
  },
  {
    id: 'psql',
    label: 'psql & scripts',
    icon: 'psql',
    summary:
      'Any tool that understands PostgreSQL environment variables works out of the box, including psql, scripts, and test runners.',
    command: "dbvalet run -- psql -c 'SELECT count(*) FROM orders'",
    toml: [
      { kind: 'section', section: '[databases.app]' },
      { kind: 'kv', key: 'max_ttl_minutes', value: '480' },
      { kind: 'blank' },
      { kind: 'section', section: '[databases.app.roles]' },
      { kind: 'kv', key: 'reader', value: '{ member_of = "dbvalet_reader", read_only = true }' },
    ],
    output: [
      "$ dbvalet run -- psql -c 'SELECT count(*) FROM orders'",
      ' count ',
      '-------',
      '     3',
      '(1 row)',
    ],
  },
  {
    id: 'writer',
    label: 'Scoped write role',
    icon: 'writer',
    summary:
      'When an agent needs write access, grant a dedicated NOLOGIN group role only what it should touch and declare it in dbvalet.toml.',
    command: 'dbvalet run --role writer -- claude',
    toml: [
      { kind: 'section', section: '[databases.app]' },
      { kind: 'kv', key: 'max_ttl_minutes', value: '120' },
      { kind: 'blank' },
      { kind: 'section', section: '[databases.app.roles]' },
      { kind: 'kv', key: 'reader', value: '{ member_of = "dbvalet_reader", read_only = true }' },
      { kind: 'kv', key: 'writer', value: '{ member_of = "app_writer", read_only = false }' },
    ],
    output: [
      '$ dbvalet run --role writer -- claude',
      'doctor & run refuse superuser, CREATEROLE, BYPASSRLS, REPLICATION, or pg_* roles',
      'objects created by the temporary login are reassigned to `app_writer` before drop',
      'changes to dbvalet.toml live in Git and show up in code review',
    ],
  },
];

const PROVIDERS = [
  { id: 'pg', name: 'PostgreSQL 15-19', note: 'CI-tested against 15-19 (refuses EOL 14)' },
  { id: 'neon', name: 'Neon', note: 'Direct & -pooler (channel_binding=require)' },
  { id: 'aws', name: 'AWS RDS & Aurora', note: '?sslrootcert=/path/to/global-bundle.pem' },
  { id: 'supa', name: 'Supabase (direct)', note: 'Direct host + prod-ca-2021.crt' },
  { id: 'local', name: 'Local Postgres', note: 'Loopback only with --allow-plaintext' },
] as const;

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING = { type: 'spring' as const, stiffness: 680, damping: 44 };

function AgentIcon({ kind }: { kind: TabConfig['icon'] }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (kind) {
    case 'claude':
      return <ClaudeIcon className={cls} />;
    case 'codex':
      return <CodexIcon className={cls} />;
    case 'grok':
      return <GrokBuildIcon className={cls} />;
    case 'psql':
      return <PsqlIcon className={cls} />;
    case 'writer':
      return <WriteRoleIcon className={cls} />;
  }
}

function ProviderIcon({ id }: { id: (typeof PROVIDERS)[number]['id'] }) {
  const cls = 'h-4 w-4 shrink-0 text-[var(--text-secondary)]';
  switch (id) {
    case 'pg':
      return <PostgresIcon className={cls} />;
    case 'neon':
      return <NeonIcon className={cls} />;
    case 'aws':
      return <AwsIcon className="h-4 w-6 shrink-0 text-[var(--text-secondary)]" />;
    case 'supa':
      return <SupabaseIcon className={cls} />;
    case 'local':
      return <LocalhostIcon className={cls} />;
  }
}

export function AgentTabs() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const { state: copyState, shortcut, status, copy, reset: resetCopy } = useCopy();
  const commandRef = useRef<HTMLElement>(null);
  const copied = copyState === 'copied';

  const active = TABS.find((t) => t.id === activeId) ?? TABS[0];

  const copyCommand = () => copy(active.command, commandRef.current);

  return (
    <MotionConfig reducedMotion="user">
      <section id="agents" className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">05 / Works with your stack</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Wrap your agent with one flag.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-pretty text-[var(--text-muted)]">
              Commit dbvalet.toml so role policy lives in Git review, without storing any address or secret.
            </p>
          </div>

          {/* Tab selector with monochrome brand marks */}
          <div
            role="tablist"
            aria-label="Agent examples"
            className="mt-10 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5"
          >
            {TABS.map((tab) => {
              const isSelected = tab.id === active.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveId(tab.id);
                    resetCopy();
                  }}
                  className={`press-tactile relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[var(--cta-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="agent-tab-indicator"
                      transition={SPRING}
                      className="absolute inset-0 rounded-lg bg-[var(--cta-bg)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <AgentIcon kind={tab.icon} />
                    <span>{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active tab content */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={{ opacity: 0, filter: 'blur(2px)', y: 4 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, filter: 'blur(2px)', y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12"
            >
              {/* Left: Command + Output */}
              <div className="terminal-frame flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-7">
                <div>
                  <p className="text-sm leading-relaxed text-zinc-300">{active.summary}</p>

                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/45 px-4 py-3">
                    <code ref={commandRef} className="overflow-x-auto font-mono-code text-[13px] text-white">
                      <span className="mr-2 select-none text-emerald-400">$</span>
                      {active.command}
                    </code>
                    <button
                      type="button"
                      onClick={copyCommand}
                      aria-label={copied ? 'Copied command' : 'Copy command'}
                      className="press-tactile inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono-code text-[11px] text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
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

                <div className="mt-5 rounded-xl border border-white/8 bg-white/[0.02] p-4 font-mono-code text-xs leading-relaxed text-zinc-400">
                  {active.output.map((line, i) => (
                    <div
                      key={i}
                      className={i === 0 ? 'font-medium text-zinc-200' : 'mt-1 text-zinc-400'}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Syntax-highlighted dbvalet.toml */}
              <SpotlightCard className="surface-panel specular-top flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="font-mono-code text-xs font-medium text-[var(--text-primary)]">
                      dbvalet.toml
                    </span>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--accent-bright)]">
                      safe to commit
                    </span>
                  </div>
                  <div className="mt-4 overflow-x-auto font-mono-code text-[12.5px] leading-relaxed">
                    {active.toml.map((row, idx) => {
                      if (row.kind === 'blank') return <div key={idx} className="h-3" />;
                      if (row.kind === 'section') {
                        return (
                          <div key={idx} className="font-medium text-[var(--accent)]">
                            {row.section}
                          </div>
                        );
                      }
                      return (
                        <div key={idx} className="whitespace-pre-wrap break-words text-[var(--text-secondary)]">
                          <span className="text-[var(--text-primary)]">{row.key}</span>
                          <span className="text-[var(--text-muted)]"> = </span>
                          <span>{row.value}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-5 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-[var(--text-muted)]">
                  Contains only role names, group memberships, and TTL caps. Connection strings and passwords live exclusively in your OS keychain.
                </p>
              </SpotlightCard>
            </motion.div>
          </AnimatePresence>

          {/* Compatibility matrix with monochrome SVG icons */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PROVIDERS.map((provider) => (
              <SpotlightCard
                key={provider.name}
                className="surface-panel rounded-xl p-4"
              >
                <div className="flex items-center gap-2">
                  <ProviderIcon id={provider.id} />
                  <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                    {provider.name}
                  </h3>
                </div>
                <p className="mt-2 font-mono-code text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {provider.note}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
