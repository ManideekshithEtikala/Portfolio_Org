export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  tech: string[];
  logoPlaceholder: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  githubUrl: string;
  liveUrl?: string;
  imagePlaceholder: string;
  featured: boolean;
  category?: 'ai' | 'fullstack';
  outcome?: string;
  details?: string[];
  demoStatus?: 'offline';
}

export interface SocialLinks {
  linkedin: string;
  github: string;
}

export interface PortfolioData {
  name: string;
  shortName: string;
  title: string;
  tagline: string;
  introHeadline: string;
  bio: string;
  focusAreas: FocusArea[];
  email: string;
  phone: string;
  social: SocialLinks;
  skills: string[];
  workExperience: WorkExperience[];
  projects: Project[];
}

export interface FocusArea {
  id: string;
  label: string;
  title: string;
  description: string;
  points: string[];
}

const portfolioData: PortfolioData = {
  name: 'Manideekshith Etikala',
  shortName: 'Manideekshith',
  title: 'AI Engineer & Full-Stack Developer',
  tagline:
    'I build agentic systems, production RAG pipelines, and full-stack applications that ship to real users.',
  introHeadline:
    'I build AI systems that do real work — not demos.',
  bio:
    'I’m an AI Engineer and Full-Stack Developer building LLM-powered applications, RAG pipelines, and multi-agent systems. I like working across the whole stack: designing the pipeline, building the APIs that serve it, and the React or Next.js frontend people actually use. I’m early in my career, but I’d rather work on real, messy problems than tutorials. That’s where the actual learning happens.',

  focusAreas: [
    {
      id: 'agentic',
      label: 'AGENTS',
      title: 'Agentic Systems',
      description:
        'Stateful, multi-turn agents that hold context, call tools, and finish real workflows.',
      points: [
        'LangGraph & LangChain orchestration with checkpointed state',
        'Adaptive multi-turn interview agents that remember context across sessions',
        'Tool use, self-evaluation loops, and autonomous task execution',
      ],
    },
    {
      id: 'fullstack',
      label: 'APPS',
      title: 'Full-Stack Applications',
      description:
        'The product layer: fast, multi-tenant web apps with auth, roles, and real data.',
      points: [
        'Next.js & MERN frontends backed by FastAPI services',
        'SSO authentication and Role-Based Access Control (Employee / Manager / HR)',
        'PostgreSQL + Pinecone dual-storage for semantic and relational data',
      ],
    },
    {
      id: 'jd-agent',
      label: 'JD AGENT',
      title: 'HR Intelligence',
      description:
        'My agent interviews employees and auto-generates structured job descriptions.',
      points: [
        'Adaptive AI interviews that adapt follow-ups to each employee and role',
        'Structured JDs generated with zero manual input',
        '81% lower AI response latency through model routing and token optimization',
      ],
    },
    {
      id: 'rag-pipeline',
      label: 'RAG',
      title: 'Multi-Agent RAG Pipeline',
      description:
        'What I am building now: agents that understand people and work — together.',
      points: [
        'Dual-storage retrieval with PostgreSQL and Pinecone',
        'Natural-language talent matching and skill-gap detection',
        'Built to help teams understand themselves and work more efficiently',
      ],
    },
  ],

  email: 'manideekshithwork@gmail.com',
  phone: '+91 8790810051',
  social: {
    linkedin: 'https://www.linkedin.com/in/Manideeksith-Etikala/',
    github: 'https://github.com/ManideekshithEtikala',
  },

  skills: [
    'LangChain',
    'LangGraph',
    'Stateful Agents',
    'Production RAG',
    'FastAPI',
    'MERN Stack',
    'Next.js',
    'PostgreSQL',
    'Pinecone',
    'Python',
    'JavaScript',
    'Docker',
  ],

  workExperience: [
    {
      id: 'exp-1',
      company: 'Pulse Pharmaceuticals',
      role: 'AI Full-Stack Engineer Intern',
      period: 'Jan 2026 — Present',
      location: 'Hyderabad, India',
      description:
        'Shipped a production AI platform conducting adaptive multi-turn employee interviews, generating structured job descriptions, and reducing response latency by 81%.',
      highlights: [
        'Shipped a production AI platform using Next.js, FastAPI, and LangChain that conducts adaptive multi-turn employee interviews and generates structured job descriptions.',
        'Reduced AI response latency from 8.5s to 1.6s (81% improvement) through intelligent model routing and token optimization, while slashing inference costs by ~98%.',
        'Improved overall system throughput by 67% by redesigning the backend into a parallel API architecture.',
        'Built a dual-storage RAG system combining PostgreSQL with a vector database (Pinecone) for semantic retrieval, talent matching, and skill gap detection.',
        'Implemented SSO authentication and Role-Based Access Control (RBAC) across multi-tenant tiers (Employee, Manager, HR).',
      ],
      tech: ['Next.js', 'FastAPI', 'LangChain', 'PostgreSQL', 'Pinecone', 'Vercel', 'Render'],
      logoPlaceholder: 'PP',
    },
    {
      id: 'exp-2',
      company: 'UNIFIED MENTOR',
      role: 'Full-Stack Web Developer Intern',
      period: 'Nov 2024 — Dec 2024',
      location: 'Internship',
      description:
        'Developed responsive React SPAs and a MERN-based task management app as part of a 100-member cohort, focusing on clean REST API integration and Git collaborative workflows.',
      highlights: [
        'Built responsive React SPAs and a MERN-based task management app as part of a structured 100-member cohort.',
        'Focused on clean REST API integration and Git-based collaborative workflows.',
      ],
      tech: ['MERN Stack', 'React', 'Node.js', 'Express', 'MongoDB', 'Git', 'GitHub'],
      logoPlaceholder: 'UM',
    },
  ],

  projects: [
    {
      id: 'proj-1',
      title: 'Nexus — Personal AI Assistant',
      subtitle: 'Self-Evaluation Loop & Context Memory Agent',
      description:
        'Architected an autonomous AI agent from scratch featuring a custom self-evaluation loop and a context-engineered memory pipeline. Engineered a robust hybrid memory system integrating short-term contextual tracking with a RAG pipeline. Implemented native tool-use and file-system integration for autonomous parsing and local file directory handling.',
      tech: ['Python', 'RAG', 'Aiven Cloud', 'Vector Databases', 'LLMs'],
      githubUrl: '',
      liveUrl: 'https://nexus-frontend-three-amber.vercel.app/',
      demoStatus: 'offline',
      imagePlaceholder: 'nexus',
      featured: true,
      category: 'ai',
      outcome: 'Context that lasts. Agents that act.',
      details: ['Custom self-evaluation loop for multi-turn task execution.', 'Hybrid short-term context and persistent RAG memory on Aiven Cloud.', 'Native tool use and file-system integration for context-aware local operations.'],
    },
    {
      id: 'proj-2',
      title: 'AI-Powered HR Intelligence Platform',
      subtitle: 'Interactive Interview & Structured JD Generator',
      description:
        'Solved the problem of HR managers spending 2-3 hours writing a single job description, bringing it down to under 5 minutes. The agent conversationally interviews employees, remembers context across turns, and assembles structured JDs.',
      tech: ['Next.js', 'FastAPI', 'LangChain', 'PostgreSQL', 'Pinecone', 'Vercel', 'Render'],
      githubUrl: '',
      liveUrl: 'https://jd.pulsepharma.net',
      imagePlaceholder: 'hr-intel',
      featured: true,
      category: 'ai',
      outcome: 'From 2–3 hours to under 5 minutes.',
      details: ['Adaptive multi-turn employee interviews create structured job descriptions with no manual editing.', 'Intelligent model routing and token optimization cut latency from 8.5s to 1.6s and inference costs by ~98%.', 'Parallel APIs improved throughput by 67%; PostgreSQL + Pinecone power semantic HR retrieval.', 'Multi-tenant SSO and employee, manager, and HR role-based access. Deployed on Vercel and Render.'],
    },
    {
      id: 'proj-3',
      title: 'Raise — Requital',
      subtitle: 'Founder & Investor Connection Platform',
      description:
        'Bridged the gap between early-stage founders and investors without requiring messy email chains. Created a platform where entrepreneurs post ideas, investors commit interest, and semi-automated workflows (Calendly + Zapier + custom ChatGPT bot) handle the follow-ups.',
      tech: ['MERN Stack', 'Google Auth', 'Zapier', 'OpenAI API'],
      githubUrl: '',
      liveUrl: 'https://raise-requital.vercel.app/',
      imagePlaceholder: 'raise',
      featured: true,
      category: 'fullstack',
      outcome: 'Less chasing. More building.',
      details: ['Led the team building a platform connecting early-stage founders and investors.', 'Entrepreneurs publish ideas; investors browse and register interest.', 'Calendly, Zapier, and a custom ChatGPT bot automate follow-ups, backed by Google authentication.'],
    },
    {
      id: 'proj-4',
      title: 'News-Today',
      subtitle: 'Real-time Category News Aggregator',
      description:
        'A real-time news aggregator that fetches articles via the News API, displays them by user timezone, and supports category filtering. Built over a weekend to master async state management.',
      tech: ['React', 'Async State', 'News API'],
      githubUrl: '',
      liveUrl: 'https://news-today-smoky.vercel.app/',
      imagePlaceholder: 'news',
      featured: false,
      category: 'fullstack',
      outcome: 'A weekend build. A cleaner news feed.',
      details: ['Fetches real-time articles using the News API with category filtering.', 'Timezone-aware display and clean asynchronous state management in React.'],
    },
  ],
};

