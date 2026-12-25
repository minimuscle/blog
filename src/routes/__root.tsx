import { createRootRoute, Link, Outlet, useRouter } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { Menu, Sun, Moon, Monitor, Search, X, ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { topicsQuery } from '../api';
export const Route = createRootRoute({
  component: Layout,
  notFoundComponent: () => (
    <p className="wrap">
      Page not found. <Link to="/">Home</Link>
    </p>
  ),
});
function Beetle() {
  return (
    <svg aria-hidden="true" width="36" height="42" viewBox="0 0 36 42" fill="none" stroke="var(--green)" strokeWidth="2.4" strokeLinecap="round">
      <path d="M14 9 10 4M22 9l4-5M11 15a7 7 0 0 1 14 0M7 20l-4-5m4 11H2m7 6-5 5m25-17 4-5m-4 11h5m-7 6 5 5M18 15v23" />
      <path d="M9 15h18C39 45-3 45 9 15Z" />
    </svg>
  );
}
function Layout() {
  const [panel, set] = useState('');
  const [mode, setMode] = useState(document.documentElement.dataset.mode ?? 'system');
  const router = useRouter();
  const topics = useQuery({ ...topicsQuery, enabled: panel === 'topics' });
  useEffect(() => router.subscribe('onResolved', () => set('')), [router]);
  useEffect(() => {
    function dismiss(e: Event) {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : e.target instanceof Element && !e.target.closest('.mast')) set('');
    }
    document.addEventListener('keydown', dismiss);
    document.addEventListener('click', dismiss);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('click', dismiss);
    };
  }, []);
  function toggle(name: string) {
    set(panel === name ? '' : name);
  }
  return (
    <>
      <header className="mast">
        <div className="mast__row">
          <Link to="/" className="brand">
            <Beetle />
            The Bug Report
          </Link>
          <nav className={'mast__nav ' + (panel === 'menu' ? 'mast__nav--show' : '')}>
            <Link to="/" activeOptions={{ exact: true }}>
              Home
            </Link>
            <button onClick={() => toggle('topics')} aria-expanded={panel === 'topics'}>
              Topics <ChevronDown size={15} />
            </button>
            <Link to="/archive">Archive</Link>
            <Link to="/about">About</Link>
          </nav>
          <Link aria-label="Search" to="/archive" search={{ q: '', category: 0 }}>
            <Search />
          </Link>
          <button aria-label="Appearance" aria-expanded={panel === 'mode'} onClick={() => toggle('mode')}>
            {mode === 'dark' ? <Sun /> : mode === 'light' ? <Moon /> : <Monitor />}
          </button>
          <button className="mast__menu" aria-label="Menu" onClick={() => toggle('menu')}>
            {panel === 'menu' ? <X /> : <Menu />}
          </button>
        </div>
        {panel === 'topics' && (
          <div className="mast__panel">
            {topics.data?.map((t) => (
              <Link key={t.id} to="/archive" search={{ category: t.id, q: '' }}>
                {t.name}
              </Link>
            ))}
            <Link to="/archive">All posts</Link>
          </div>
        )}
        {panel === 'mode' && (
          <div className="mast__panel">
            {['system', 'light', 'dark'].map((m) => (
              <button
                key={m}
                aria-pressed={m === mode}
                onClick={() => {
                  document.documentElement.dataset.mode = m;
                  setMode(m);
                  set('');
                  try {
                    localStorage.setItem('br-mode', m);
                  } catch {
                    /* session only */
                  }
                }}
              >
                {m === 'system' ? 'Use browser' : m}
              </button>
            ))}
          </div>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="wrap">
        The Bug Report <Link to="/about">Josh &amp; Nathan</Link>
      </footer>
    </>
  );
}
