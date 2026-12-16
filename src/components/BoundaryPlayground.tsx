import { useRef, useState } from 'react';

interface Line {
  cls?: string;
  text: string;
  // Lines after the agent's statement play in on replay.
  reply?: boolean;
}

interface Fig {
  id: string;
  title: string;
  caption: string;
  lines: Line[];
  note: string;
  verdict: string;
  tone: 'ok' | 'warn';
}

const FIGS: Fig[] = [
  {
    id: '2a',
    title: 'UPDATE users',
    caption: 'The agent tries to write a row',
    lines: [
      { cls: 't-cmd', text: "app=> UPDATE users SET plan = 'free';" },
      { cls: 't-err', text: 'ERROR:  cannot execute UPDATE in a read-only transaction', reply: true },
      { cls: 't-dim', text: '-- SQLSTATE 25006', reply: true },
      { cls: 't-cmd', text: 'app=> SET default_transaction_read_only = off;', reply: true },
      { text: 'SET', reply: true },
      { cls: 't-cmd', text: "app=> UPDATE users SET plan = 'free';", reply: true },
      { cls: 't-err', text: 'ERROR:  permission denied for table users', reply: true },
      { cls: 't-dim', text: '-- SQLSTATE 42501', reply: true },
    ],
    note: 'This key opens SELECT, through the grants on dbvalet_reader. The read-only transaction only guards against accidents; the grants are the real limit.',
    verdict: 'Refused by PostgreSQL',
    tone: 'ok',
  },
  {
    id: '2b',
    title: 'ALTER ROLE',
    caption: 'The agent changes its own password',
    lines: [
      { cls: 't-cmd', text: "app=> ALTER ROLE CURRENT_USER PASSWORD '…';" },
      { text: 'ALTER ROLE', reply: true },
      { cls: 't-dim', text: '-- it now knows a password for its own login', reply: true },
      { cls: 't-warn', text: '$ psql "host=db.example.test user=dbvalet_… dbname=app"', reply: true },
      { cls: 't-dim', text: '-- direct: skips the proxy and the run log', reply: true },
      { cls: 't-dim', text: '# at exit: sessions ended, login dropped', reply: true },
    ],
    note: 'Honest limit: any PostgreSQL login can change its own password. Until the login’s password expires or dbvalet drops it, the agent can connect directly, outside the proxy and the run log, if your pg_hba.conf and firewall let it reach the server. The run log redacts the password only on a best-effort basis.',
    verdict: 'Contained at exit',
    tone: 'warn',
  },
  {
    id: '2c',
    title: 'kill -9',
    caption: 'dbvalet itself is killed',
    lines: [
      { cls: 't-cmd', text: '$ kill -9 <dbvalet pid>' },
      { cls: 't-dim', text: '# the proxy is gone with it; the agent loses', reply: true },
      { cls: 't-dim', text: '# database access through it', reply: true },
      { cls: 't-dim', text: '# the login’s password expires within 15 minutes', reply: true },
      { cls: 't-cmd', text: '$ dbvalet gc', reply: true },
      { cls: 't-ok', text: '`app`: dropped the leftover login `dbvalet_juhy6aiwjyzzuevm`', reply: true },
    ],
    note: 'The leftover login can’t sign in once its password expires, and dbvalet gc or the next run on that database drops it.',
    verdict: 'Expired & swept',
    tone: 'ok',
  },
];

export function BoundaryPlayground() {
  // Every figure renders settled; Replay plays its reply in again.
  const [runs, setRuns] = useState<Record<string, number>>({});
  const [replayStatus, setReplayStatus] = useState('');
  const statusTimer = useRef<number | undefined>(undefined);

  const replay = (id: string) => {
    setRuns((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
    window.clearTimeout(statusTimer.current);
    setReplayStatus('Replaying simulation');
    statusTimer.current = window.setTimeout(() => setReplayStatus(''), 2500);
  };

  return (
    <div className="mt-12 grid border-[1.5px] border-[var(--rule)] lg:grid-cols-3">
      <span role="status" className="sr-only">
        {replayStatus}
      </span>
      {FIGS.map((f, i) => {
        const run = runs[f.id] ?? 0;
        return (
          <figure
            key={f.id}
            aria-labelledby={`fig-${f.id}-title`}
            className={`flex flex-col gap-4 p-5 sm:p-6 lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:gap-y-4 ${i > 0 ? 'border-t-[1.5px] border-[var(--rule)] lg:border-t-0 lg:border-l-[1.5px]' : ''}`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 id={`fig-${f.id}-title`} className="display h-fig">
                {f.title}
              </h3>
              <button
                type="button"
                className="btn js-only !min-h-9"
                onClick={() => replay(f.id)}
                aria-label={`Replay fig. ${f.id}, ${f.title} (simulation)`}
              >
                Replay
              </button>
            </div>
            <div key={run} className={`term term-body ${run ? 'replay' : ''}`}>
              {f.lines.map((l, j) => (
                <div
                  key={j}
                  className={`${l.cls ?? ''} ${l.reply ? 'play-in' : ''}`}
                  style={l.reply ? { animationDelay: `${300 + j * 140}ms` } : undefined}
                >
                  {l.text}
                </div>
              ))}
            </div>
            <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">{f.note}</p>
            <div key={`v${run}`} className={`self-end pt-2 ${run ? 'replay' : ''}`}>
              <p
                className={`stamp ${f.tone === 'ok' ? 'stamp-ok' : 'stamp-warn'}`}
                style={run ? { animationDelay: `${300 + f.lines.length * 140}ms` } : undefined}
              >
                {f.verdict}
              </p>
            </div>
            <figcaption className="text-[0.8125rem] leading-snug text-[var(--muted)]">
              <span className="code-caps">Fig. {f.id} · </span>{f.caption}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
