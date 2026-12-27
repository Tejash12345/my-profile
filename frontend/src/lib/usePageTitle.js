import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Tejesh Kumar` : 'Tejesh Kumar | Software Developer';
  }, [title]);
}
