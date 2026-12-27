import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { api } from '../lib/api';

const SUGGESTIONS = ['Where was AWS used?', 'Which projects have real-time chat?', 'Any experience with payments?'];

// Shown only when the server has an AI to ask. The server knows the facts; only the question is sent.
const Ask = () => {
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState(null);
  const [error, setError] = useState('');
  const input = useRef(null);

  const ask = async text => {
    const next = text.trim();
    if (next.length < 3) return input.current.focus();
    setAsked(next);
    setLoading(true);
    setReply(null);
    setError('');
    try {
      const { data } = await api.post('/ask', { question: next }, { timeout: 60000 });
      setReply(data);
    } catch (err) {
      setError(err.response?.data?.error || 'The server did not answer. Try again in a minute.');
    } finally {
      setLoading(false);
    }
  };

  const suggest = text => {
    setQuestion(text);
    ask(text);
  };

  return (
    <div className="mt-6">
      <form onSubmit={e => { e.preventDefault(); ask(question); }} className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={input}
          value={question}
          onChange={e => setQuestion(e.target.value)}
          maxLength={200}
          placeholder="Your question"
          aria-label="Your question"
          aria-describedby="ask-note"
          enterKeyHint="send"
          autoComplete="off"
          className="field"
        />
        <button type="submit" disabled={loading} className="btn btn-primary sm:min-w-32">{loading ? 'Reading…' : 'Ask'}</button>
      </form>
      <p id="ask-note" className="mt-2 text-[0.9375rem] text-muted">Your question goes to an AI service, so leave out personal details.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map(text => (
          <li key={text}><button type="button" disabled={loading} onClick={() => suggest(text)} className="chip text-left">{text}</button></li>
        ))}
      </ul>

      <div aria-live="polite">
        {(loading || reply || error) && (
          <div className="mt-5 rounded-lg border border-line bg-surface p-5">
            <p className="break-words text-muted">{asked}</p>
            {loading && <p className="mt-2">Looking through the projects and experience…</p>}
            {error && (
              <>
                <p className="mt-2 text-danger">{error}</p>
                <button type="button" onClick={() => ask(asked)} className="btn btn-plain mt-3">Try again</button>
              </>
            )}
            {reply?.known && (
              <>
                <p className="mt-2 max-w-[65ch] break-words text-lg leading-relaxed">{reply.answer}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 text-[0.9375rem]">
                  <span className="text-muted">Written by AI from:</span>
                  {reply.sources.map(({ label, to }) => (
                    <Link key={label} to={to} className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand hover:underline lg:min-h-9">
                      {label} <Icon name="arrowRight" className="h-4 w-4" />
                    </Link>
                  ))}
                </p>
              </>
            )}
            {reply && !reply.known && (
              <>
                <p className="mt-2 text-lg">I don’t have that here.</p>
                <Link to="/contact" className="btn btn-plain mt-3">Ask me directly</Link>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Ask;
