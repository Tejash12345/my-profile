import { Link, useParams } from 'react-router-dom';
import CopyButton from '../components/CopyButton';
import Icon from '../components/Icon';
import LikeButton from '../components/LikeButton';
import ProjectImage from '../components/ProjectImage';
import { defaultProjects } from '../../../shared/projects';
import { shortUrl } from '../lib/projects';
import { usePageTitle } from '../lib/usePageTitle';
import { useSiteData } from '../lib/siteData';

const canShare = Boolean(navigator.share);

const ShareButton = ({ title }) => {
  const url = window.location.href;
  const className = 'btn btn-plain flex-1 sm:flex-none';
  if (!canShare) return <CopyButton text={url} className={className}>Copy link</CopyButton>;
  return (
    <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className={className}>
      <Icon name="share" /> Share
    </button>
  );
};

const Neighbour = ({ project, next }) => (
  <Link to={`/projects/${project._id}`} className={`group flex min-h-11 flex-1 flex-col py-4 ${next ? 'items-end text-right' : ''}`}>
    <span className="flex items-center gap-1.5 text-[0.9375rem] text-muted">
      {!next && <Icon name="arrowLeft" className="h-4 w-4" />}
      {next ? 'Next' : 'Previous'}
      {next && <Icon name="arrowRight" className="h-4 w-4" />}
    </span>
    <span className="font-semibold group-hover:text-brand">{project.title}</span>
  </Link>
);

const ProjectDetail = () => {
  const { id } = useParams();
  const { projects, projectsLoaded } = useSiteData();
  const list = projects.some(p => p._id === id) ? projects : defaultProjects; // Keeps older links working
  const index = list.findIndex(p => p._id === id);
  const project = list[index];
  usePageTitle(project?.title || 'Project');

  const back = (
    <Link to="/home#projects" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 pr-2 font-semibold text-muted hover:text-brand">
      <Icon name="arrowLeft" className="h-4 w-4" /> All projects
    </Link>
  );

  if (!project) {
    return (
      <div className="pt-6 lg:pt-14">
        {back}
        {projectsLoaded ? (
          <>
            <h1 className="mt-4 text-3xl font-semibold">Project not found</h1>
            <p className="mt-2 text-muted">It may have been renamed or removed. The full list is one step back.</p>
          </>
        ) : (
          <p role="status" className="mt-4 text-muted">Loading project…</p>
        )}
      </div>
    );
  }

  const { title, kind, description, technologies = [], highlights = [], demo, github } = project;

  return (
    <article className="pt-4 lg:pt-14">
      {back}
      <h1 className="mt-3 text-[2.125rem] font-semibold leading-tight md:text-5xl">{title}</h1>
      {kind && <p className="mt-1 text-lg text-muted">{kind}</p>}
      <ProjectImage key={project._id} project={project} eager className="mt-6" />

      <div className="mt-6 flex flex-wrap gap-3">
        {demo && (
          <a href={demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
            Open live app <Icon name="external" className="h-4 w-4" />
          </a>
        )}
        {github && (
          <a href={github} target="_blank" rel="noopener noreferrer" className="btn btn-plain flex-1 sm:flex-none">
            <Icon name="github" /> Code
          </a>
        )}
        <ShareButton key={project._id} title={title} />
        <LikeButton key={`like-${project._id}`} project={project} className="btn btn-plain flex-1 sm:flex-none" />
      </div>
      {demo && <p className="mt-3 break-all text-[0.9375rem] text-muted">{shortUrl(demo)}</p>}

      <p className="mt-9 max-w-[60ch] text-lg leading-relaxed">{description}</p>

      <div className="mt-9 grid gap-9 sm:grid-cols-2 sm:gap-10">
        {highlights.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold">What it does</h2>
            <ul className="mt-3 border-b border-line">
              {highlights.map(item => (
                <li key={item} className="border-t border-line py-2.5">{item}</li>
              ))}
            </ul>
          </section>
        )}
        {technologies.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold">Built with</h2>
            <p className="mt-1 text-[0.9375rem] text-muted">Choose one to see every project that uses it.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {technologies.map(tech => (
                <li key={tech}>
                  <Link to={`/home?tech=${encodeURIComponent(tech)}#projects`} className="chip hover:border-brand hover:text-brand">{tech}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {list.length > 1 && (
        <nav aria-label="Other projects" className="mt-12 flex gap-6 border-t border-line">
          <Neighbour project={list[(index - 1 + list.length) % list.length]} />
          <Neighbour project={list[(index + 1) % list.length]} next />
        </nav>
      )}
    </article>
  );
};

export default ProjectDetail;
