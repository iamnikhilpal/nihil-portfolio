// src/data/portfolio.ts
// Single source of truth for portfolio content shared by the home page and /resume.

export const featuredProjects = [
  {
    title: "Autonomous Outbound Engine",
    subtitle: "Multi-Agent System with CrewAI & Playwright",
    type: "repo" as const,
    repo: "autonomous-growth-core",
    link: "https://github.com/iamnikhilpal/autonomous-growth-core",
    tag: "Agentic AI",
    description:
      "Autonomous outbound pipeline automating search engine data harvesting, entity disambiguation, and structured lead delivery. Engineered with browser automation and anti-bot rate-limiting.",
    techStack: ["Python", "CrewAI", "Playwright", "AsyncIO", "LLMs"],
  },
  {
    title: "Enterprise Predictive Modeling Pipelines",
    subtitle: "Reproducible Data Engineering Framework",
    type: "repo" as const,
    repo: "predictive-modeling-pipelines",
    link: "https://github.com/iamnikhilpal/predictive-modeling-pipelines",
    tag: "MLOps / Data",
    description:
      "Modular ML pipelines for high-throughput feature engineering, dataset preprocessing, validation splits, and reproducible model artifact management.",
    techStack: ["Python", "Scikit-Learn", "ETL", "Feature Store", "Pandas"],
  },
  {
    title: "Algorithmic Foundations & Core Systems",
    subtitle: "Reference Implementations & Data Structures",
    type: "repo" as const,
    repo: "algorithmic-foundations",
    link: "https://github.com/iamnikhilpal",
    tag: "Systems",
    description:
      "Memory-conscious data structures, graph traversals, and dynamic programming implementations optimized for computational efficiency and clean abstraction boundaries.",
    techStack: ["C++", "Python", "Data Structures", "Algorithms"],
  },
  {
    title: "AI Stack & Model Workbench",
    subtitle: "Personal Multi-LLM Routing, FinOps & Prompt Vault",
    link: "/projects/ai-workbench/",
    type: "live" as const,
    tag: "AI Workbench",
    description:
      "My daily AI engineering command center combining live OpenRouter pricing and benchmark telemetry, multi-provider routing rules across 7 LLM wallets, token optimization playbooks, and a reusable vault of agent skills and prompts.",
    techStack: [
      "OpenRouter API",
      "Multi-LLM",
      "FinOps",
      "Agent Skills",
      "JavaScript",
    ],
  },
];

export const consultingOffers = [
  {
    tag: "AI / ML Delivery",
    title: "AI/ML PoC-to-Production & Agentic Systems",
    description:
      "End-to-end design and production rollout of AI/ML PoCs, multi-agent workflows (CrewAI, LangGraph, browser automation), and LLM FinOps routing guardrails—moving beyond fragile demos into reliable, cost-controlled systems.",
    engagement: "2–4 Week MVP Sprint · FinOps Audit",
    cta: "Discuss AI Scope",
    href: "mailto:nihilpal@gmail.com?subject=AI%2FML%20Consulting%20%26%20PoC%20Inquiry",
  },
  {
    tag: "Full-Lifecycle Build",
    title: "Web & Standalone Application Engineering",
    description:
      "Full-cycle software engineering from requirement framing and API design to backend/frontend implementation (Java/Spring Boot, Python, Next.js/React), automated verification, and production CI/CD lifecycle management.",
    engagement: "End-to-End Build · Fractional Architect",
    cta: "Discuss Build Scope",
    href: "mailto:nihilpal@gmail.com?subject=Full-Lifecycle%20Application%20Build%20Inquiry",
  },
  {
    tag: "Architecture & Cloud",
    title: "Database Modeling & Multi-Cloud Migration",
    description:
      "Relational & analytical schema design, high-volume batch/ETL bottleneck resolution, and vendor-agnostic cloud architecture and migration planning across AWS, GCP, and hybrid infrastructure.",
    engagement: "1-Week Architecture Audit · Migration Plan",
    cta: "Discuss Architecture",
    href: "mailto:nihilpal@gmail.com?subject=Architecture%20%26%20Cloud%20Migration%20Inquiry",
  },
];

export const experiences = [
  {
    company: "Virtusa Consulting Services",
    role: "Lead Software Engineer",
    duration: "Nov 2021 – Present",
    location: "Bengaluru, India",
    bullets: [
      "Architect and lead the core subscription billing and invoicing pipeline for Dell Technologies, ensuring strict financial correctness and zero data drop across high-volume transaction runs.",
      "Engineered an autonomous distributed scheduler service within the orchestration layer to dynamically manage job lifecycles, execution dependencies, and fault tolerance.",
      "Drove enterprise modernization initiatives, decoupling legacy monolithic workflows into independent, testable cloud microservices.",
      "Standardized CI/CD automated deployment pipelines and reduced batch processing windows across core billing schedules.",
    ],
  },
  {
    company: "OTSi - Object Technology Solutions",
    role: "Software Engineer",
    duration: "Jul 2018 – Sep 2021",
    location: "Hyderabad, India",
    bullets: [
      "Built and maintained resilient ETL ingestion pipelines for the National Data and Analytics Platform (NDAP) for NITI Aayog, standardizing heterogeneous public datasets.",
      "Designed data wrangling and validation engines processing massive multi-format records with automated schema anomaly detection.",
      "Implemented cloud bot infrastructure using AWS Cognito authentication and Azure bot processing workflows.",
      "Engineered invoice audit parsing engines to detect risk markers and duplicate transaction anomalies.",
    ],
  },
  {
    company: "SEDOTS Info Technologies",
    role: "Software Developer",
    duration: "Oct 2017 – Apr 2018",
    location: "Hyderabad, India",
    bullets: [
      "Built core web application modules for the Telangana State Seed Certification Agency (TSSOCA), managing payment and seed certification tracking.",
      "Optimized relational database queries and schema designs to improve application throughput and transaction handling.",
    ],
  },
];

export const capabilityGroups = [
  {
    title: "AI Architectures & Multi-Agent Systems",
    icon: "cpu" as const,
    items: [
      "CrewAI & LangGraph",
      "Multi-Agent Orchestration",
      "Autonomous Browser Control",
      "Prompt Systems & Disambiguation",
      "LLM FinOps & Model Routing",
    ],
  },
  {
    title: "Backend & Web Engineering",
    icon: "terminal" as const,
    items: [
      "Java / Spring Boot",
      "Python (AsyncIO, FastAPI)",
      "Next.js / React / TypeScript",
      "C++ Foundations",
      "Distributed Systems & Decoupling",
    ],
  },
  {
    title: "Databases & Data Engineering",
    icon: "database" as const,
    items: [
      "Relational & Analytical Schema Design",
      "ETL Pipeline Architecture",
      "Apache Airflow",
      "High-Volume Invoicing Systems",
      "Queue & Scheduler Engineering",
    ],
  },
  {
    title: "Multi-Cloud & Infrastructure",
    icon: "cloud" as const,
    items: [
      "AWS (Cognito, IaaS)",
      "Google Cloud Platform (GCP)",
      "Azure (DevOps, Bots)",
      "Cloud Migration Planning",
      "CI/CD Automation",
      "Containerized Systems",
    ],
  },
];
