import { useCallback, useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { api } from '../lib/api';
import { usePageTitle } from '../lib/usePageTitle';
import { useSiteData } from '../lib/siteData';

const MAX_SIZE = 4 * 1024 * 1024;
const KEY = 'admin-token';

const withToken = token => ({ headers: { 'x-admin-token': token } });
const errorText = err => err.response?.data?.error || 'The server did not answer. Try again.';
const formatDate = date => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const Status = ({ text, isError }) => (
  <p role="status" className={`mt-3 ${isError ? 'text-danger' : 'text-good'}`}>{text}</p>
);

const ResumeUpload = ({ token }) => {
  const { resumeUrl, refreshResume } = useSiteData();
  const [message, setMessage] = useState({ text: '', isError: false });

  const handleChange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf') return setMessage({ text: 'Please choose a PDF file.', isError: true });
    if (file.size > MAX_SIZE) return setMessage({ text: 'The file is too large (maximum 4 MB).', isError: true });
    const formData = new FormData();
    formData.append('resume', file);
    setMessage({ text: 'Uploading…', isError: false });
    try {
      await api.post('/profile/resume/pdf', formData, withToken(token));
      await refreshResume();
      setMessage({ text: `${file.name} is now the resume on this site.`, isError: false });
    } catch (err) {
      setMessage({ text: errorText(err), isError: true });
    }
  };

  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="text-2xl font-semibold">Resume PDF</h2>
      <p className="mt-1 text-muted">The newest upload is what visitors open.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="btn btn-plain cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-brand">
          <Icon name="upload" /> Upload a new PDF
          <input type="file" accept=".pdf" onChange={handleChange} className="sr-only" />
        </label>
        <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn px-2 text-brand hover:underline">
          Open the current one <Icon name="external" className="h-4 w-4" />
        </a>
      </div>
      {message.text && <Status {...message} />}
    </section>
  );
};

const Message = ({ item, onRead, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const { name, email, message, createdAt, read } = item;

  return (
    <li className="border-t border-line py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-lg font-semibold">
          {name}
          {!read && <span className="ml-2 rounded bg-brand-solid px-1.5 py-0.5 align-middle text-sm text-white">New</span>}
        </h3>
        <time dateTime={createdAt} className="text-[0.9375rem] text-muted">{formatDate(createdAt)}</time>
      </div>
      <p className="break-all text-muted">{email}</p>
      <p className="mt-2 max-w-[70ch] whitespace-pre-wrap break-words">{message}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a href={`mailto:${email}?subject=${encodeURIComponent('Re: your message')}`} onClick={() => !read && onRead(item, true)} className="btn btn-primary">Reply</a>
        <button type="button" onClick={() => onRead(item, !read)} className="btn btn-plain">{read ? 'Mark as new' : 'Mark as read'}</button>
        {confirming ? (
          <>
            <button type="button" onClick={() => onDelete(item)} className="btn border border-danger text-danger">Delete for good</button>
            <button type="button" onClick={() => setConfirming(false)} className="btn btn-plain">Keep</button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="icon-btn" aria-label={`Delete the message from ${name}`}><Icon name="trash" /></button>
        )}
      </div>
    </li>
  );
};

const Admin = () => {
  usePageTitle('Inbox');
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY) || '');
  const [typed, setTyped] = useState('');
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');

  const load = useCallback(async key => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/contact/messages', withToken(key));
      sessionStorage.setItem(KEY, key);
      setToken(key);
      setMessages(res.data.messages);
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem(KEY);
        setToken('');
        setError('That token is not right.');
      } else {
        setError(errorText(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    if (saved) load(saved);
  }, [load]);

  const signOut = () => {
    sessionStorage.removeItem(KEY);
    setToken('');
    setTyped('');
    setMessages(null);
  };

  // The list changes at once and goes back if the server refuses.
  const change = async (next, request) => {
    const before = messages;
    setMessages(next);
    setError('');
    try {
      await request();
    } catch (err) {
      setMessages(before);
      setError(errorText(err));
    }
  };
  const markRead = (item, read) => change(
    messages.map(m => (m._id === item._id ? { ...m, read } : m)),
    () => api.patch(`/contact/messages/${item._id}`, { read }, withToken(token))
  );
  const remove = item => change(
    messages.filter(m => m._id !== item._id),
    () => api.delete(`/contact/messages/${item._id}`, withToken(token))
  );

  if (!messages) {
    return (
      <div className="max-w-md pt-10 lg:pt-20">
        <h1 className="text-[2.125rem] font-semibold leading-tight">Owner’s inbox</h1>
        <p className="mt-2 text-muted">Messages from the contact form, and the resume upload. Enter the ADMIN_TOKEN that is set in Vercel.</p>
        {loading ? (
          <p role="status" className="mt-6 text-muted">Opening the inbox…</p>
        ) : (
          <form onSubmit={e => { e.preventDefault(); load(typed.trim() || token); }} className="mt-6 space-y-4">
            <div>
              <label htmlFor="token" className="mb-1.5 block font-semibold">Admin token</label>
              <input id="token" type="password" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" required={!token} className="field" />
            </div>
            {error && <p role="alert" className="text-danger">{error}</p>}
            <button type="submit" className="btn btn-primary"><Icon name="lock" /> Open inbox</button>
          </form>
        )}
      </div>
    );
  }

  const unread = messages.filter(m => !m.read).length;

  return (
    <div className="pt-10 lg:pt-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[2.125rem] font-semibold leading-tight">Inbox</h1>
        <div className="flex gap-3">
          <button type="button" onClick={() => load(token)} disabled={loading} className="btn btn-plain">{loading ? 'Checking…' : 'Check again'}</button>
          <button type="button" onClick={signOut} className="btn btn-plain">Lock</button>
        </div>
      </div>
      <p className="mt-1 text-muted">{messages.length ? `${messages.length} messages, ${unread} new` : 'No messages'}</p>
      {error && <Status text={error} isError />}
      {messages.length ? (
        <ul className="mt-5 border-b border-line">
          {messages.map(item => <Message key={item._id} item={item} onRead={markRead} onDelete={remove} />)}
        </ul>
      ) : (
        <p className="mt-5 rounded-lg border border-dashed border-line px-5 py-12 text-center text-muted">
          Messages from the contact page show up here. No email is sent, so look in from time to time.
        </p>
      )}
      <ResumeUpload token={token} />
    </div>
  );
};

export default Admin;
