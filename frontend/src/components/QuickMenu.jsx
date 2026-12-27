import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useSiteData } from '../lib/siteData';
import { countTech } from '../lib/projects';

const openTab = url => window.open(url, '_blank', 'noopener');

// Jump to any page, project or technology by typing. Opens with Ctrl K, / or the search button.
function QuickMenu({ open, onClose, theme, onToggleTheme }) {
  const dialog = useRef(null);
  const list = useRef(null);
  const navigate = useNavigate();
  const { person, projects, canAsk, resumeUrl } = useSiteData();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState('');

  const items = useMemo(() => {
    const go = to => () => navigate(to);
    return [
      { group: 'Pages', label: 'Profile', icon: 'user', words: 'home about', run: go('/home') },
      { group: 'Pages', label: 'Projects', icon: 'grid', words: 'work apps', run: go('/home#projects') },
      { group: 'Pages', label: 'Skills', icon: 'check', words: 'technologies stack', run: go('/home#skills') },
      { group: 'Pages', label: 'Experience', icon: 'arrowRight', words: 'jobs work history', run: go('/home#experience') },
      { group: 'Pages', label: 'Resume', icon: 'file', words: 'cv print', run: go('/resume') },
      { group: 'Pages', label: 'Contact', icon: 'mail', words: 'message hire', run: go('/contact') },
      ...(canAsk ? [{ group: 'Pages', label: 'Ask about my work', icon: 'search', words: 'ai question', run: go('/home#ask') }] : []),
      ...projects.map(p => ({
        group: 'Projects', label: p.title, note: p.kind, icon: 'grid', words: (p.technologies || []).join(' '), run: go(`/projects/${p._id}`)
      })),
      // Only while typing, to keep the first list short
      ...countTech(projects).map(t => ({
        group: 'Projects by technology', label: t.name, note: `${t.count} ${t.count === 1 ? 'project' : 'projects'}`, icon: 'search',
        typedOnly: true, run: go(`/home?tech=${encodeURIComponent(t.name)}#projects`)
      })),
      {
        group: 'Actions', label: 'Copy email address', note: person.email, icon: 'copy', words: 'mail', stay: true,
        run: () => navigator.clipboard.writeText(person.email).then(() => setNotice('Email address copied'), () => setNotice(person.email))
      },
      { group: 'Actions', label: 'Open resume PDF', icon: 'file', words: 'cv download', run: () => openTab(resumeUrl) },
      { group: 'Actions', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, icon: theme === 'dark' ? 'sun' : 'moon', words: 'color mode', run: onToggleTheme },
      { group: 'Actions', label: 'GitHub', icon: 'github', words: 'code', run: () => openTab(person.github) },
      { group: 'Actions', label: 'LinkedIn', icon: 'linkedin', run: () => openTab(person.linkedin) }
    ];
  }, [canAsk, navigate, onToggleTheme, person, projects, resumeUrl, theme]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter(item => {
    const text = `${item.label} ${item.note || ''} ${item.words || ''}`.toLowerCase();
    return words.length ? words.every(word => text.includes(word)) : !item.typedOnly;
  });

  useEffect(() => {
    if (open) {
      dialog.current.showModal();
      return;
    }
    dialog.current.close();
    // Cleared now, so nothing is lost when someone types right after opening it again
    setQuery('');
    setActive(0);
    setNotice('');
  }, [open]);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, query]);

  const choose = item => {
    if (!item) return;
    if (!item.stay) onClose();
    item.run();
  };

  const onKeyDown = e => {
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move && found.length) {
      e.preventDefault();
      setActive((active + move + found.length) % found.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(found[active]);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Find or go to"
      onClose={onClose}
      onClick={e => e.target === dialog.current && onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-surface p-0 text-ink md:mx-auto md:mt-[12vh] md:h-auto md:max-w-xl md:rounded-lg md:border md:border-line print:hidden"
    >
      <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] md:max-h-[70vh]">
        <div className="flex items-center gap-1 border-b border-line pl-4 pr-1.5">
          <Icon name="search" className="h-5 w-5 text-muted" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-menu-list"
            aria-activedescendant={found[active] ? `quick-${active}` : undefined}
            aria-label="Find a page, project or technology"
            placeholder="Page, project or technology"
            autoComplete="off"
            spellCheck="false"
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0); setNotice(''); }}
            onKeyDown={onKeyDown}
            className="h-14 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted"
          />
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close"><Icon name="close" /></button>
        </div>
        <p role="status" className={notice ? 'border-b border-line bg-brand-soft px-4 py-2.5 font-medium text-brand' : 'sr-only'}>
          {notice || `${found.length} results`}
        </p>
        <ul ref={list} id="quick-menu-list" role="listbox" aria-label="Results" className="flex-1 overflow-y-auto overscroll-contain p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
          {found.map((item, i) => (
            <li key={`${item.group}-${item.label}`} role="presentation">
              {item.group !== found[i - 1]?.group && (
                <p className="px-3 pb-1 pt-3 text-sm font-semibold text-muted">{item.group}</p>
              )}
              <div
                id={`quick-${i}`}
                role="option"
                aria-selected={i === active}
                onClick={() => choose(item)}
                onMouseMove={() => i !== active && setActive(i)}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 aria-selected:bg-brand-soft aria-selected:text-brand"
              >
                <Icon name={item.icon} className="h-[18px] w-[18px] text-muted" />
                <span className="shrink-0 font-medium">{item.label}</span>
                {item.note && <span className="ml-auto truncate pl-2 text-[0.9375rem] text-muted">{item.note}</span>}
              </div>
            </li>
          ))}
          {!found.length && (
            <li role="presentation" className="px-3 py-10 text-center text-muted">Nothing found for “{query}”. Try a project name or a technology.</li>
          )}
        </ul>
      </div>
    </dialog>
  );
}

export default QuickMenu;
