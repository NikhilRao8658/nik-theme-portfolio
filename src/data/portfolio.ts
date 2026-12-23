/**
 * Every fact on this site lives here. Edit this file and the whole site follows
 * (the chat assistant in api/chat.ts reads it too).
 */

export const profile = {
  fullName: 'Nikhilesh Rao',
  name: 'Nikhilesh Rao',
  first: 'Nikhil',
  /** The giant word in the hero. Keep it short (6–8 letters reads best). */
  heroWord: 'NIKHIL',
  initial: 'N',
  email: 'nrao8658@gmail.com',
  /** Shown on the site and used for the WhatsApp links (country code, no + or spaces). */
  phone: '+91 86589 19203',
  whatsapp: 'https://wa.me/918658919203?text=' + encodeURIComponent("Hi Nikhil, I saw your portfolio and I'd like to talk about a project."),
  location: 'Hyderabad, Telangana, India',
  timezone: 'Asia/Kolkata',
  links: {
    linkedin: 'https://www.linkedin.com/in/nikhil8658/',
    github: 'https://github.com/NikhilRao8658',
    githubHandle: '@NikhilRao8658',
  },
  resume: 'https://drive.google.com/file/d/1mxqU3mq7PcVPp-v9QG8yk2l9r37Zq7Yn/view?usp=sharing',
  portrait: {
    src: '/assets/portrait-cutout.webp',
    width: 761,
    height: 900,
    alt: 'Portrait of Nikhilesh Rao in a black shirt, arms crossed',
  },
  roles: ['Full Stack Developer', 'React Developer', 'Node.js & AWS Serverless Developer', 'Java & Spring Boot Developer'],
  availability: 'Open to opportunities',
  tagline: 'React · Node.js · AWS',
  description:
    'Junior Full Stack Developer with 1.5+ years of combined professional experience across internship and full-time roles, building ERP and CRM solutions using React, Node.js, Tailwind CSS and AWS services (Lambda, DynamoDB, API Gateway). Knowledgeable in Java, Spring Boot, Express.js, MongoDB and Redis, with a passion for building scalable, production-grade systems and solving real-world business problems.',
};

export type SkillCategory = { id: string; index: string; title: string; blurb: string; skills: string[] };

export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend',
    blurb: 'Responsive, mobile-friendly interfaces in React, styled with Tailwind CSS and fed by TanStack Query.',
    skills: ['HTML5', 'CSS3', 'JavaScript (ES6)', 'React', 'Tailwind CSS', 'TanStack Query', 'Bootstrap'],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend',
    blurb: 'REST APIs in Node.js and Express, with Java and Spring Boot on the enterprise side.',
    skills: ['Node.js', 'Express.js', 'Java', 'Spring Boot', 'Hibernate', 'REST APIs'],
  },
  {
    id: 'databases',
    index: '03',
    title: 'Databases',
    blurb: 'Document and key-value stores for production apps — DynamoDB day to day.',
    skills: ['DynamoDB', 'MongoDB', 'Redis', 'Firebase'],
  },
  {
    id: 'cloud',
    index: '04',
    title: 'Cloud & AWS',
    blurb: 'Serverless backends on AWS, monitored in CloudWatch.',
    skills: ['AWS Lambda', 'API Gateway', 'CloudWatch', 'Amazon S3'],
  },
  {
    id: 'tools',
    index: '05',
    title: 'Tools & Platforms',
    blurb: 'The everyday kit for building, testing and shipping.',
    skills: ['Git', 'GitHub', 'VS Code', 'Eclipse', 'Postman', 'Swagger'],
  },
];

export type ProjectCategory = 'professional' | 'freelance' | 'personal';

export type Metric = { value: string; label: string };
export type Project = {
  id: string;
  title: string;
  /** Optional; leave out when there is no date to show. */
  year?: string;
  kind: string;
  category: ProjectCategory;
  summary: string;
  stack: string[];
  contribution: string[];
  features: string[];
  metrics?: Metric[];
  image: string;
  github?: string;
  live?: string;
  /** Shown instead of links for confidential client work. */
  note?: string;
  team?: { name: string; github?: string }[];
};

