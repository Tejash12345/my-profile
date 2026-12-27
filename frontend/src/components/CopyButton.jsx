import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const CopyButton = ({ text, children, label, className = 'btn btn-plain' }) => {
  const [state, setState] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('Copied');
    } catch {
      setState('Could not copy');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(''), 2500);
  };

  return (
    <button type="button" onClick={copy} className={className} aria-label={state ? undefined : label}>
      <Icon name={state === 'Copied' ? 'check' : 'copy'} />
      <span role="status">{state || children}</span>
    </button>
  );
};

export default CopyButton;
