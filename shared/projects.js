// Shown until projects and a resume are added through the API, so the site is never empty.
export const defaultResume = 'https://tejeshkumar.vercel.app/Tejesh_Kumar_Resume.pdf';

// `picture` is a file in frontend/public. Projects saved through the API have an `imageUrl` instead.
export const defaultProjects = [
  {
    _id: 'streamify',
    title: 'Streamify',
    kind: 'Language exchange',
    description: 'Find a partner who speaks the language you are learning, chat, and start video calls that ring. AI checks your grammar and translates messages.',
    technologies: ['React', 'Node.js', 'MongoDB', 'Stream SDK', 'TanStack Query'],
    highlights: ['Partners who speak the language you learn', 'Chat', 'Video calls that ring', 'AI grammar check', 'AI translation of messages'],
    picture: '/pictures/streamify.webp',
    github: 'https://github.com/Tejash12345/Stremefiy',
    demo: 'https://stremefiy.vercel.app'
  },
  {
    _id: 'titanfit',
    title: 'TitanFit AI',
    kind: 'Fitness',
    description: 'Workout and diet plans from a talk with a free voice coach or a short form. Guided workouts with timers, progress log, calorie calculator and AI answers about your plan.',
    technologies: ['Next.js', 'Clerk', 'Convex', 'Web Speech API', 'Tailwind CSS'],
    highlights: ['Free voice coach', 'Workout and diet plans', 'Guided workouts with timers', 'Progress log', 'Calorie calculator', 'AI answers about your plan'],
    picture: '/pictures/titanfit.webp',
    github: 'https://github.com/Tejash12345/Titanfit_ai',
    demo: 'https://titanfit-ai.vercel.app'
  },
  {
    _id: 'tunetime',
    title: 'TuneTime',
    kind: 'Music',
    description: 'Spotify-style music app with AI mixes, live chat and listening along with friends. Anybody can join as an admin and add songs; only the super admin deletes.',
    technologies: ['React', 'Node.js', 'MongoDB', 'Socket.io', 'Cloudinary'],
    highlights: ['AI mixes', 'Live chat', 'Listening along with friends', 'Admins who add songs', 'A super admin who can delete'],
    picture: '/pictures/tunetime.webp',
    github: 'https://github.com/Tejash12345/tunetimepro',
    demo: 'https://tunetimepro.vercel.app'
  },
  {
    _id: 'chatter',
    title: 'Chatter',
    kind: 'Messaging',
    description: 'One-to-one chat with unread counts, seen and typing states, replies, reactions, photo viewer, message search and AI reply suggestions.',
    technologies: ['React', 'Express', 'MongoDB', 'Socket.io', 'Zustand'],
    highlights: ['Unread counts', 'Seen and typing states', 'Replies and reactions', 'Photo viewer', 'Message search', 'AI reply suggestions'],
    picture: '/pictures/chatter.webp',
    github: 'https://github.com/Tejash12345/chatterTime_app-',
    demo: 'https://chattertime.vercel.app'
  },
  {
    _id: 'purepattry',
    title: 'Pure Pattry',
    kind: 'Food orders',
    description: 'Food ordering with live order tracking, reviews, favourites and Stripe payments. Owners follow orders and sales, and an AI helper picks dishes for your budget.',
    technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    highlights: ['Live order tracking', 'Reviews and favourites', 'Stripe payments', 'Orders and sales for owners', 'AI helper that picks dishes for your budget'],
    picture: '/pictures/pure-pattry.webp',
    github: 'https://github.com/Tejash12345/frontend-purepattry',
    demo: 'https://frontend-purepattry.vercel.app'
  }
];
