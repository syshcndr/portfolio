export const RESUME_DATA = {
  player: {
    name: 'SUYASH CHANDRA',
    shortName: 'SUYASH',
    title: 'FULLSTACK DEVELOPER',
    guild: 'SAPIENS R&D',
    location: 'BENGALURU, IN',
    email: 'suyash.03@gmail.com',
    phone: '+91-9121575903',
    github: 'https://github.com/syshcndr',
    githubLabel: 'github.com/syshcndr',
    linkedin: 'https://linkedin.com/in/syshcndr03',
    linkedinLabel: 'linkedin.com/in/syshcndr03',
    domain: 'suyashchandra.com',
    bio: 'FullStack Developer in R&D at Sapiens, Bengaluru. Building modular Next.js & React platforms, REST/GraphQL integrations, enterprise OAuth/RBAC security flows, and cloud-native Docker/Kubernetes systems.',
    stats: [
      { label: 'EXP LVL', value: '4+ YRS', pct: 88, color: 'cyan' },
      { label: 'SQUAD LEAD', value: '4 DEVS', pct: 82, color: 'gold' },
      { label: 'CERTS', value: '4 / 4', pct: 100, color: 'green' },
    ],
  },

  traits: [
    {
      code: 'MOD-01',
      title: 'FRONTEND & UX CRAFT',
      desc: 'Next.js SSR/ISR, React, TypeScript, custom SWR/Pub-Sub hooks, WCAG accessibility (Axe), and cross-device QA.',
    },
    {
      code: 'MOD-02',
      title: 'FULL-STACK & SECURITY',
      desc: 'REST & GraphQL APIs, Node.js, Express.js, MongoDB, PostgreSQL, OAuth/OIDC, RBAC, Jest & RTL testing.',
    },
    {
      code: 'MOD-03',
      title: 'CLOUD & LEADERSHIP',
      desc: 'Docker, Kubernetes, Azure, Supabase, Ansible/Grafana monitoring, PR code reviews, and 4-dev squad mentoring.',
    },
  ],

  experience: [
    {
      stage: 'BOSS QUEST',
      period: 'JUN 2022 – PRESENT',
      role: 'FullStack Developer',
      company: 'Sapiens',
      location: 'Bengaluru',
      summary: 'Modular, configuration-driven Insurance P&C Portals within the R&D department.',
      bullets: [
        'Transitioned legacy Gatsby Insurance P&C Portals to modern Next.js, React, and TypeScript SSR/ISR architectures.',
        'Developed & integrated REST and GraphQL APIs across multiple backend systems; engineered reusable custom hooks (Pub-Sub, useFetch with SWR Caching, useDataCallback) with Memoization and Lazy Loading.',
        'Built and maintained dynamic forms via in-house low-code tools, bridging standard engineering and rapid configuration using advanced JavaScript.',
        'Delivered enterprise security & UX POCs: OAuth/OIDC & RBAC auth, Whatfix interactive onboarding, WCAG accessibility upgrades (Axe Tool), and BrowserStack cross-device responsiveness.',
        'Ensured code quality with Jest, React Testing Library, and PR code reviews; led a 4-member cross-functional R&D squad and mentored delivery teams.',
      ],
      loot: ['Next.js', 'React', 'TypeScript', 'GraphQL', 'OAuth/OIDC', 'Jest'],
    },
    {
      stage: 'SIDE QUEST',
      period: 'JAN 2022 – JUN 2022',
      role: 'Intern',
      company: 'IBM',
      location: 'Gurgaon',
      summary: 'Automated multi-server monitoring dashboards & intensive Full-Stack / Azure training.',
      bullets: [
        'Engineered a Server Monitoring Dashboard Automation Project fetching CPU usage, disk space, and RAM metrics across multiple servers via Ansible.',
        'Integrated InfluxDB for time-series metric storage and Grafana for real-time visualization dashboards.',
        'Completed intensive Full-Stack training in C# Fullstack and Azure; implemented automation & monitoring workflows using Python, YAML, Ansible, and Ansible Tower.',
      ],
      loot: ['Ansible', 'InfluxDB', 'Grafana', 'Python', 'Azure', 'C# Fullstack'],
    },
  ],

  projects: [
    {
      id: 'iot-monitoring',
      cartCode: 'CART-01',
      category: 'FULL-STACK',
      year: 'FEATURED',
      title: 'IoT Monitoring System',
      summary: 'Cloud-based platform to manage IoT devices with real-time data synchronization across multiple web & mobile client apps.',
      details: 'Unified JavaScript stack combining React web dashboards, React Native mobile apps, Express.js APIs, and MongoDB for real-time multi-client device sync.',
      tech: ['JavaScript', 'React', 'React Native', 'Express.js', 'MongoDB'],
      liveUrl: 'https://suyashchandra.com',
      repoUrl: 'https://github.com/syshcndr',
    },
    {
      id: 'server-monitoring',
      cartCode: 'CART-02',
      category: 'DEVOPS',
      year: 'IBM 2022',
      title: 'Server Monitoring Automation',
      summary: 'Automated multi-server telemetry pipeline collecting CPU, disk, and RAM metrics via Ansible into InfluxDB & Grafana.',
      details: 'Built with Python, YAML, Ansible, and Ansible Tower to continuously collect infrastructure telemetry across servers and visualize live health dashboards in Grafana.',
      tech: ['Ansible', 'InfluxDB', 'Grafana', 'Python', 'YAML', 'Azure'],
      liveUrl: null,
      repoUrl: 'https://github.com/syshcndr',
    },
    {
      id: 'flipr-kanban',
      cartCode: 'CART-03',
      category: 'HACKATHON',
      year: 'FLIPR 2020',
      title: 'Kanban Project Manager',
      summary: 'Web-based Kanban-style list-making project management application built for Flipr Hackathon 2020.',
      details: 'Designed responsive task boards, column workflows, and fast client-side state updates for agile project tracking.',
      tech: ['JavaScript', 'React', 'Node.js', 'HTML', 'CSS'],
      liveUrl: null,
      repoUrl: 'https://github.com/syshcndr',
    },
    {
      id: 'hackovit-ncert',
      cartCode: 'CART-04',
      category: 'HACKATHON',
      year: 'HACKOVIT20',
      title: 'NCERT & Doubt Solver App',
      summary: 'Mobile application for easy access to NCERT textbooks alongside a student community for peer doubt solving.',
      details: 'Built during Hackovit20 to make NCERT study materials effortless to browse on mobile with integrated community Q&A.',
      tech: ['React Native', 'JavaScript', 'Mobile UX'],
      liveUrl: null,
      repoUrl: 'https://github.com/syshcndr',
    },
  ],

  skills: [
    {
      group: 'LANGUAGES',
      color: 'cyan',
      items: ['JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Python', 'YAML'],
    },
    {
      group: 'FRAMEWORKS / LIBS',
      color: 'gold',
      items: ['ReactJS', 'NextJS', 'Node.js', 'ExpressJS', 'React Native', 'Jest', 'React Testing Library'],
    },
    {
      group: 'DATABASES / APIS',
      color: 'green',
      items: ['MongoDB', 'PostgreSQL', 'InfluxDB', 'REST APIs', 'GraphQL', 'SWR Caching'],
    },
    {
      group: 'CLOUD / DEVOPS',
      color: 'magenta',
      items: ['Git', 'Docker', 'Kubernetes', 'Azure', 'Supabase', 'Ansible', 'Grafana', 'WCAG / Axe'],
    },
  ],

  education: {
    school: 'Vellore Institute of Technology, Bhopal',
    degree: 'B.Tech in Computer Science & Engineering',
    period: '2018 – 2022',
  },

  trophies: [
    {
      title: 'Hacktoberfest 2020 — Open Source',
      desc: 'Contributed documentation to Open Source projects including Gatsby and Appwrite.',
    },
    {
      title: 'Flipr Hackathon 2020',
      desc: 'Developed a Kanban-style list-making Project Management Web Application.',
    },
    {
      title: 'Hackovit20',
      desc: 'Built a mobile app for quick NCERT book access and community doubt solving.',
    },
  ],

  certifications: [
    'Microsoft Certified: Azure Fundamentals',
    'Certified ScrumMaster (CSM)',
    'HTML, CSS, and JavaScript for Web Developers',
    'NASSCOM — Analyst Security Operations Centre (SSC Q0909) — GOLD',
  ],
};
