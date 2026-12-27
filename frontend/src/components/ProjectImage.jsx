import { useState } from 'react';
import { assetUrl } from '../lib/api';

// Every project picture has the same wide shape, so the page does not move while they load.
const ProjectImage = ({ project, className = '', eager = false }) => {
  const [failed, setFailed] = useState(false);
  const src = project.picture || assetUrl(project.imageUrl);

  return (
    <div className={`relative aspect-video overflow-hidden rounded-lg border border-line bg-brand-soft ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={`${project.title} on screen`}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-lg font-semibold text-brand">{project.title}</span>
      )}
    </div>
  );
};

export default ProjectImage;
