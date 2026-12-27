// About the owner. The site shows this, and the API answers questions from it (backend/controllers/askController.js).
// A profile saved through the API replaces the name, bio, photo and contact links.
export const person = {
  name: 'Tejesh Kumar',
  role: 'Software Developer',
  location: 'Bengaluru, India',
  headline: 'I turn business problems into fast, polished web apps.',
  bio: 'I build fintech products at Fairexpay for cross-border payments, export collections and travel forex. Angular and React on the front, REST APIs with Node.js and Express behind, live on AWS and Vercel.',
  email: 'tejraj0078@gmail.com',
  phone: '+91 9110549651',
  github: 'https://github.com/Tejash12345',
  linkedin: 'https://www.linkedin.com/in/tejeshkumar-dev',
  website: 'https://tejeshkumar.vercel.app'
};

// `tech` names match the skills below; the skills section uses them to show where each one was used.
export const experience = [
  {
    role: 'Software Developer',
    org: 'Fairexpay',
    period: 'Aug 2025 – Present',
    place: 'Bengaluru, on-site',
    points: [
      'Build cross-border payment products (XChangepe, XChangepe TMS and Fairexpay Travel) with business and operations teams.',
      'Turn Figma designs into pixel-perfect, responsive websites and web apps.',
      'Develop responsive Angular front ends with REST API integration.',
      'Deploy and run applications on AWS.',
      'Added SEO and Meta Ads integration to the XChangepe and Fairexpay websites to improve visibility and lead tracking.',
      'Automated CI/CD pipelines with GitHub Actions: test-coverage gates and automated quality reports.'
    ],
    tech: ['Angular', 'TypeScript', 'REST APIs', 'Figma to code', 'AWS', 'SEO', 'Meta Ads', 'CI/CD', 'GitHub Actions', 'FinTech']
  },
  {
    role: 'Full Stack Developer Intern',
    org: 'Airbaclabs',
    period: 'Oct 2024 – Dec 2024',
    place: 'On-site and remote',
    points: [
      'Helped build Skyline Estate, a real-estate web app, with React and Next.js.',
      'Connected AWS services: Cognito for sign-in, RDS (PostgreSQL) for data, S3 for files and API Gateway for the API.'
    ],
    tech: ['React', 'Next.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Git']
  },
  {
    role: 'IoT Intern',
    org: 'Naresh Technologies and Consultancy Services',
    period: 'Jun 2024 – Jul 2024',
    place: 'On-site and remote',
    points: ['Built monitoring and automation projects with ESP32, Arduino and sensors.']
  }
];

export const education = [
  {
    title: 'BTech, Electronics and Communication Engineering',
    org: 'Narasaraopeta Institute of Technology (JNTUK)',
    period: 'Aug 2021 – Aug 2025',
    place: 'Narasaraopet, Andhra Pradesh'
  }
];

export const achievements = [
  'First place in a full-stack development hackathon, leading a team of six.',
  'First prize in a technical presentation competition.'
];

export const skills = [
  { group: 'Front end', items: ['React', 'Angular', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'Figma to code'] },
  { group: 'Back end', items: ['Node.js', 'Express', 'REST APIs', 'Socket.io', 'FastAPI'] },
  { group: 'Cloud and delivery', items: ['AWS', 'Vercel', 'GitHub Actions', 'CI/CD', 'Docker', 'Git'] },
  { group: 'Data', items: ['MongoDB', 'PostgreSQL', 'MySQL'] },
  { group: 'Business', items: ['FinTech', 'SEO', 'Meta Ads', 'Business analysis'] }
];
