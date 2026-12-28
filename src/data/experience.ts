export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  type: string;
  period: string;
  summary: string;
  highlights: string[];
  workflows: string[];
  tech: string[];
}

export interface EducationItem {
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  status: string;
  cgpa: string;
}

export interface AchievementItem {
  label: string;
  detail: string;
  href?: string;
  linkText?: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Full Stack Development Intern',
    company: 'Webcodder',
    location: 'Sector 34, Chandigarh',
    type: 'Internship',
    period: 'July 2026 – November 2026',
    summary:
      'Built Learning Management System modules, automated end-to-end test suites, and load-tested API workflows within a collaborative engineering team.',
    highlights: [
      'Developed Learning Management System modules using Next.js, TypeScript, PostgreSQL, and Prisma, implementing authentication, application workflows, and role-based authorization.',
      'Built and validated end-to-end automated test workflows with Playwright, achieving 45/45 passing test cases across authentication, API integration, and role-based access scenarios.',
      'Conducted performance and load testing using k6, processing 11,378 requests at 94.3 requests/second with zero failures in the tested workload.',
      'Collaborated through Jira task tracking, GitHub pull requests, code reviews, Slack communication, and AI-assisted development workflows.',
    ],
    workflows: [
      'Jira Task Tracking',
      'Git & GitHub',
      'Pull Requests & Code Reviews',
      'Slack Communication',
      'AI-Assisted Workflows',
    ],
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Playwright', 'k6'],
  },
];

export const EDUCATION: EducationItem = {
  degree: 'Bachelor of Technology (B.Tech)',
  field: 'Electronics and Communication Engineering',
  institution: 'CGC University, Mohali',
  location: 'Mohali, Punjab',
  period: '2023 – 2027',
  status: 'In Progress (Expected 2027)',
  cgpa: '8.55 / 10',
};

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    label: 'LeetCode',
    detail: '1,637+ contest rating · 200+ problems solved · 100+ day streak',
    href: 'https://leetcode.com/u/lakshayaneja/',
    linkText: 'Profile',
  },
  {
    label: 'Problem Solving',
    detail: '300+ DSA problems solved across platforms including CodeChef and NeetCode',
    href: 'https://www.codechef.com/users/lakshayaneja',
    linkText: 'CodeChef',
  },
  {
    label: 'Smart India Hackathon',
    detail: 'Nominated in 2025 and 2026 university internal rounds',
  },
  {
    label: 'HackerRank Certification',
    detail: 'SQL (Intermediate) verified credential',
    href: 'https://www.hackerrank.com/certificates/bfc9946d3797',
    linkText: 'Certificate',
  },
];
