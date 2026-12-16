import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'admin-login',
    q: 'What can dbvalet do to my database with the admin login?',
    a: 'dbvalet uses the admin login only to set up and tear down. During setup, init creates the dbvalet_reader group role and lets it read the tables in the schemas you pick. On each run it creates the temporary login, rolls its password expiry forward, ends its sessions and drops it, and after a write run it hands the objects the login created to the group role. Two changes last: init makes the admin login a member of dbvalet_reader, and tables the admin login creates later in those schemas become readable to it too. The admin login must be a superuser or have CREATEROLE, and it stays in your OS keychain (macOS Keychain or Linux Secret Service). The agent never receives it, only a per-run token for 127.0.0.1. Try dbvalet on a staging database first. Supabase\'s shared pooler (Supavisor) is not supported in v0.1, so use the direct connection host.',
  },
  {
    id: 'why-proxy',
    q: 'Why put a local proxy in front instead of passing a temporary PGPASSWORD directly?',
    a: 'If the agent holds a real temporary database password, anything that reads its environment can connect directly to your remote server from anywhere until expiry, and dbvalet cannot record SQL statements locally. Behind 127.0.0.1, the child only ever sees a run token that stops working the instant the local proxy closes.',
  },
  {
    id: 'cloud-providers',
    q: 'How does dbvalet work with Neon, AWS RDS/Aurora, and Supabase?',
    a: 'Neon is supported; when it requires a plaintext password for CREATE ROLE, dbvalet retries with the short-lived password over TLS. AWS RDS/Aurora and Supabase use custom CAs: download global-bundle.pem (AWS) or prod-ca-2021.crt (Supabase) and pass ?sslrootcert=/absolute/path/to/file when running dbvalet login. On Supabase, use the direct connection host because Supavisor shared pooler is not supported in v0.1.',
  },
  {
    id: 'pg19-warning',
    q: 'Why does PostgreSQL 19 print "WARNING: role password will expire soon"?',
    a: 'Every temporary login sets VALID UNTIL 15 minutes ahead and rolls it forward every 5 minutes (capped at max_ttl_minutes). PostgreSQL 19 enables password_expiration_warning_threshold at 7 days by default, so clients like psql print that harmless warning on connect.',
  },
  {
    id: 'headless-linux',
    q: 'Can I run dbvalet on a headless Linux box or remote dev container?',
    a: 'Yes. Start a session with dbus-run-session and unlock Secret Service with gnome-keyring-daemon --unlock --components=secrets (which reads the keyring password from stdin). The dbvalet CI test suite runs this exact setup against real PostgreSQL 15 through 19.',
  },
  {
    id: 'shared-server',
    q: 'Is dbvalet_reader isolated per database on a shared Postgres server?',
    a: 'PostgreSQL roles are cluster-wide. If you run dbvalet init on two databases on the same server, both join dbvalet_reader. On a multi-tenant server where databases must stay isolated from each other, create a dedicated NOLOGIN group role per database and point dbvalet.toml at it.',
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function EngineeringFaq() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  return (
    <MotionConfig reducedMotion="user">
      <section id="faq" className="border-t border-[var(--border-hairline)] py-20 sm:py-26">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="eyebrow">07 / Engineering FAQ</p>
            <h2 className="display-section mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Operational details, answered directly.
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-[var(--bg-surface-2)]/50 sm:px-6 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-[var(--text-primary)] sm:text-[15px]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm leading-relaxed text-[var(--text-muted)] sm:px-6">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
