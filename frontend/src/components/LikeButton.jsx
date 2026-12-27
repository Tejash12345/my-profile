import { useState } from 'react';
import Icon from './Icon';
import { useSiteData } from '../lib/siteData';

// Not shown when likes are switched off. A like is remembered in this browser.
const LikeButton = ({ project, className }) => {
  const { likes, liked, like } = useSiteData();
  const [error, setError] = useState('');
  const id = project._id;
  if (!likes || !(id in likes)) return null;

  const on = liked.includes(id);
  const total = likes[id];
  const handleClick = () => {
    if (on) return;
    setError('');
    like(id).catch(err => setError(err.response?.data?.error || 'Your like was not saved. Try again.'));
  };

  return (
    <>
      <button type="button" onClick={handleClick} aria-pressed={on} aria-label={`Like ${project.title}${total ? `, ${total} so far` : ''}`} className={`${className} ${on ? 'text-brand' : ''}`}>
        <Icon name="heart" className={`h-[18px] w-[18px] ${on ? 'fill-current' : ''}`} />
        {on ? 'Liked' : 'Like'}
        {total > 0 && <span className="tabular-nums">{total}</span>}
      </button>
      {error && <span role="alert" className="self-center text-[0.9375rem] text-danger">{error}</span>}
    </>
  );
};

export default LikeButton;
