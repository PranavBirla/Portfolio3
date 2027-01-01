import type { SkillDiscipline } from '@/types/portfolio';

/**
 * Categorized engineering disciplines sourced from docs/01-MASTER-PRD.md (§7.2).
 * Deliberately omits arbitrary proficiency ratings or percentages.
 */
export const skillsData: readonly SkillDiscipline[] = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend Engineering',
    summary: 'Responsive interfaces, semantic markup and maintainable client architecture.',
    technologies: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend Engineering',
    summary: 'Service logic, HTTP contracts and reliable API foundations.',
    technologies: ['Node.js', 'Express.js', 'REST APIs'],
  },
  {
    id: 'database-auth',
    index: '03',
    title: 'Database & Authentication',
    summary: 'Schema design, persistence workflows and token-based access control.',
    technologies: ['MongoDB', 'Mongoose', 'JWT', 'bcrypt'],
  },
  {
    id: 'creative-dev',
    index: '04',
    title: 'Creative Development',
    summary: 'Choreographed web motion, editorial interaction and spatial experimentation.',
    technologies: ['GSAP', 'Three.js', 'React Three Fiber'],
  },
  {
    id: 'programming',
    index: '05',
    title: 'Programming & Applied AI',
    summary: 'General-purpose engineering and high-speed API prototyping.',
    technologies: ['Python', 'FastAPI'],
  },
  {
    id: 'tools-workflow',
    index: '06',
    title: 'Developer Tools',
    summary: 'Source control, build tooling, testing and product analytics.',
    technologies: ['Git', 'GitHub', 'Vite', 'VS Code', 'Postman', 'PostHog'],
  },
  {
    id: 'ai-assisted',
    index: '07',
    title: 'AI-Assisted Development',
    summary: 'Structured prompting and agentic workflows applied with engineering discipline.',
    technologies: [
      'Codex',
      'Antigravity',
      'Prompt Engineering',
      'AI-assisted development',
    ],
  },
];