export const skillGroups = [
  { title: 'AI & agent engineering', code: '01', skills: ['LangChain', 'LangGraph', 'Production RAG', 'Stateful agents', 'Prompt engineering', 'Tool / function calling'] },
  { title: 'Full-stack development', code: '02', skills: ['Next.js', 'React', 'FastAPI', 'MERN stack', 'REST APIs', 'Tailwind CSS', 'Firebase', 'Socket.IO'] },
  { title: 'Data & retrieval', code: '03', skills: ['PostgreSQL', 'Pinecone', 'Chroma', 'MongoDB', 'MySQL', 'Aiven'] },
  { title: 'Models & APIs', code: '04', skills: ['OpenAI', 'Anthropic', 'Google Gemini', 'Groq', 'Ollama', 'Hugging Face'] },
  { title: 'Languages & foundations', code: '05', skills: ['Python', 'JavaScript', 'Java', 'DSA', 'OOP', 'SQL', 'SDLC'] },
  { title: 'Shipping & deployment', code: '06', skills: ['Docker', 'Git', 'GitHub', 'Vercel', 'Render', 'Netlify'] },
];

export const education = {
  institute: 'Padmasree B.V. Raju Institute of Technology',
  degree: 'B.Tech in Computer Science',
  location: 'Narsapur, Medak',
  graduation: 'Expected June 2026',
  concentrations: 'Web Technologies, Agentic AI & Automation Tools',
  coursework: 'DSA, OOP, MySQL, SDLC Process & Models, Version Control',
};

export const achievements = [
  { title: '1st place · Promethean', detail: 'Won ₹1,500 for presenting a fully working web development project.' },
  { title: 'Yutki Hackathon', detail: 'Built EcoVoyage Dev: a sustainable travel portal with the MERN stack and automated Zapier reminders.' },
  { title: 'Always learning', detail: 'Certifications in JavaScript, SQL, Java, and Claude Code by Anthropic.' },
];

export default portfolioData;
