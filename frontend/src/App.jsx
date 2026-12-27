import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation, useNavigationType } from 'react-router-dom';
import Navbar from './components/Navbar';
import QuickMenu from './components/QuickMenu';
import Home from './pages/Home';
import { useTheme } from './lib/theme';

const Contact = lazy(() => import('./pages/Contact'));
const Resume = lazy(() => import('./pages/Resume'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Admin = lazy(() => import('./pages/Admin'));

// New pages start at the top, and /home#projects goes to that section. Back and forward keep the browser's own position.
function useScrollOnNavigate(main) {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const last = useRef(null);

  useEffect(() => {
    const from = last.current;
    last.current = pathname;
    if (type === 'POP' && from !== null) return;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: from === pathname ? 'auto' : 'instant' });
    } else if (type === 'PUSH') {
      window.scrollTo({ top: 0, behavior: from === pathname ? 'auto' : 'instant' });
    }
    if (from !== null && from !== pathname) main.current?.focus({ preventScroll: true });
  }, [pathname, hash, key, type, main]);
}

const NotFound = () => (
  <div className="py-16">
    <h1 className="text-3xl font-semibold">Page not found</h1>
    <p className="mt-2 text-muted">The address may be old or mistyped.</p>
    <Link to="/home" className="btn btn-primary mt-6">Go to the profile</Link>
  </div>
);

function App() {
  const [theme, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef(null);
  useScrollOnNavigate(main);

  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onKeyDown = e => {
      const typing = e.target.closest?.('input, textarea, select');
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        setMenuOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="mx-auto min-h-dvh max-w-[76rem] lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:px-10 print:block print:max-w-none print:p-0">
      <a href="#main" className="sr-only z-30 rounded-lg bg-brand-solid px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <Navbar theme={theme} onToggleTheme={toggleTheme} onOpenMenu={openMenu} />
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 md:pb-16 lg:mx-0 lg:max-w-none lg:pl-16 lg:pr-0 print:max-w-none print:p-0"
      >
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/projects" element={<Navigate to="/home#projects" replace />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <QuickMenu open={menuOpen} onClose={closeMenu} theme={theme} onToggleTheme={toggleTheme} />
    </div>
  );
}

export default App;
