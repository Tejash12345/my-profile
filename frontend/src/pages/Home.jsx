import { Link } from 'react-router-dom';
import Ask from '../components/Ask';
import CopyButton from '../components/CopyButton';
import Icon from '../components/Icon';
import ProjectList from '../components/ProjectList';
import Skills from '../components/Skills';
import { education, experience } from '../../../shared/profile';
import { usePageTitle } from '../lib/usePageTitle';
import { useSiteData } from '../lib/siteData';

const sectionHead = 'text-[1.625rem] font-semibold leading-tight md:text-3xl';

function Home() {
  const { person, projects, canAsk, resumeUrl } = useSiteData();
  usePageTitle('');
  const [job] = experience;

  const facts = [
    { label: 'Now', value: `${job.role} at ${job.org}`, note: `Since ${job.period.split(' – ')[0]}` },
    { label: 'Based in', value: person.location },
    { label: 'Personal work', value: `${projects.length} apps, live on the web`, to: '/home#projects' },
    { label: 'Studied', value: 'BTech, Electronics and Communication', note: education[0].period.split(' – ')[1] }
  ];

  return (
    <>
      <section className="pb-14 pt-10 md:pb-20 md:pt-14 lg:pt-20">
        {person.photo && (
          <img src={person.photo} alt={person.name} className="mb-6 h-24 w-24 rounded-lg border border-line object-cover md:h-28 md:w-28" />
        )}
        <h1 className="max-w-[18ch] text-[2.125rem] font-semibold leading-[1.1] md:text-5xl lg:text-[3.5rem]">{person.headline}</h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">{person.bio}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/resume" className="btn btn-primary">View resume</Link>
          <Link to="/contact" className="btn btn-plain">Contact me</Link>
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn px-0 text-brand hover:underline sm:px-2">
            Resume PDF <Icon name="external" className="h-4 w-4" />
          </a>
        </div>
        <dl className="mt-10 grid grid-cols-1 border-b border-line sm:grid-cols-2 sm:gap-x-10 md:mt-14">
          {facts.map(({ label, value, note, to }) => (
            <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-x-3 border-t border-line py-3.5 sm:block">
              <dt className="text-[0.9375rem] text-muted">{label}</dt>
              <dd className="font-semibold sm:mt-0.5">
                {to ? <Link to={to} className="-my-2.5 inline-flex min-h-11 items-center text-brand hover:underline">{value}</Link> : value}
                {note && <span className="block text-[0.9375rem] font-normal text-muted">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="projects" className="pb-16 md:pb-24">
        <h2 className={sectionHead}>Projects</h2>
        <p className="mt-2 text-muted">Built on my own time. Every one is live, so open it and try it.</p>
        <ProjectList />
      </section>

      <section id="skills" className="pb-16 md:pb-24">
        <h2 className={sectionHead}>Skills</h2>
        <p className="mt-2 text-muted">Choose one to see where I used it.</p>
        <Skills />
      </section>

      <section id="experience" className="pb-16 md:pb-24">
        <h2 className={sectionHead}>Experience</h2>
        <ol className="mt-6 border-b border-line">
          {[...experience, ...education.map(e => ({ ...e, role: e.title }))].map(({ role, org, period, points }) => (
            <li key={role} className="grid gap-x-7 gap-y-1 border-t border-line py-5 sm:grid-cols-[10rem_1fr]">
              <p className="text-[0.9375rem] text-muted sm:pt-0.5">{period}</p>
              <div>
                <h3 className="text-lg font-semibold leading-snug">{role}</h3>
                <p>{org}</p>
                {points && <p className="mt-1.5 text-muted">{points[0]}</p>}
              </div>
            </li>
          ))}
        </ol>
        <Link to="/resume" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand hover:underline">
          Read the full resume <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </section>

      {canAsk && (
        <section id="ask" className="pb-16 md:pb-24">
          <h2 className={sectionHead}>Ask about my work</h2>
          <p className="mt-2 text-muted">An AI answers from the projects, skills and experience on this site, and from nothing else.</p>
          <Ask />
        </section>
      )}

      <section aria-labelledby="talk" className="rounded-lg bg-brand-soft p-6 md:p-8">
        <h2 id="talk" className={sectionHead}>Hiring, or have a project in mind?</h2>
        <p className="mt-2">Write to me here, or at <span className="break-words font-semibold">{person.email}</span>.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/contact" className="btn btn-primary">Write a message</Link>
          <CopyButton text={person.email}>Copy email</CopyButton>
        </div>
      </section>
    </>
  );
}

export default Home;
