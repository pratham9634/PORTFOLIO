export type SkillCategory = {
  id: string;
  category: string;
  subtitle: string;
  skills: string[];
  gradient: string;
  badgeClass: string;
  cardClass: string;
  accentColor: string;
  accentBg: string;
  config: {
    y: number;
    x: number;
    rotate: number;
    zIndex: number;
  };
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "languages",
    category: "01 — Programming Languages",
    subtitle: "Core languages for building scalable software",
    skills: [
      "C++",
      "Python",
      "JavaScript (ES6+)",
      "TypeScript",
      "SQL",
      "HTML5",
      "CSS3"
    ],
    gradient: "from-violet-100/90 via-indigo-50/70 to-violet-50/40 border-violet-200/80",
    badgeClass: "bg-violet-50/80 text-violet-950 border-violet-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-violet-400/30 shadow-[0_12px_40px_rgba(139,92,246,0.08)]",
    accentColor: "#7c3aed",
    accentBg: "bg-violet-500",
    config: {
      y: -30,
      x: 0,
      rotate: -12,
      zIndex: 2,
    },
  },
  {
    id: "genai",
    category: "02 — GenAI / LLM",
    subtitle: "Intelligent agents, RAG, & orchestration",
    skills: [
      "LLMs",
      "RAG",
      "LangChain",
      "LangGraph",
      "LLM Orchestration",
      "Prompt Engineering",
      "Reranking",
      "Embeddings",
      "RAG Evaluation",
      "AI Agents"
    ],
    gradient: "from-cyan-100/90 via-teal-50/70 to-cyan-50/40 border-cyan-200/80",
    badgeClass: "bg-cyan-50/80 text-cyan-950 border-cyan-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-cyan-400/30 shadow-[0_12px_40px_rgba(6,182,212,0.08)]",
    accentColor: "#0891b2",
    accentBg: "bg-cyan-500",
    config: {
      y: 10,
      x: 155,
      rotate: 6,
      zIndex: 3,
    },
  },
  {
    id: "aiml",
    category: "03 — AI / ML",
    subtitle: "Data science, modeling & NLP pipelines",
    skills: [
      "NumPy",
      "Pandas",
      "Scikit-learn",
      "Machine Learning",
      "Deep Learning",
      "NLP",
      "Model Evaluation"
    ],
    gradient: "from-rose-100/90 via-pink-50/70 to-rose-50/40 border-rose-200/80",
    badgeClass: "bg-rose-50/80 text-rose-950 border-rose-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-rose-400/30 shadow-[0_12px_40px_rgba(244,63,94,0.08)]",
    accentColor: "#e11d48",
    accentBg: "bg-rose-500",
    config: {
      y: -20,
      x: 310,
      rotate: -6,
      zIndex: 4,
    },
  },
  {
    id: "frontend",
    category: "04 — Frontend",
    subtitle: "Modern, reactive & high-performance interfaces",
    skills: [
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Responsive UI",
      "State Management",
      "Redux"
    ],
    gradient: "from-amber-100/90 via-orange-50/70 to-amber-50/40 border-amber-200/80",
    badgeClass: "bg-amber-50/80 text-amber-950 border-amber-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-amber-400/30 shadow-[0_12px_40px_rgba(245,158,11,0.08)]",
    accentColor: "#ea580c",
    accentBg: "bg-orange-500",
    config: {
      y: 30,
      x: 465,
      rotate: 10,
      zIndex: 5,
    },
  },
  {
    id: "backend",
    category: "05 — Backend",
    subtitle: "Scalable server architectures & API integration",
    skills: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "REST APIs",
      "JWT & Session Authentication",
      "API Integration",
      "Redis"
    ],
    gradient: "from-amber-100/90 via-teal-50/70 to-amber-50/40 border-amber-200/80",
    badgeClass: "bg-amber-50/80 text-amber-950 border-amber-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-amber-400/30 shadow-[0_12px_40px_rgba(16,185,129,0.08)]",
    accentColor: "#a26420",
    accentBg: "bg-amber-500",
    config: {
      y: -10,
      x: 620,
      rotate: -4,
      zIndex: 6,
    },
  },
  {
    id: "database",
    category: "06 — Databases",
    subtitle: "Relational, document & high-speed vector storage",
    skills: [
      "MongoDB",
      "MongoDB Atlas",
      "PostgreSQL",
      "SQL",
      "Qdrant",
      "Vector Databases"
    ],
    gradient: "from-blue-100/90 via-sky-50/70 to-blue-50/40 border-blue-200/80",
    badgeClass: "bg-blue-50/80 text-blue-950 border-blue-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-blue-400/30 shadow-[0_12px_40px_rgba(59,130,246,0.08)]",
    accentColor: "#2563eb",
    accentBg: "bg-blue-500",
    config: {
      y: 20,
      x: 775,
      rotate: 8,
      zIndex: 7,
    },
  },
  {
    id: "tools",
    category: "07 — Developer Tools",
    subtitle: "Cloud infrastructure, version control & pipelines",
    skills: [
      "Git",
      "GitHub",
      "Postman",
      "VSCode",
      "ChromeDevTools",
      "Docker",
      "RabbitMQ",
      "AWS",
      "CI&CD"
    ],
    gradient: "from-purple-100/90 via-fuchsia-50/70 to-purple-50/40 border-purple-200/80",
    badgeClass: "bg-purple-50/80 text-purple-950 border-purple-200/90 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-md",
    cardClass: "bg-white/95 border-purple-400/30 shadow-[0_12px_40px_rgba(168,85,247,0.08)]",
    accentColor: "#9333ea",
    accentBg: "bg-purple-500",
    config: {
      y: -40,
      x: 930,
      rotate: -10,
      zIndex: 8,
    },
  }
];


