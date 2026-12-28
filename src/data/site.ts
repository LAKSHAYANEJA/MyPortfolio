export const SITE = {
  name: 'Lakshay Aneja',
  monogram: 'LA',
  role: 'Software Engineer',
  location: 'Chandigarh, India',
  email: 'lakshayaneja2@gmail.com',
  github: 'https://github.com/LAKSHAYANEJA',
  linkedin: 'https://www.linkedin.com/in/lakshayaneja4976/',
  resumeUrl: '/resume.pdf',
  hero: {
    eyebrow: 'Software Engineer',
    headline: 'I build software that turns ideas into working products.',
    description:
      'I enjoy engineering practical solutions, building reliable backend systems, and working across the stack to bring products to life.',
  },
  about: {
    lead: 'I focus on turning ambiguous product ideas into dependable, well-tested software — from database schemas and API contracts to responsive web interfaces.',
    paragraphs: [
      'My engineering work centers on backend reliability, full-stack web development, and end-to-end product execution. Whether optimizing SQL queries and Redis caching layers, modeling concurrent updates safely, or wiring up automated tests and CI/CD pipelines, I care about building systems that hold up under real use.',
      'I am pursuing a B.Tech in Electronics and Communication Engineering at CGC University, Mohali (expected 2027), alongside shipping independent products like Verb Studio and co-building Bell2Bite. Previously, I worked as a Full Stack Development Intern at Webcodder.',
    ],
    principles: [
      {
        label: 'Systems',
        value: 'API design, persistence, caching, and concurrency-safe transactions.',
      },
      {
        label: 'Product',
        value: 'Translating primary research and workflows into cohesive web applications.',
      },
      {
        label: 'Verification',
        value: 'End-to-end testing, load benchmarking, code reviews, and automated CI/CD.',
      },
    ],
  },
} as const;

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;
