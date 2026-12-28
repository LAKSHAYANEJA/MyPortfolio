export interface ProjectLink {
  label: string;
  href: string;
  kind: 'live' | 'github' | 'video';
}

export interface ProjectMetric {
  value: string;
  label: string;
  context: string;
}

export interface EcosystemModule {
  code: 'A' | 'B' | 'C';
  name: string;
  subtitle: string;
  description: string;
  inputsOutputs: string;
}

export interface CaseStudyContent {
  problem: string;
  research?: {
    summary: string;
    findings: { stat: string; label: string }[];
  };
  vision?: string;
  architecture: string[];
  engineeringContributions: string[];
  teamContributions?: string[];
  technologyDecisions: { choice: string; reason: string }[];
  futureDirection: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  category: string;
  tagline?: string;
  summary: string;
  techStack: string[];
  image?: string;
  imageAlt: string;
  placeholderHint: string;
  placeholderKind: 'kanban' | 'ecosystem';
  metrics: ProjectMetric[];
  links: ProjectLink[];
  ecosystem?: {
    heading: string;
    description: string;
    visionStatement: string;
    modules: EcosystemModule[];
  };
  caseStudy: CaseStudyContent;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'verb-studio',
    index: '01',
    name: 'Verb Studio',
    category: 'Full-Stack Engineering',
    summary:
      'A collaborative task and sprint management platform built around reliable persistence, concurrency-safe updates, and responsive Kanban workflows.',
    techStack: ['React', 'Java', 'Spring Boot', 'PostgreSQL', 'Redis', 'AWS EC2', 'AWS RDS', 'GitHub Actions'],
    // Replace with real screenshot: drop image in public/images/verb-studio.png and set:
    // image: '/images/verb-studio.png',
    imageAlt: 'Verb Studio collaborative Kanban sprint board interface preview',
    placeholderKind: 'kanban',
    placeholderHint: 'public/images/verb-studio.png',
    metrics: [
      {
        value: '+191%',
        label: 'Endpoint throughput',
        context: 'Single-project read path in controlled tests with Redis caching & SQL optimization',
      },
      {
        value: '−79.5%',
        label: 'SQL queries / request',
        context: 'Measured reduction after query tuning and cache-aside integration',
      },
      {
        value: '0',
        label: 'Lost updates',
        context: 'Across 164 tested concurrent update attempts via JPA optimistic locking',
      },
      {
        value: '190k+',
        label: 'Benchmark requests',
        context: 'Validated across automated CI/CD runs deployed to AWS EC2',
      },
    ],
    links: [
      { label: 'Live Demo', href: 'https://verbstudio.vercel.app/', kind: 'live' },
      { label: 'GitHub', href: 'https://github.com/LAKSHAYANEJA/Verb', kind: 'github' },
    ],
    caseStudy: {
      problem:
        'Sprint boards break down quickly under real team usage when concurrent card edits silently overwrite each other, drag-and-drop transitions lose state on refresh, or project views trigger excessive database queries as boards grow.',
      architecture: [
        'Decoupled React SPA frontend communicating with a Spring Boot REST API over CORS-configured endpoints.',
        'PostgreSQL (hosted on AWS RDS) as the source of truth for sprints, tasks, columns, and immutable activity history.',
        'Redis cache-aside layer fronting hot single-project read paths with explicit invalidation on write operations.',
        'JPA optimistic locking (@Version) on task records so conflicting concurrent edits fail safely rather than dropping changes.',
        'GitHub Actions CI/CD pipeline automating builds, database migration checks, and deployment to AWS EC2.',
      ],
      engineeringContributions: [
        'Built the React frontend with persistent Kanban drag-and-drop sprint workflows.',
        'Designed and implemented Spring Boot REST APIs for projects, sprints, tasks, and activity logging.',
        'Implemented Redis caching and tuned SQL queries to cut redundant database round-trips.',
        'Configured JPA optimistic locking and verified concurrency safety across concurrent update tests.',
        'Configured PostgreSQL persistence on AWS RDS and deployed the backend service on AWS EC2.',
        'Resolved CI pipeline failures, schema migrations, CORS policies, and production deployment issues.',
      ],
      technologyDecisions: [
        {
          choice: 'Spring Boot + PostgreSQL',
          reason:
            'Strong transactional guarantees, mature JPA tooling, and structured relational modeling for sprint hierarchies and audit history.',
        },
        {
          choice: 'Optimistic Locking over Pessimistic Locks',
          reason:
            'Prevents silent lost updates during concurrent task moves without blocking read-heavy board traffic.',
        },
        {
          choice: 'Redis Cache-Aside',
          reason:
            'Absorbs repeated single-project board reads cleanly while keeping PostgreSQL authoritative for all writes.',
        },
        {
          choice: 'AWS EC2 + RDS',
          reason:
            'Direct control over backend runtime configuration, migrations, networking, and managed relational database backups.',
        },
      ],
      futureDirection: [
        'Expand real-time collaborative presence and live board updates.',
        'Add finer-grained workspace permissions and role-based project controls.',
        'Deepen automated regression coverage around migration rollbacks and failure recovery.',
      ],
    },
  },
  {
    id: 'bell2bite',
    index: '02',
    name: 'Bell2Bite',
    category: 'Product Engineering',
    tagline: 'Making campus food work around student life — not the other way around.',
    summary:
      'A connected campus food ecosystem uniting schedule-aware food discovery, social dining, and privacy-conscious demand intelligence for students and local food businesses.',
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Fastify',
      'Python',
      'FastAPI',
      'PostgreSQL',
      'Redis',
      'Google Cloud Run',
      'Docker',
    ],
    // Replace with real screenshot: drop image in public/images/bell2bite.png and set:
    // image: '/images/bell2bite.png',
    imageAlt: 'Bell2Bite connected campus food ecosystem preview showing Bell2Bite, Afterclass, and CraveGraph',
    placeholderKind: 'ecosystem',
    placeholderHint: 'public/images/bell2bite.png',
    ecosystem: {
      heading: 'Three Interconnected Modules — One Shared Ecosystem',
      description:
        'Bell2Bite is architected as a single connected system where shared data contracts link student discovery, social dining, and aggregated business intelligence.',
      visionStatement:
        'To build a connected campus food ecosystem that benefits students, empowers local food businesses and grows campus by campus.',
      modules: [
        {
          code: 'A',
          name: 'Bell2Bite',
          subtitle: 'Schedule-Aware Food Discovery',
          description:
            'Helps students discover suitable meals based on available break time, budget, dietary preferences, and realistic pickup or delivery expectations.',
          inputsOutputs: 'Feeds time-window & demand signals →',
        },
        {
          code: 'B',
          name: 'Afterclass',
          subtitle: 'Social Dining & Open Tables',
          description:
            'Enables students to create or join Open Tables, discover dining companions between classes, and share campus food experiences.',
          inputsOutputs: 'Enriches dining context & group preferences →',
        },
        {
          code: 'C',
          name: 'CraveGraph',
          subtitle: 'Campus Food Intelligence',
          description:
            'Transforms consented, aggregated demand and preference patterns into actionable insights for local campus food businesses.',
          inputsOutputs: 'Improves vendor prep & realistic wait estimates',
        },
      ],
    },
    metrics: [
      {
        value: '1,287',
        label: 'Requests / sec',
        context: 'Benchmarked across a PostgreSQL + Redis full-stack test environment',
      },
      {
        value: '0.00%',
        label: 'HTTP failures',
        context: 'Across 64,485 requests in the full-stack benchmark run',
      },
      {
        value: '55.6%',
        label: 'Queue friction',
        context: 'Cited in exploratory primary campus student research',
      },
      {
        value: '48.9%',
        label: 'Short break windows',
        context: 'Students reporting limited class-break time for meals',
      },
    ],
    links: [
      { label: 'Live Demo', href: 'https://bell2bite-web-zd2i5ijpdq-uc.a.run.app/', kind: 'live' },
      { label: 'GitHub', href: 'https://github.com/LAKSHAYANEJA/Bell2Bite', kind: 'github' },
      { label: 'Demo Video', href: 'https://youtu.be/2sIFgV8n5v8?si=KEhiicHVFxNhVtgB', kind: 'video' },
    ],
    caseStudy: {
      problem:
        'Campus food decisions rarely fit real student schedules. Short gaps between lectures, unpredictable queues, and tight budgets turn everyday meals into guesswork — while local food businesses operate with limited visibility into peak demand.',
      research: {
        summary:
          'Exploratory primary campus research surfaced three overlapping friction points driving student meal decisions:',
        findings: [
          { stat: '55.6%', label: 'Queue friction during peak campus hours' },
          { stat: '48.9%', label: 'Limited class-break time between lectures' },
          { stat: '42.2%', label: 'Affordability challenges on daily meals' },
        ],
      },
      vision:
        'To build a connected campus food ecosystem that benefits students, empowers local food businesses and grows campus by campus.',
      architecture: [
        'Web MVP built with Next.js, React, and TypeScript consuming shared data contracts across all three modules.',
        'Polyglot backend combining Fastify (Node.js/TypeScript) and FastAPI (Python) REST services for core workflows and AI-assisted intelligence endpoints.',
        'PostgreSQL persistence paired with Redis caching and concurrency-safe transaction handling.',
        'Transactional outbox processing and idempotency keys to keep cross-module events consistent under retries.',
        'Consent management layer gating demand aggregation so CraveGraph surfaces privacy-conscious, aggregate patterns rather than raw individual activity.',
        'Containerized deployments on Google Cloud Run automated with GitHub Actions CI/CD and keyless Workload Identity Federation.',
      ],
      engineeringContributions: [
        'Conducted primary campus research and synthesized student pain points into the product direction.',
        'Defined the product vision and designed the interconnected three-module technical architecture.',
        'Developed backend modules and REST APIs integrating Fastify, FastAPI, PostgreSQL, and Redis.',
        'Implemented authentication, database-backed workflows, transactional outbox processing, idempotency, and concurrency-safe operations.',
        'Built consent management and privacy-conscious demand aggregation pipelines for CraveGraph.',
        'Built core web MVP functionality and interconnected user journeys, plus containerized Cloud Run deployment workflows.',
      ],
      teamContributions: [
        'Co-built as an independent multi-client ecosystem spanning the web MVP, vendor-facing workflows (including Vue.js tooling), and cross-module product iteration.',
        'Collaborative testing, design feedback, and benchmark validation across the shared ecosystem.',
      ],
      technologyDecisions: [
        {
          choice: 'Fastify + FastAPI',
          reason:
            'Fastify handles low-overhead typed APIs cleanly alongside TypeScript contracts, while Python/FastAPI keeps AI and demand-intelligence integrations straightforward.',
        },
        {
          choice: 'Transactional Outbox & Idempotency',
          reason:
            'Prevents dropped or duplicated state updates across discovery, social dining, and intelligence modules when requests retry.',
        },
        {
          choice: 'Google Cloud Run + WIF',
          reason:
            'Scales containerized services automatically without managing servers, while keyless Workload Identity Federation avoids long-lived CI secrets.',
        },
      ],
      futureDirection: [
        'Native Android and iOS applications (planned — not yet built; current release is the working web MVP).',
        'Expand campus-by-campus pilot rollouts and validate real-world demand forecasting with partner vendors.',
        'Deepen schedule-sync integrations and real-time queue estimation accuracy.',
      ],
    },
  },
];