const MERN = ['React', 'Node.js', 'Express.js', 'MongoDB'];
const CONFIDENTIAL = 'Client project built at Emobomo Soft Pvt Ltd. Source code and live links are confidential — email me for a demo.';

export const projects: Project[] = [
  {
    id: 'srr-sweets',
    title: 'SRR Sweets',
    year: '2026',
    kind: 'E-commerce · Admin panel',
    category: 'professional',
    summary: 'A complete e-commerce web app and admin panel that works seamlessly on desktop and mobile.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'DynamoDB'],
    contribution: [
      'Developed a complete e-commerce web application and admin panel in collaboration with a senior developer, contributing to both frontend and backend.',
      'Implemented product, category, inventory and customer management, along with order processing and order tracking.',
      'Built a fully responsive React UI with Tailwind CSS, integrated with Node.js APIs and AWS DynamoDB, and handled testing, bug fixing and deployment for a stable production release.',
    ],
    features: ['Product & category management', 'Inventory & customers', 'Order processing', 'Order tracking'],
    image: '/images/projects/srr-sweets.svg',
    note: CONFIDENTIAL,
  },
  {
    id: 'pushpadia',
    title: 'Pushpadia Matrimony',
    kind: 'Matrimony · MERN',
    category: 'freelance',
    summary: 'A matrimonial platform helping families find verified, privacy-protected matches.',
    stack: MERN,
    contribution: [
      'Built free registration (self or parent / guardian), login, match search, membership plans and profile management.',
    ],
    features: ['Registration & login', 'Match search', 'Membership plans', 'Profile management'],
    image: '/images/projects/pushpadia.jpg',
    live: 'https://www.pushpadia.com/',
  },
  {
    id: 'standards-one',
    title: 'Standards.ONE',
    kind: 'B2B e-commerce · AWS',
    category: 'professional',
    summary: 'B2B e-commerce for a supplier of analytical standards and certified reference materials for laboratories.',
    stack: ['React', 'Tailwind CSS', 'Framer Motion', 'AWS Lambda', 'API Gateway'],
    contribution: [
      'Built the React storefront: product catalogue and detail pages, a dedicated pharmaceutical range, cart and checkout, and a Request Quote flow.',
      'Added user login, password reset and a customer dashboard, styled with Tailwind CSS and Framer Motion and integrated with AWS API Gateway / Lambda backend APIs.',
    ],
    features: ['Product catalogue', 'Request Quote flow', 'Cart & checkout', 'Customer dashboard'],
    image: '/images/projects/standards-one.svg',
    note: CONFIDENTIAL,
  },
  {
    id: 'ashw',
    title: 'ASHW Ayurveda',
    kind: 'E-commerce store',
    category: 'professional',
    summary: 'Online store for an Ayurvedic perfume and wellness brand.',
    stack: ['React', 'PrimeReact', 'Node.js', 'REST APIs'],
    contribution: [
      'Worked on the React storefront with product categories, new launches, combo products, wishlist, cart and checkout.',
      'Built user accounts and a mobile-friendly bottom navigation.',
    ],
    features: ['Categories & combos', 'Wishlist', 'Cart & checkout', 'Mobile bottom navigation'],
    image: '/images/projects/ashw.jpg',
    note: CONFIDENTIAL,
  },
  {
    id: 'derma-academy',
    title: 'Derma Academy UK',
    kind: 'Education · MERN',
    category: 'freelance',
    summary: 'Website for a London academy offering accredited aesthetic, laser and dental training courses.',
    stack: MERN,
    contribution: [
      'Built as a freelance developer on the MERN stack: course listings, an online course application flow, consultation booking and a downloadable prospectus.',
      'Added a student sign-in area and a mobile-friendly responsive design.',
    ],
    features: ['Course listings', 'Online applications', 'Consultation booking', 'Student sign-in'],
    image: '/images/projects/derma-academy.jpg',
    live: 'https://www.dermaacademy.uk/',
  },
  {
    id: 'medical-research',
    title: 'Medical & Research Publications',
    kind: 'Publishing · MERN',
    category: 'freelance',
    summary: 'An international open-access publisher of peer-reviewed medical journals across 20+ specialties.',
    stack: MERN,
    contribution: [
      'Built the journal catalogue, online manuscript submission, and author / editor / reviewer guideline and sign-up pages.',
      'Added online fee payment, user login and the clinical desk services plans.',
    ],
    features: ['Journal catalogue', 'Manuscript submission', 'Online fee payment', 'User login'],
    image: '/images/projects/medical-research.jpg',
    live: 'https://www.medicalandresearch.com/',
  },
  {
    id: 'kondapally-erp',
    title: 'Kondapally ERP',
    year: '2025 — 2026',
    kind: 'ERP · Admin dashboard',
    category: 'professional',
    summary: 'ERP admin dashboard modules with automated invoicing, billing and payment tracking.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'DynamoDB'],
    contribution: [
      'Designed and developed ERP admin dashboard modules — Dashboard, Customer PO, Invoice Management and E-Bill Management — with automated invoicing, billing and payment-tracking workflows.',
      'Built responsive UI components with React and Tailwind CSS, integrated APIs and managed efficient data handling; completed, tested and deployed to production.',
    ],
    features: ['Customer PO', 'Invoice management', 'E-bill management', 'Payment tracking'],
    image: '/images/projects/kondapally-erp.svg',
    note: 'Internal client application built at Emobomo Soft Pvt Ltd. Code and live system are confidential — email me for a demo.',
  },
  {
    id: 'perfexion',
    title: 'Perfexion IT',
    kind: 'Company website · MERN',
    category: 'freelance',
    summary: 'Company website for an IT and non-IT consultancy and staffing firm.',
    stack: MERN,
    contribution: [
      'Built the service pages (Data Warehouse, AI, Data Science, SAP, Mobile Apps, Big Data), industry pages, blog and testimonials.',
      'Added WhatsApp contact integration.',
    ],
    features: ['Service pages', 'Industry pages', 'Blog & testimonials', 'WhatsApp contact'],
    image: '/images/projects/perfexion.jpg',
    live: 'https://perfexion.co.in/',
  },
  {
    id: 'mapstech',
    title: 'MAPS Tech Solutions',
    kind: 'Business website · MERN',
    category: 'freelance',
    summary: 'Business website for an IT services company.',
    stack: MERN,
    contribution: ["Built responsive pages that present the company's services and let clients get in touch."],
    features: ['Service pages', 'Responsive design', 'Client enquiries'],
    image: '/images/projects/mapstech.svg',
    live: 'https://mapstechsolutions.com/',
  },
  {
    id: 'sms-services',
    title: 'SMS Services',
    year: '2025',
    kind: 'Service booking · Team lead',
    category: 'personal',
    summary: 'Sada Mee Sevalo — a multi-service booking platform for requesting banking, legal and medical services from home.',
    stack: ['React + Vite', 'Firebase', 'Google Auth', 'Tailwind CSS', 'Node.js', 'Express.js'],
    contribution: [
      'As team lead, oversaw development and made sure the platform worked smoothly end to end.',
      'Implemented real-time data handling for efficient service delivery.',
    ],
    features: ['Multi-service booking', 'Google sign-in', 'Real-time data', 'Team of three'],
    image: 'https://i.imghippo.com/files/cS1212Lw.png',
    github: 'https://github.com/NikhilRao8658/SMS--Services',
    team: [{ name: 'Raghu' }, { name: 'Pradyuman Naik', github: 'https://github.com/Pradyumna-1' }],
  },
];

