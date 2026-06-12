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
}

export interface SocialLinks {
  linkedin: string;
  github: string;
}

export interface EducationInfo {
  degree: string;
  school: string;
  period: string;
  concentration: string;
}

export interface PortfolioData {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  email: string;
  phone: string;
  social: SocialLinks;
  resumeUrl: string;
  skills: string[];
  workExperience: WorkExperience[];
  projects: Project[];
  education: EducationInfo;
}

const portfolioData: PortfolioData = {
  name: 'Manideekshith Etikala',
  title: 'AI Full-Stack Engineer & LLM Developer',
  tagline: 'Engineering stateful agent pipelines, production RAG, and AI full-stack applications.',
  bio: 'I build things at the intersection of LLM engineering and full-stack development—stateful agent pipelines, production RAG systems, and AI tooling that actually ships. What pulls me in isn\'t the hype; it\'s the problem of making language models reliably useful inside real workflows. Graduating June 2026, actively looking for full-time roles in AI engineering or full-stack development.',

  email: 'manideekshithwork@gmail.com',
  phone: '+91 8790810051',
  social: {
    linkedin: 'https://linkedin.com/in/Manideeksith-Etikala',
    github: 'https://github.com/Manideeksith-Etikala',
  },
  resumeUrl: '#', // Set to # for dynamic viewing or custom pdf link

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
      period: 'Jan, 2026 - Present',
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
      period: 'Nov, 2024 - Dec, 2024',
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
      title: 'Autonomous Personal AI Assistant (Nexus)',
      subtitle: 'Self-Evaluation Loop & Context Memory Agent',
      description:
        'Architected an autonomous AI agent from scratch featuring a custom self-evaluation loop and a context-engineered memory pipeline. Engineered a robust hybrid memory system integrating short-term contextual tracking with a RAG pipeline. Implemented native tool-use and file-system integration for autonomous parsing and local file directory handling.',
      tech: ['Python', 'RAG', 'Aiven Cloud', 'Vector Databases', 'LLMs'],
      githubUrl: 'https://github.com/Manideeksith-Etikala',
      liveUrl: 'https://nexus-frontend-three-amber.vercel.app/',
      imagePlaceholder: 'nexus',
      featured: true,
    },
    {
      id: 'proj-2',
      title: 'AI-Powered HR Intelligence Platform',
      subtitle: 'Interactive Interview & Structured JD Generator',
      description:
        'Solved the problem of HR managers spending 2-3 hours writing a single job description, bringing it down to under 5 minutes. The agent conversationally interviews employees, remembers context across turns, and assembles structured JDs.',
      tech: ['Next.js', 'FastAPI', 'LangChain', 'PostgreSQL', 'Pinecone', 'Vercel', 'Render'],
      githubUrl: 'https://github.com/Manideeksith-Etikala',
      liveUrl: 'https://jd.pulsepharma.net',
      imagePlaceholder: 'hr-intel',
      featured: true,
    },
    {
      id: 'proj-3',
      title: 'Raise - Requital (Team Lead)',
      subtitle: 'Founder & Investor Connection Platform',
      description:
        'Bridged the gap between early-stage founders and investors without requiring messy email chains. Created a platform where entrepreneurs post ideas, investors commit interest, and semi-automated workflows (Calendly + Zapier + custom ChatGPT bot) handle the follow-ups.',
      tech: ['MERN Stack', 'Google Auth', 'Zapier', 'OpenAI API'],
      githubUrl: 'https://github.com/Manideeksith-Etikala',
      liveUrl: 'https://raise-requital.vercel.app/',
      imagePlaceholder: 'raise',
      featured: true,
    },
    {
      id: 'proj-4',
      title: 'News-Today',
      subtitle: 'Real-time Category News Aggregator',
      description:
        'A real-time news aggregator that fetches articles via the News API, displays them by user timezone, and supports category filtering. Built over a weekend to master async state management.',
      tech: ['React', 'Async State', 'News API'],
      githubUrl: 'https://github.com/Manideeksith-Etikala',
      liveUrl: 'https://news-today-smoky.vercel.app/',
      imagePlaceholder: 'news',
      featured: false,
    },
  ],

  education: {
    degree: 'Bachelor of Technology in Computer Science',
    school: 'Padmasree B.V Raju Institute of Technology',
    period: 'Expected June 2026',
    concentration: 'Web Technologies, Agentic AI, and Automation Tools',
  },
};

export default portfolioData;
