export interface SkillCategory {
  title: string;
  items: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Languages',
    items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    title: 'Frontend',
    items: ['React', 'Next.js', 'Vue.js', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    title: 'Backend',
    items: ['Spring Boot', 'Fastify', 'FastAPI', 'Spring Data JPA', 'Hibernate', 'REST APIs'],
  },
  {
    title: 'Databases & Infrastructure',
    items: ['PostgreSQL', 'Redis', 'MySQL', 'MongoDB', 'AWS (EC2, RDS)', 'Google Cloud Run'],
  },
  {
    title: 'Developer Tools & Testing',
    items: ['Git', 'GitHub', 'GitHub Actions', 'Docker', 'Playwright', 'k6', 'JUnit', 'Jira', 'Slack'],
  },
  {
    title: 'Core Foundations',
    items: ['DSA', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'Concurrency', 'Auth & RBAC'],
  },
];