export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'professional', label: 'Professional' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'personal', label: 'Personal' },
];

export const stats = [
  { value: 1.5, decimals: 1, suffix: '+ yrs', label: 'Professional experience' },
  { value: projects.length, decimals: 0, suffix: '', label: 'Projects delivered' },
  { value: projects.filter((p) => p.live).length, decimals: 0, suffix: '', label: 'Live freelance websites' },
  { value: projects.filter((p) => p.category === 'professional').length, decimals: 0, suffix: '', label: 'Client products at Emobomo' },
];

export type TimelineItem = { period: string; title: string; org: string; place?: string; kind: 'Work' | 'Education'; points: string[]; skills?: string[] };

export const timeline: TimelineItem[] = [
  {
    period: 'Oct 2025 — Present',
    title: 'Junior Full Stack Developer',
    org: 'Emobomo Soft Pvt Ltd',
    place: 'Hyderabad',
    kind: 'Work',
    points: [
      'Contributing to ERP and CRM applications, delivering features across completed and ongoing enterprise projects in diverse business domains.',
      'Building scalable, responsive frontend components with React, Tailwind CSS and TanStack Query; designing and integrating RESTful APIs with Node.js and AWS (DynamoDB, Lambda, API Gateway).',
      'Partnering with cross-functional teams to ship features, debug and resolve production issues, monitor application health in CloudWatch, and drive continuous performance improvements.',
    ],
    skills: ['React', 'Tailwind CSS', 'TanStack Query', 'Node.js', 'AWS Lambda', 'DynamoDB', 'API Gateway', 'CloudWatch'],
  },
  {
    period: 'Mar 2025 — Jul 2025',
    title: 'Web Developer Intern',
    org: 'Gollamudi Technology and Software',
    place: 'Hyderabad',
    kind: 'Work',
    points: [
      'Led a development team of 5 to design and build a web application, managing task delegation and coordinating feature delivery.',
      'Built responsive UI components with React, JavaScript and Tailwind CSS, with hands-on exposure to modern frontend practices and workflows.',
    ],
    skills: ['React', 'JavaScript', 'Tailwind CSS', 'Team leadership'],
  },
  {
    period: '2020 — 2023',
    title: 'Bachelor of Computer Applications',
    org: 'Vikram Deb University',
    place: 'Jeypore',
    kind: 'Education',
    points: ['CGPA 6.8 / 10. A solid foundation in computer science through theory and coursework.'],
  },
  {
    period: '2017 — 2019',
    title: 'CHSE (XII), Science',
    org: 'Vikram Deb University',
    place: 'Jeypore',
    kind: 'Education',
    points: ['Science stream — physics, chemistry and mathematics. Scored 49%.'],
  },
  {
    period: '2017',
    title: 'CBSE (X)',
    org: 'Modern English School',
    kind: 'Education',
    points: ['CGPA 8.8.'],
  },
];

