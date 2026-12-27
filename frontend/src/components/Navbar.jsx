import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon';
import { useActiveSection } from '../lib/useActiveSection';
import { useSiteData } from '../lib/siteData';

const links = [
  { to: '/home', label: 'Profile', icon: 'user' },
  { to: '/home#projects', label: 'Projects', icon: 'grid' },
  { to: '/home#skills', label: 'Skills' },
  { to: '/home#experience', label: 'Experience' },
  { to: '/resume', label: 'Resume', icon: 'file' },
  { to: '/contact', label: 'Contact', icon: 'mail' }
];
// Phones and tablets get the main four; Skills and Experience are further down the same page.
const mainLinks = links.filter(link => link.icon);

const sections = links.filter(link => link.to.includes('#')).map(link => link.to.split('#')[1]);
const mainSections = ['projects'];

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

function useIsCurrent() {
  const { pathname } = useLocation();
  const section = useActiveSection(sections, pathname === '/home');
  const page = pathname.startsWith('/projects/') ? '/home#projects' : pathname;
  return (to, shownSections = sections) =>
    to === (page === '/home' && shownSections.includes(section) ? `/home#${section}` : page);
}

const ThemeButton = ({ theme, onToggle }) => (
  <button type="button" onClick={onToggle} className="icon-btn" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
    <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
  </button>
);

function Navbar({ theme, onToggleTheme, onOpenMenu }) {
  const { person } = useSiteData();
  const isCurrent = useIsCurrent();

  return (
    <>
      {/* Laptop and desktop: the profile stays beside the page */}
      <header className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line py-10 pr-8 lg:flex print:hidden">
        <Link to="/home" className="rounded-lg">
          <span className="block text-2xl font-bold tracking-tight [font-stretch:112%]">{person.name}</span>
          <span className="mt-1 block text-muted">{person.role}</span>
        </Link>
        <button
          type="button"
          onClick={onOpenMenu}
          className="mt-8 flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left text-[0.9375rem] text-muted transition-colors hover:border-brand hover:text-brand"
        >
          <Icon name="search" className="h-4 w-4" />
          <span className="flex-1">Find or go to</span>
          <kbd className="font-sans text-sm">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
        </button>
        <nav aria-label="Main" className="mt-6">
          <ul className="space-y-0.5">
            {links.map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={isCurrent(to) ? 'true' : undefined}
                  className="flex min-h-10 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:text-ink aria-[current]:bg-brand-soft aria-[current]:text-brand"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="-ml-3 mt-auto flex pt-8">
          <a href={person.github} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="GitHub"><Icon name="github" /></a>
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="LinkedIn"><Icon name="linkedin" /></a>
          <a href={`mailto:${person.email}`} className="icon-btn" aria-label="Email"><Icon name="mail" /></a>
          <ThemeButton theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>

      {/* Phone and tablet */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper pt-[env(safe-area-inset-top)] lg:hidden print:hidden">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-1 pl-5 pr-3 md:px-8">
          <Link to="/home" className="mr-auto flex min-h-11 min-w-0 flex-col justify-center rounded-lg">
            <span className="block truncate text-lg font-bold leading-tight [font-stretch:112%]">{person.name}</span>
            <span className="block truncate text-sm text-muted">{person.role}</span>
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex">
              {mainLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    aria-current={isCurrent(to, mainSections) ? 'true' : undefined}
                    className="flex min-h-11 items-center rounded-lg px-3 font-medium text-muted hover:text-ink aria-[current]:text-brand"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" onClick={onOpenMenu} className="icon-btn" aria-label="Find or go to"><Icon name="search" /></button>
          <ThemeButton theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
        <ul className="grid grid-cols-4">
          {mainLinks.map(({ to, label, icon }) => (
            <li key={to}>
              <Link
                to={to}
                aria-current={isCurrent(to, mainSections) ? 'true' : undefined}
                className="flex h-16 flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium text-muted outline-offset-[-2px] aria-[current]:text-brand"
              >
                <Icon name={icon} className="h-[22px] w-[22px]" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default Navbar;
