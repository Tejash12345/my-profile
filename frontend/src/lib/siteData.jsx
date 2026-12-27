import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, assetUrl } from './api';
import { defaultProjects, defaultResume } from '../../../shared/projects';
import { person } from '../../../shared/profile';

const SiteData = createContext(null);

const LIKED = 'liked-projects';
const readLiked = () => {
  try {
    return JSON.parse(localStorage.getItem(LIKED)) || [];
  } catch {
    return []; // storage blocked
  }
};

// The built-in content is shown at once. Anything saved through the API replaces it when the server answers.
export function SiteDataProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState(defaultProjects);
  const [resumeUrl, setResumeUrl] = useState(defaultResume);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [canAsk, setCanAsk] = useState(false);
  const [likes, setLikes] = useState(null); // Counts by project id, or null while likes are off
  const [liked, setLiked] = useState(readLiked);

  const refreshResume = () => api.get('/profile/resume/info')
    .then(res => {
      if (res.data?.uploaded) setResumeUrl(assetUrl(`/profile/resume/pdf?v=${Date.parse(res.data.updatedAt)}`));
    })
    .catch(() => {});

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        if (res.data?.name) setProfile(res.data);
      })
      .catch(() => {});
    api.get('/projects')
      .then(res => {
        if (Array.isArray(res.data) && res.data.length) setProjects(res.data);
      })
      .catch(() => {})
      .finally(() => setProjectsLoaded(true));
    refreshResume();
    api.get('/ask').then(res => setCanAsk(res.data?.open === true)).catch(() => {});
    api.get('/likes').then(res => {
      if (res.data?.open) setLikes(res.data.counts);
    }).catch(() => {});
  }, []);

  // Shown at once, and taken back when the server does not save it
  const like = useCallback(async id => {
    const save = ids => {
      setLiked(ids);
      try {
        localStorage.setItem(LIKED, JSON.stringify(ids));
      } catch {
        // still counts for this visit
      }
    };
    const before = readLiked();
    const change = by => setLikes(counts => ({ ...counts, [id]: counts[id] + by }));
    save([...before, id]);
    change(1);
    try {
      const { data } = await api.post('/likes', { project: id });
      setLikes(counts => ({ ...counts, [id]: Math.max(data.count, 1) }));
    } catch (err) {
      save(before);
      change(-1);
      throw err;
    }
  }, []);

  const value = useMemo(() => ({
    person: {
      ...person,
      name: profile?.name || person.name,
      bio: profile?.bio || person.bio,
      photo: assetUrl(profile?.photo),
      email: profile?.email || person.email,
      phone: profile?.phone || person.phone,
      github: profile?.github || person.github,
      linkedin: profile?.linkedin || person.linkedin
    },
    projects,
    projectsLoaded,
    canAsk,
    likes,
    liked,
    like,
    resumeUrl,
    refreshResume
  }), [profile, projects, projectsLoaded, canAsk, likes, liked, like, resumeUrl]);

  return <SiteData.Provider value={value}>{children}</SiteData.Provider>;
}

export const useSiteData = () => useContext(SiteData);
