import { useEffect, useRef, useState } from 'react';
import CopyButton from '../components/CopyButton';
import Icon from '../components/Icon';
import { api } from '../lib/api';
import { usePageTitle } from '../lib/usePageTitle';
import { useSiteData } from '../lib/siteData';

const EMPTY = { name: '', email: '', message: '' };

const check = ({ name, email, message }) => ({
  ...(!name.trim() && { name: 'Enter your name.' }),
  ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && { email: 'Enter an email address like name@example.com.' }),
  ...(message.trim().length < 10 && { message: 'Write at least 10 characters.' })
});

// The same message, ready in the visitor's own email app
const mailLink = (to, { name, message }) =>
  `mailto:${to}?subject=${encodeURIComponent(`Message from ${name.trim() || 'your profile site'}`)}&body=${encodeURIComponent(message.trim())}`;

// "https://github.com/name" -> "name"
const userName = url => url.split('/').filter(Boolean).pop();

const Field = ({ label, name, error, as: Tag = 'input', ...props }) => (
  <div>
    <label htmlFor={name} className="mb-1.5 block font-semibold">{label}</label>
    <Tag
      id={name}
      name={name}
      className="field"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${name}-error` : undefined}
      {...props}
    />
    {error && <p id={`${name}-error`} className="mt-1.5 text-[0.9375rem] text-danger">{error}</p>}
  </div>
);

const ContactForm = () => {
  const { person } = useSiteData();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [open, setOpen] = useState(true); // false when the server cannot take messages
  const formRef = useRef(null);
  const sentRef = useRef(null);

  useEffect(() => {
    api.get('/contact').then(res => setOpen(res.data?.open !== false)).catch(() => {});
  }, []);

  useEffect(() => {
    if (sent) sentRef.current.focus();
  }, [sent]);

  const showErrors = found => {
    setErrors(found);
    formRef.current.elements[Object.keys(found)[0]]?.focus();
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const found = check(form);
    if (Object.keys(found).length) return showErrors(found);
    if (!open) {
      window.location.href = mailLink(person.email, form);
      return;
    }
    setSending(true);
    setFailure('');
    try {
      const res = await api.post('/contact', { ...form, website: formRef.current.elements.website.value }, { timeout: 25000 });
      if (!res.data?.saved) throw new Error('Not saved');
      setSent(form);
      setForm(EMPTY);
    } catch (err) {
      const answer = err.response?.data;
      if (answer?.fields) showErrors(answer.fields);
      else setFailure(answer?.error || 'The server did not answer.');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div ref={sentRef} tabIndex={-1} className="rounded-lg border border-line bg-surface p-6 outline-none">
        <p className="flex items-center gap-2 text-xl font-semibold"><Icon name="check" className="h-6 w-6 text-good" /> Message sent</p>
        <p className="mt-2 text-muted">
          It is saved in my inbox on this site, and I will reply to <span className="font-semibold text-ink [overflow-wrap:anywhere]">{sent.email}</span>. If it is urgent, please call.
        </p>
        <blockquote className="mt-4 max-h-48 overflow-y-auto whitespace-pre-wrap break-words border-l-2 border-line pl-4">{sent.message}</blockquote>
        <button type="button" onClick={() => setSent(null)} className="btn btn-plain mt-5">Write another</button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Your name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" maxLength={100} />
      <Field label="Your email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" inputMode="email" maxLength={200} />
      <Field as="textarea" label="Message" name="message" rows={6} value={form.message} onChange={handleChange} error={errors.message} maxLength={4000} />
      {/* Hidden from people; bots fill it in */}
      <div className="hidden" aria-hidden="true">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {failure && (
        <div role="alert" className="rounded-lg border border-danger px-4 py-3">
          <p className="font-semibold text-danger">Your message was not sent</p>
          <p className="mt-1">{failure} Your text is still here.</p>
          <a href={mailLink(person.email, form)} className="text-link mt-1 inline-flex min-h-11 items-center">Send it from your email app</a>
        </div>
      )}
      {!open && (
        <p className="rounded-lg bg-brand-soft px-4 py-3">
          Messages cannot be saved on this site right now. The button opens your email app with your text in it.
        </p>
      )}
      <button type="submit" disabled={sending} className="btn btn-primary w-full sm:w-auto sm:min-w-44">
        {sending ? 'Sending…' : open ? 'Send message' : 'Open email app'}
      </button>
    </form>
  );
};

const Contact = () => {
  const { person } = useSiteData();
  usePageTitle('Contact');

  const direct = [
    { label: 'Email', text: person.email, href: `mailto:${person.email}`, icon: 'mail', copy: true },
    { label: 'Phone', text: person.phone, href: `tel:${person.phone.replace(/[^\d+]/g, '')}`, icon: 'phone', copy: true },
    { label: 'LinkedIn', text: userName(person.linkedin), href: person.linkedin, icon: 'linkedin' },
    { label: 'GitHub', text: userName(person.github), href: person.github, icon: 'github' }
  ];

  return (
    <div className="pt-10 lg:pt-20">
      <h1 className="text-[2.125rem] font-semibold leading-tight md:text-5xl">Contact</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-muted">For a job, a project or a question about my work.</p>
      <div className="mt-8 grid gap-12 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-10 lg:mt-12 lg:gap-14">
        <ul className="border-b border-line md:self-start">
          {direct.map(({ label, text, href, icon, copy }) => (
            <li key={label} className="flex items-center border-t border-line">
              <a
                href={href}
                {...(!copy && { target: '_blank', rel: 'noopener noreferrer' })}
                className="flex min-w-0 flex-1 items-center gap-3.5 py-3 hover:text-brand"
              >
                <Icon name={icon} className="h-5 w-5 text-brand" />
                <span className="min-w-0">
                  <span className="block text-sm text-muted">{label}</span>
                  <span className="block truncate font-semibold">{text}</span>
                </span>
              </a>
              {copy && <CopyButton text={text} label={`Copy ${label.toLowerCase()}`} className="icon-btn [&>span]:sr-only" />}
            </li>
          ))}
        </ul>
        <section aria-label="Write a message">
          <ContactForm />
        </section>
      </div>
    </div>
  );
};

export default Contact;
