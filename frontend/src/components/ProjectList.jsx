import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import LikeButton from './LikeButton';
import ProjectImage from './ProjectImage';
import { useSiteData } from '../lib/siteData';
import { countTech, matchesSearch, usesTech } from '../lib/projects';

// The search and the chosen technologies live in the address, so a filtered list can be shared.
function useProjectFilter(projects) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const chosen = (params.get('tech') || '').split(',').filter(Boolean);

  const change = next => {
    const all = { q: query, tech: chosen, ...next };
    setParams(
      { ...(all.q && { q: all.q }), ...(all.tech.length && { tech: all.tech.join(',') }) },
      { replace: true }
    );
  };

  const found = projects.filter(p => matchesSearch(p, query.trim()) && chosen.every(t => usesTech(p, t)));
  return {
    query,
    chosen,
    found,
    search: q => change({ q }),
    toggle: tech => change({ tech: chosen.includes(tech) ? chosen.filter(t => t !== tech) : [...chosen, tech] }),
    clear: () => change({ q: '', tech: [] })
  };
}

const ProjectRow = ({ project, chosen }) => (
  <li className="group relative grid gap-4 border-t border-line py-7 sm:grid-cols-[minmax(0,17rem)_1fr] sm:gap-7">
    <ProjectImage project={project} className="transition-colors group-hover:border-brand sm:self-start" />
    <div className="min-w-0">
      <h3 className="flex flex-wrap items-baseline gap-x-2.5 text-xl font-semibold">
        {/* The whole row opens the project; the links below stay clickable on top of it */}
        <Link to={`/projects/${project._id}`} className="after:absolute after:inset-0 group-hover:text-brand">{project.title}</Link>
        {project.kind && <span className="text-[0.9375rem] font-normal text-muted">{project.kind}</span>}
      </h3>
      <p className="mt-1.5 text-muted">{project.description}</p>
      <p className="mt-2.5 text-[0.9375rem]">
        {project.technologies?.map((tech, i) => (
          <span key={tech} className={chosen.includes(tech) ? 'font-semibold text-brand' : ''}>
            {i > 0 && <span className="font-normal text-muted">, </span>}{tech}
          </span>
        ))}
      </p>
      <div className="relative mt-2 flex w-fit flex-wrap gap-x-6">
        {project.demo && (
          <a href={project.demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand hover:underline" aria-label={`Open app: ${project.title}`}>
            Open app <Icon name="external" className="h-4 w-4" />
          </a>
        )}
        {project.github && (
          <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-muted hover:text-brand" aria-label={`Code of ${project.title} on GitHub`}>
            Code <Icon name="github" className="h-4 w-4" />
          </a>
        )}
        <LikeButton project={project} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-muted hover:text-brand" />
      </div>
    </div>
  </li>
);

// Remembered while a project page is open, so that going back finds the list as it was and the page does not shift
let listWasOpen = false;

const ProjectList = () => {
  const { projects } = useSiteData();
  const { query, chosen, found, search, toggle, clear } = useProjectFilter(projects);
  const [showAll, setShowAll] = useState(listWasOpen);
  const toggleAll = () => {
    listWasOpen = !showAll;
    setShowAll(listWasOpen);
  };

  const tech = useMemo(() => countTech(projects), [projects]);
  // Technologies used only once wait behind a button, unless one of them is chosen.
  const shared = tech.filter(t => t.count > 1);
  const short = shared.length >= 2 && shared.length < tech.length;
  const shown = showAll || !short ? tech : tech.filter(t => t.count > 1 || chosen.includes(t.name));
  const filtered = query.trim() || chosen.length;

  return (
    <>
      <div role="search" className="mt-6">
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={e => search(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects by name, purpose or technology"
            enterKeyHint="search"
            className="field pl-11"
          />
        </div>
        <div role="group" aria-label="Filter by technology" className="mt-3 flex flex-wrap gap-2">
          {shown.map(({ name }) => {
            const on = chosen.includes(name);
            const left = found.filter(p => usesTech(p, name)).length;
            return (
              <button key={name} type="button" aria-pressed={on} disabled={!on && !left} onClick={() => toggle(name)} className="chip">
                {name}
                {on ? <Icon name="close" className="h-3.5 w-3.5" /> : <span className="tabular-nums text-muted">{left}</span>}
              </button>
            );
          })}
          {short && (
            <button type="button" onClick={toggleAll} aria-expanded={showAll} className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-semibold text-brand hover:underline lg:min-h-9">
              {showAll ? 'Show fewer' : `${tech.length - shown.length} more`}
            </button>
          )}
        </div>
        <div className="mt-4 flex min-h-11 items-center gap-4 text-[0.9375rem] text-muted">
          <p role="status">
            {filtered ? `${found.length} of ${projects.length} projects` : `${projects.length} projects`}
          </p>
          {Boolean(filtered) && (
            <button type="button" onClick={clear} className="min-h-11 font-semibold text-brand hover:underline">Clear filters</button>
          )}
        </div>
      </div>

      {found.length ? (
        <ul className="border-b border-line">
          {found.map(project => <ProjectRow key={project._id} project={project} chosen={chosen} />)}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-line px-5 py-12 text-center">
          <p className="text-lg font-semibold">No project matches that</p>
          <p className="mt-1 text-muted">Try a shorter word, or fewer technologies.</p>
          <button type="button" onClick={clear} className="btn btn-plain mt-5">Show all projects</button>
        </div>
      )}
    </>
  );
};

export default ProjectList;
