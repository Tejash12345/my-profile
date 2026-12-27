import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { experience, skills } from '../../../shared/profile';
import { useSiteData } from '../lib/siteData';
import { usesTech } from '../lib/projects';

const whereUsed = (skill, projects) => ({
  jobs: experience.filter(job => job.tech?.includes(skill)),
  apps: projects.filter(p => usesTech(p, skill) || (skill === 'Vercel' && /\.vercel\.app/.test(p.demo || '')))
});

// Each skill opens to show the jobs and projects behind it.
const Skills = () => {
  const { projects } = useSiteData();
  const [open, setOpen] = useState(skills[0].items[0]);

  return (
    <dl className="mt-6 border-b border-line">
      {skills.map(({ group, items }) => {
        const shown = items.includes(open) ? open : '';
        const used = shown && whereUsed(shown, projects);
        return (
          <div key={group} className="grid gap-3 border-t border-line py-5 sm:grid-cols-[10rem_1fr] sm:gap-7">
            <dt className="font-semibold sm:pt-2.5 lg:pt-1.5">{group}</dt>
            <dd className="min-w-0">
              <ul className="flex flex-wrap gap-2">
                {items.map(skill => {
                  const { jobs, apps } = whereUsed(skill, projects);
                  return (
                    <li key={skill}>
                      {jobs.length || apps.length ? (
                        <button
                          type="button"
                          aria-expanded={open === skill}
                          aria-controls={open === skill ? 'skill-used' : undefined}
                          onClick={() => setOpen(open === skill ? '' : skill)}
                          className="chip"
                        >
                          {skill}
                        </button>
                      ) : (
                        <span className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] text-muted lg:min-h-9">{skill}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {used && (
                <div id="skill-used" className="mt-3 rounded-lg bg-brand-soft px-4 py-2">
                  {used.jobs.length > 0 && (
                    <p className="py-1.5"><span className="font-semibold">{shown}</span> at work: {used.jobs.map(job => job.org).join(', ')}</p>
                  )}
                  {used.apps.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4">
                      <p className="py-1.5"><span className="font-semibold">{shown}</span> in projects:</p>
                      {used.apps.map(project => (
                        <Link key={project._id} to={`/projects/${project._id}`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand hover:underline lg:min-h-9">
                          {project.title} <Icon name="arrowRight" className="h-4 w-4" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

export default Skills;
