import CopyButton from '../components/CopyButton';
import Icon from '../components/Icon';
import { achievements, education, experience, skills } from '../../../shared/profile';
import { shortUrl } from '../lib/projects';
import { usePageTitle } from '../lib/usePageTitle';
import { useSiteData } from '../lib/siteData';

const Section = ({ title, children }) => (
  <section className="border-t border-line pt-5 print:pt-2">
    <h2 className="text-xl font-semibold text-brand">{title}</h2>
    <div className="mt-3 space-y-6 print:mt-1 print:space-y-2">{children}</div>
  </section>
);

const Entry = ({ title, org, period, place, points = [] }) => (
  <div className="avoid-break">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6">
      <h3 className="text-lg font-semibold leading-snug">{title}</h3>
      <p className="text-[0.9375rem] text-muted">{period}</p>
    </div>
    <p>{org}<span className="text-muted">, {place}</span></p>
    {points.length > 0 && (
      <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-muted print:space-y-0.5">
        {points.map(point => <li key={point}>{point}</li>)}
      </ul>
    )}
  </div>
);

const Resume = () => {
  const { person, projects, resumeUrl } = useSiteData();
  usePageTitle('Resume');

  const contacts = [
    { text: person.email, href: `mailto:${person.email}` },
    { text: person.phone, href: `tel:${person.phone.replace(/[^\d+]/g, '')}` },
    ...[person.website, person.linkedin, person.github].map(url => ({ text: shortUrl(url), href: url }))
  ];

  return (
    <div className="pt-8 lg:pt-14 print:pt-0">
      <div className="flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={() => window.print()} className="btn btn-primary w-full sm:w-auto"><Icon name="print" /> Print or save</button>
        <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-plain flex-1 sm:flex-none">Resume PDF <Icon name="external" className="h-4 w-4" /></a>
        <CopyButton text={`${window.location.origin}/resume`} className="btn btn-plain flex-1 sm:flex-none">Copy link</CopyButton>
      </div>

      <article className="resume mt-6 space-y-8 md:rounded-lg md:border md:border-line md:bg-surface md:p-10 print:mt-0 print:space-y-2.5 print:border-0 print:p-0">
        <header>
          <h1 className="text-[2.125rem] font-semibold leading-tight md:text-4xl">{person.name}</h1>
          <p className="mt-1 text-lg">{person.role}<span className="text-muted">, {person.location}</span></p>
          <ul className="mt-2 flex flex-wrap gap-x-5 text-[0.9375rem]">
            {contacts.map(({ text, href }) => (
              <li key={text}>
                <a href={href} className="inline-flex min-h-11 items-center break-all text-brand hover:underline lg:min-h-8 print:min-h-0">{text}</a>
              </li>
            ))}
          </ul>
          <p className="mt-3 max-w-[70ch] leading-relaxed print:max-w-none print:leading-normal">{person.bio}</p>
        </header>

        <Section title="Experience">
          {experience.map(({ role, ...job }) => <Entry key={role} title={role} {...job} />)}
        </Section>

        <Section title="Projects">
          <ul className="space-y-4 print:space-y-1.5">
            {projects.map(({ _id, title, description, technologies = [], demo }) => (
              <li key={_id} className="avoid-break">
                <p className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <span className="text-lg font-semibold">{title}</span>
                  {demo && <a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[0.9375rem] text-brand hover:underline lg:min-h-0 print:min-h-0">{shortUrl(demo)}</a>}
                </p>
                <p>{description} <span className="text-muted">{technologies.join(', ')}.</span></p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Skills">
          <dl className="space-y-2 print:space-y-0.5">
            {skills.map(({ group, items }) => (
              <div key={group} className="gap-x-6 sm:grid sm:grid-cols-[10rem_1fr] print:grid print:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{group}</dt>
                <dd>{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Education">
          {education.map(item => <Entry key={item.title} {...item} />)}
        </Section>

        <Section title="Achievements">
          <ul className="avoid-break list-disc space-y-1.5 pl-5 marker:text-muted print:space-y-0.5">
            {achievements.map(item => <li key={item}>{item}</li>)}
          </ul>
        </Section>
      </article>
    </div>
  );
};

export default Resume;
