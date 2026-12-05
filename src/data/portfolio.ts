export type ProjectCategory =
  | "Mobile & Real-Time"
  | "Full-Stack & SaaS"
  | "CMS & Web"
  | "QA & Validation"

export interface ProjectItem {
  id: string
  index: string
  title: string
  subtitle: string
  category: ProjectCategory
  role: string
  description: string
  highlights: string[]
  tags: string[]
  status: string
}

export interface ExperienceItem {
  id: string
  period: string
  title: string
  organization: string
  description: string
  projects: string[]
}

export interface SkillGroup {
  label: string
  items: string[]
}

export const portfolioConfig = {
  profile: {
    name: "Sayan Maity",
    initials: "SM",
    role: "Full-Stack Web & Mobile Developer",
    location: "West Bengal, India",
    availability: "Open to full-stack & product engineering opportunities",
    headline: "Building reliable web, mobile, and business software.",
    about:
      "Full-Stack Web & Mobile Developer crafting clean, high-performance applications with modern UI/UX. My work spans real-time ride-hailing apps, multi-role SaaS dashboards, dynamic form & campaign systems, institutional CMS platforms, and thorough feature validation for billing software.",
    email: "sayanmaity600@gmail.com",
    website: "https://www.sayanmaity.me/",
    github: "https://github.com/sayan20004",
    linkedin: "https://linkedin.com/in/sayan-maitydev",
    resumeUrl: "/SayanMaity_MERN_CV.pdf",
    resumeFileName: "SayanMaity_MERN_CV.pdf",
  },

  skillGroups: [
    {
      label: "Frontend & UI",
      items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui"],
    },
    {
      label: "Mobile & Real-Time",
      items: ["Mobile Apps", "SwiftUI", "Socket.IO", "REST APIs", "Real-Time Sync"],
    },
    {
      label: "Backend & Data",
      items: ["Node.js", "Express", "MongoDB", "RBAC", "Analytics & Reporting"],
    },
    {
      label: "CMS & Quality",
      items: ["CMS Architecture", "Dynamic Forms", "Feature Testing", "Functionality Validation"],
    },
  ] satisfies SkillGroup[],

  projectCategories: [
    "All",
    "Mobile & Real-Time",
    "Full-Stack & SaaS",
    "CMS & Web",
    "QA & Validation",
  ] as const,

  projects: [
    {
      id: "yatrayog-cabkaro",
      index: "01",
      title: "Yatrayog / Cabkaro",
      subtitle: "Ride-Hailing Mobile Platform",
      category: "Mobile & Real-Time",
      role: "Mobile & Real-Time API Integration",
      description:
        "Ride-hailing mobile application, real-time communication, ride management and API integration.",
      highlights: [
        "Built mobile ride-hailing user flows covering booking, trip tracking, and ride lifecycle states.",
        "Integrated real-time communication pipelines for live driver-rider updates and dispatch coordination.",
        "Implemented ride management logic and connected core backend, mapping, and operational APIs.",
      ],
      tags: ["Mobile App", "Real-Time Communication", "Ride Management", "API Integration"],
      status: "Production Application",
    },
    {
      id: "ezy-billing",
      index: "02",
      title: "Ezy Billing",
      subtitle: "Billing & Invoicing Software",
      category: "QA & Validation",
      role: "Feature Testing & Validation",
      description:
        "Billing and invoicing software, feature testing and functionality validation.",
      highlights: [
        "Executed structured feature testing across core billing, invoicing, and ledger workflows.",
        "Validated end-to-end functionality including tax calculations, invoice generation, and edge-case handling.",
        "Verified bug fixes and regression stability prior to feature releases.",
      ],
      tags: ["Billing Software", "Invoicing", "Feature Testing", "Functionality Validation"],
      status: "QA & Release Validated",
    },
    {
      id: "lead-management-system",
      index: "03",
      title: "Lead Management System",
      subtitle: "CRM, Campaign & Form Platform",
      category: "Full-Stack & SaaS",
      role: "Full-Stack Engineering",
      description:
        "Lead tracking, dynamic form builder, analytics, campaign management and role-based access control.",
      highlights: [
        "Engineered end-to-end lead tracking pipelines to capture, qualify, and monitor prospect progress.",
        "Built a dynamic form builder enabling customizable intake forms without code changes.",
        "Implemented campaign management, performance analytics views, and granular role-based access control (RBAC).",
      ],
      tags: ["Lead Tracking", "Dynamic Form Builder", "Analytics", "Campaign Management", "RBAC"],
      status: "Enterprise Web App",
    },
    {
      id: "lilavati-college-cms",
      index: "04",
      title: "Lilavati College CMS",
      subtitle: "Institutional Web & Content Platform",
      category: "CMS & Web",
      role: "Website & CMS Development",
      description:
        "College content management system and website development.",
      highlights: [
        "Developed the public-facing institutional website with clean navigation and responsive layouts.",
        "Built a custom content management system (CMS) for managing academic pages, announcements, and media.",
        "Streamlined publishing workflows so college staff can update campus information independently.",
      ],
      tags: ["CMS", "Website Development", "Responsive UI", "Content Publishing"],
      status: "Live Institutional Site",
    },
    {
      id: "quanto-track",
      index: "05",
      title: "Quanto Track",
      subtitle: "Workforce & Project Operations Suite",
      category: "Full-Stack & SaaS",
      role: "Full-Stack & Analytics Engineering",
      description:
        "Employee attendance, project management, task tracking, analytics and automated reporting.",
      highlights: [
        "Built employee attendance tracking modules with daily status visibility and workforce summaries.",
        "Implemented project management and task tracking workflows to coordinate team deliverables.",
        "Created operational analytics dashboards paired with automated reporting pipelines.",
      ],
      tags: [
        "Employee Attendance",
        "Project Management",
        "Task Tracking",
        "Analytics",
        "Automated Reporting",
      ],
      status: "Operations Platform",
    },
  ] satisfies ProjectItem[],

  // Update dates, organizations, or descriptions here anytime.
  experience: [
    {
      id: "saas-and-operations",
      period: "Product Engineering",
      title: "Full-Stack SaaS & Internal Operations Platforms",
      organization: "Quanto Track · Lead Management System",
      description:
        "Architected and delivered business-critical web applications covering employee attendance, task tracking, dynamic form builders, campaign management, analytics, RBAC, and automated reporting.",
      projects: ["Quanto Track", "Lead Management System"],
    },
    {
      id: "mobile-realtime",
      period: "Mobile & APIs",
      title: "Real-Time Mobility & API Engineering",
      organization: "Yatrayog / Cabkaro",
      description:
        "Developed ride-hailing mobile experiences powered by real-time communication, state-driven ride management, and external service API integrations.",
      projects: ["Yatrayog / Cabkaro"],
    },
    {
      id: "cms-web",
      period: "Web & CMS",
      title: "Institutional Website & CMS Development",
      organization: "Lilavati College CMS",
      description:
        "Designed and built a responsive college website coupled with a maintainable content management system tailored for academic administration.",
      projects: ["Lilavati College CMS"],
    },
    {
      id: "qa-validation",
      period: "Quality Assurance",
      title: "Software Feature Testing & Functionality Validation",
      organization: "Ezy Billing",
      description:
        "Performed thorough feature testing and functionality validation across billing and invoicing workflows to ensure calculation accuracy and dependable behavior.",
      projects: ["Ezy Billing"],
    },
    {
      id: "academic-foundation",
      period: "Academic & Community",
      title: "Software Engineering & UI/UX Foundations",
      organization: "MAKAUT University, West Bengal",
      description:
        "Built a strong grounding in full-stack JavaScript/TypeScript, native mobile interfaces, UI/UX design, and collaborative hackathon problem-solving.",
      projects: ["MERN Stack", "Next.js", "UI/UX"],
    },
  ] satisfies ExperienceItem[],
}
