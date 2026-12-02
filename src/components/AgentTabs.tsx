import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';

interface TabConfig {
  id: string;
  label: string;
  summary: string;
  command: string;
  toml: string;
  output: string[];
}

const TABS: TabConfig[] = [
  {
    id: 'claude',
    label: 'Claude Code',
    summary:
      'Launch Claude Code with a read-only temporary login. Claude queries the schema through standard PG* environment variables.',
    command: 'dbvalet run -- claude',
    toml: `[databases.app]
max_ttl_minutes = 480

[databases.app.roles]
reader = { member_of = "dbvalet_reader", read_only = true }`,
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
    summary:
      'Wrap Codex CLI directly. If the agent prints its environment or logs a connection string, only the run token appears.',
    command: 'dbvalet run -- codex',
    toml: `[databases.app]
max_ttl_minutes = 480

[databases.app.roles]
reader = { member_of = "dbvalet_reader", read_only = true }`,
    output: [
      '$ dbvalet run -- codex',
      'Codex inherits PGHOST=127.0.0.1 PGPORT=54321 PGDATABASE=app',
      'inherited DATABASE_URL and PG* from parent shell cleared first',
      'every query logged to ~/.local/state/dbvalet/runs/<run-id>',
    ],
  },
  {
    id: 'cursor',
    label: 'Cursor',
    summary:
      'Start a Cursor agent task or terminal command inside dbvalet. Add --no-sql-log when you want SQL text kept off disk.',
    command: 'dbvalet run --no-sql-log -- cursor-agent',
    toml: `[databases.app]
max_ttl_minutes = 240

[databases.app.roles]
reader = { member_of = "dbvalet_reader", read_only = true }`,
    output: [
      '$ dbvalet run --no-sql-log -- cursor-agent',
      'sql_log: disabled (statement text and command arguments stay off disk)',
      'temporary login expires 15m ahead, capped at 240m max_ttl',
      'returns the child command exit code when finished',
    ],
  },
  {
    id: 'psql',
    label: 'psql & scripts',
    summary:
      'Any tool that understands PostgreSQL environment variables works out of the box, including psql, scripts, and test runners.',
    command: "dbvalet run -- psql -c 'SELECT count(*) FROM orders'",
    toml: `[databases.app]
max_ttl_minutes = 480

[databases.app.roles]
reader = { member_of = "dbvalet_reader", read_only = true }`,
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
    summary:
      'When an agent needs write access, grant a dedicated NOLOGIN group role only what it should touch and declare it in dbvalet.toml.',
    command: 'dbvalet run --role writer -- claude',
    toml: `[databases.app]
max_ttl_minutes = 120

[databases.app.roles]
reader = { member_of = "dbvalet_reader", read_only = true }
writer = { member_of = "app_writer", read_only = false }`,
    output: [
      '$ dbvalet run --role writer -- claude',
      'doctor & run refuse superuser, CREATEROLE, BYPASSRLS, REPLICATION, or pg_* roles',
      'objects created by the temporary login are reassigned to `app_writer` before drop',
      'changes to dbvalet.toml live in Git and show up in code review',
    ],
  },
];

const PROVIDERS = [
  {
    name: 'PostgreSQL 15-19',
    note: 'Tested in CI against real PostgreSQL 15 through 19. Refuses EOL PostgreSQL 14.',
  },
  {
    name: 'Neon',
    note: 'Works with direct and -pooler endpoints (TLS + channel_binding=require).',
  },
  {
    name: 'AWS RDS & Aurora',
    note: 'Pass ?sslrootcert=/path/to/global-bundle.pem (or regional CA bundle) at login.',
  },
  {
    name: 'Supabase (direct)',
    note: 'Use the direct host with ?sslrootcert=/path/to/prod-ca-2021.crt.',
  },
  {
    name: 'Local Postgres',
    note: 'Add --allow-plaintext for loopback hosts (localhost, 127.0.0.1, ::1) only.',
  },
];

const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.35 };

export function AgentTabs() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const [copied, setCopied] = useState(false);

  const active = TABS.find((t) => t.id === activeId) ?? TABS[0];

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(active.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission errors.
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="agents" className="border-t border-[var(--border-hairline)] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">02 / Works with any command</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Wrap your agent with one flag.{' '}
              <span className="text-[var(--text-muted)]">
                Commit dbvalet.toml so role policy lives in Git review, without storing any address or secret.
              </span>
            </h2>
          </div>

          {/* Tab selector */}
          <div className="mt-10 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5">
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
                    setCopied(false);
                  }}
                  className={`press-tactile relative rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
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
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active tab content */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12"
            >
              {/* Left: Command + Output */}
              <div className="terminal-frame flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-7">
                <div>
                  <p className="text-sm leading-relaxed text-zinc-300">{active.summary}</p>

                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3">
                    <code className="overflow-x-auto font-mono-code text-[13px] text-white">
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
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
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

              {/* Right: dbvalet.toml */}
              <div className="surface-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="font-mono-code text-xs font-medium text-[var(--text-primary)]">
                      dbvalet.toml
                    </span>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--accent-bright)]">
                      safe to commit
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono-code text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                    <code>{active.toml}</code>
                  </pre>
                </div>

                <p className="mt-5 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-[var(--text-muted)]">
                  Contains only role names, group memberships, and TTL caps. Connection strings and passwords live exclusively in your OS keychain.
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Compatibility strip */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PROVIDERS.map((provider) => (
              <div key={provider.name} className="surface-panel rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                  <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                    {provider.name}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {provider.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
