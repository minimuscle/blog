import { createRootRoute, Link, Outlet, useRouter } from '@tanstack/react-router';
import { useState, useEffect, useSyncExternalStore } from 'react';
import { Menu, Sun, Moon, Search, X, ChevronDown } from 'lucide-react';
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
const scheme = window.matchMedia('(prefers-color-scheme: dark)');
function subscribe(change: () => void) {
  scheme.addEventListener('change', change);
  return () => scheme.removeEventListener('change', change);
}
function Layout() {
  const [panel, set] = useState('');
  const [mode, setMode] = useState(document.documentElement.dataset.mode);
  const prefersDark = useSyncExternalStore(subscribe, () => scheme.matches);
  const dark = mode ? mode === 'dark' : prefersDark;
  function switchMode() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.mode = next;
    setMode(next);
    set('');
    try {
      localStorage.setItem('br-mode', next);
    } catch {
      /* session only */
    }
  }
  const router = useRouter();
  const topics = useQuery({ ...topicsQuery, enabled: panel === 'topics' });
  useEffect(() => router.subscribe('onResolved', () => set('')), [router]);
  useEffect(() => {
    function dismiss(e: Event) {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !e.composedPath().some((el) => el instanceof Element && el.classList.contains('mast')))
        set('');
    }
    document.addEventListener('keydown', dismiss);
    document.addEventListener('click', dismiss);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('click', dismiss);
    };
  }, []);

  return (
    <>
      <header className="mast">
        <div className="mast__row">
          <Link to="/" className="brand">
            <Beetle />
            The Bug Report
          </Link>
          <nav className={'mast__nav ' + (panel ? 'mast__nav--show' : '')}>
            <Link to="/" activeOptions={{ exact: true }}>
              Home
            </Link>
            <div className="mast__topics">
              <button
                onClick={() => set(panel === 'topics' ? (window.matchMedia('(max-width: 800px)').matches ? 'menu' : '') : 'topics')}
                aria-expanded={panel === 'topics'}
              >
                Topics <ChevronDown size={15} />
              </button>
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
            </div>
            <Link to="/archive">Archive</Link>
            <Link to="/about">About</Link>
          </nav>
          <Link aria-label="Search" to="/archive" search={{ q: '', category: 0 }}>
            <Search />
          </Link>
          <button aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={switchMode}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="mast__menu" aria-label="Menu" aria-expanded={!!panel} onClick={() => set(panel ? '' : 'menu')}>
            {panel ? <X /> : <Menu />}
          </button>
        </div>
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
