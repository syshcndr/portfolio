export const RESUME_DATA = {
  profile: {
    name: 'SUYASH CHANDRA',
    role: 'FullStack Developer',
    company: 'Sapiens (R&D)',
    location: 'Bengaluru, India',
    careerStart: '2022-07-12',
    educationShort: 'B.Tech CSE · VIT',
    email: 'suyash.03@gmail.com',
    phone: '+91-9121575903',
    github: 'https://github.com/syshcndr',
    githubLabel: 'github.com/syshcndr',
    linkedin: 'https://linkedin.com/in/syshcndr03',
    linkedinLabel: 'in/syshcndr03',
    bio: 'Building modular Next.js & React platforms, REST/GraphQL integrations, enterprise OAuth/RBAC security flows, and cloud-native Docker/Kubernetes systems.',
    coreTech: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Docker', 'Azure'],
  },

  experience: [
    {
      period: 'JUL 2022 – PRESENT',
      role: 'FullStack Developer',
      company: 'Sapiens',
      location: 'Bengaluru',
      bullets: [
        'Transitioned legacy Gatsby Insurance P&C Portals to modern Next.js, React, and TypeScript SSR/ISR architectures.',
        'Developed & integrated REST and GraphQL APIs across multiple backend systems; engineered reusable custom hooks (Pub-Sub, useFetch with SWR Caching, useDataCallback) with Memoization and Lazy Loading.',
        'Built and maintained dynamic forms via in-house low-code tools, bridging standard engineering and rapid configuration using advanced JavaScript.',
        'Delivered enterprise security & UX POCs: OAuth/OIDC & RBAC auth, Whatfix interactive onboarding, WCAG accessibility upgrades (Axe Tool), and BrowserStack cross-device responsiveness.',
        'Ensured code quality with Jest, React Testing Library, and PR code reviews; led a 4-member cross-functional R&D squad and mentored delivery teams.',
      ],
      tech: ['Next.js', 'React', 'TypeScript', 'GraphQL', 'OAuth/OIDC', 'Jest'],
    },
    {
      period: 'JAN 2022 – JUN 2022',
      role: 'Intern',
      company: 'IBM',
      location: 'Gurgaon',
      bullets: [
        'Engineered a Server Monitoring Dashboard Automation Project fetching CPU usage, disk space, and RAM metrics across multiple servers via Ansible.',
        'Integrated InfluxDB for time-series metric storage and Grafana for real-time visualization dashboards.',
        'Completed intensive Full-Stack training in C# Fullstack and Azure; implemented automation & monitoring workflows using Python, YAML, Ansible, and Ansible Tower.',
      ],
      tech: ['Ansible', 'InfluxDB', 'Grafana', 'Python', 'Azure', 'C# Fullstack'],
    },
  ],

  projects: [
    {
      id: 'iot-monitoring',
      category: 'FULL-STACK',
      year: 'FEATURED',
      title: 'IoT Monitoring System',
      summary: 'Cloud-based platform to manage IoT devices with real-time data synchronization across multiple web & mobile client apps.',
      details: 'Unified JavaScript stack combining React web dashboards, React Native mobile apps, Express.js APIs, and MongoDB for real-time multi-client device sync.',
      tech: ['JavaScript', 'React', 'React Native', 'Express.js', 'MongoDB'],
    },
    {
      id: 'flipr-kanban',
      category: 'HACKATHON',
      year: 'FLIPR 2020',
      title: 'Kanban Project Manager',
      summary: 'Web-based Kanban-style list-making project management application built for Flipr Hackathon 2020.',
      details: 'Designed responsive task boards, column workflows, and fast client-side state updates for agile project tracking.',
      tech: ['JavaScript', 'React', 'Node.js', 'HTML', 'CSS'],
    },
    {
      id: 'hackovit-ncert',
      category: 'HACKATHON',
      year: 'HACKOVIT20',
      title: 'NCERT & Doubt Solver App',
      summary: 'Mobile application for easy access to NCERT textbooks alongside a student community for peer doubt solving.',
      details: 'Built during Hackovit20 to make NCERT study materials effortless to browse on mobile with integrated community Q&A.',
      tech: ['React Native', 'JavaScript', 'Mobile UX'],
    },
  ],

  skills: [
    {
      group: 'LANGUAGES',
      items: ['JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Python', 'YAML'],
    },
    {
      group: 'FRAMEWORKS / LIBS',
      items: ['ReactJS', 'NextJS', 'Node.js', 'ExpressJS', 'React Native', 'Jest', 'React Testing Library'],
    },
    {
      group: 'DATABASES / APIS',
      items: ['MongoDB', 'PostgreSQL', 'InfluxDB', 'REST APIs', 'GraphQL', 'SWR Caching'],
    },
    {
      group: 'CLOUD / DEVOPS',
      items: ['Git', 'Docker', 'Kubernetes', 'Azure', 'Supabase', 'Ansible', 'Grafana', 'WCAG / Axe'],
    },
  ],

  education: {
    school: 'Vellore Institute of Technology, Bhopal',
    degree: 'B.Tech in Computer Science & Engineering',
    period: '2018 – 2022',
  },

  certifications: [
    'Microsoft Certified: Azure Fundamentals',
    'Certified ScrumMaster (CSM)',
    'HTML, CSS, and JavaScript for Web Developers',
    'NASSCOM — Analyst Security Operations Centre (SSC Q0909) — GOLD',
  ],
};