export type Highlight = { title: string; org: string; detail: string; kind: string; link?: string };

export const highlights: Highlight[] = [
  {
    title: 'Team lead',
    org: 'Gollamudi Technology and Software',
    kind: 'Leadership',
    detail: 'Led a 5-member team to design and build a web application.',
  },
  {
    title: 'Shipped to production',
    org: 'Emobomo Soft Pvt Ltd',
    kind: 'Delivery',
    detail: 'ERP, CRM and e-commerce modules running for real client businesses.',
  },
  {
    title: 'Live freelance websites',
    org: 'Freelance',
    kind: 'Freelance',
    detail: 'MERN sites for clients in education, medical publishing, matrimony and IT services.',
  },
];

export type Certification = { issuer: string; name: string; detail?: string; link?: string };

export const certifications: Certification[] = [
  {
    issuer: 'JSpiders',
    name: 'Full Stack Java Development',
    detail: 'Core & Advanced Java, JDBC, Servlets, Hibernate, Spring, Spring Boot and web technologies.',
  },
];

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

const norm = (s: string) => s.toLowerCase().replace(/\.js$|\s*\(es6\)$/, '').replace(/^aws /, '');

/** Which projects use a given skill — used by the Skills section. */
export function projectsUsing(skill: string): string[] {
  const s = norm(skill);
  return projects.filter((p) => p.stack.some((t) => norm(t) === s || (s === 'react' && t.startsWith('React')))).map((p) => p.title);
}
