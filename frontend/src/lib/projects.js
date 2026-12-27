const same = (a, b) => a.toLowerCase() === b.toLowerCase();

export const usesTech = (project, tech) => (project.technologies || []).some(t => same(t, tech));

export const matchesSearch = (project, query) => {
  const text = [project.title, project.kind, project.description, ...(project.technologies || [])].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every(word => text.includes(word));
};

// Every technology with the number of projects that use it, most used first
export const countTech = projects => {
  const counts = new Map();
  projects.forEach(p => (p.technologies || []).forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
};

// "https://www.example.com/" -> "example.com"
export const shortUrl = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
