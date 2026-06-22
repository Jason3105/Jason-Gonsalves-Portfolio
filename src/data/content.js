// ========================================
// PORTFOLIO CONTENT DATA
// ========================================

export const profile = {
  name: 'Jason',
  fullName: 'Jason Gonsalves',
  tagline: 'FRCRCE \'27 | WEB DEV | BLOCKCHAIN | DESIGN THINKER | PROBLEM SOLVER',
  bio: `Fourth-year engineering student and full-stack developer focused on AI and blockchain, with hands-on experience building scalable applications using the MERN stack, Next.js, Django, and FastAPI.`,
  secondaryBio: `Based in Vasai, Maharashtra. I build intelligent solutions exploring Ethereum and Solana ecosystems, developing responsive, production-ready systems and smart contracts.`,
  role: 'Full Stack Web Developer & Blockchain Enthusiast',
  location: 'Vasai, Maharashtra',
  github: 'https://github.com/Jason3105',
  linkedin: 'https://linkedin.com/in/jasongonsalves',
  email: 'jasongonsalves3105@outlook.com',
  avatar: '/profile.png',
  education: {
    institution: 'Fr. Conceicao Rodrigues College of Engineering (FRCRCE), Mumbai',
    degree: 'B.E. Computers (Honours in Blockchain)',
    duration: '2023 - Present',
    cgpa: '8.464 / 10',
  },
};

export const aboutSections = [
  {
    label: 'Role',
    content: 'Full Stack Web Developer & Blockchain Enthusiast. I focus on developing responsive, production-ready systems and smart contracts.',
  },
  {
    label: 'Focus',
    content: 'Exploring Ethereum and Solana ecosystems, building decentralized applications, and integrating AI tools with automation workflows.',
  },
  {
    label: 'Stack',
    content: 'Next.js, React, Node.js, Django, FastAPI, Solidity, Ether.js, Web3.js, MongoDB, PostgreSQL.',
  },
  {
    label: 'Education',
    content: 'Bachelor of Engineering in Computers (Honours in Blockchain) at FRCRCE, Mumbai (2023 - Present). CGPA: 8.464 / 10.',
  },
  {
    label: 'Interests',
    content: 'Problem Solving, Graphic Designing, Video Editing, SEO, Flutter Development, and leading operational workflows.',
  },
  {
    label: 'Location',
    content: 'Vasai, Maharashtra',
  },
];

export const journey = [
  {
    chapter: 'current',
    chapterLabel: 'Current',
    chapterIcon: '🚀',
    chapterColor: '#84cc16',
    items: [
      {
        id: 'virtue',
        type: 'featured',
        title: 'Full Stack Web Developer',
        subtitle: 'Virtue Crennovative Solutions',
        logo: '',
        date: 'NOV 2025 — PRESENT',
        description: 'Developing a scalable, multi-tenant e-commerce marketplace platform, focusing on high-performance user interfaces, efficient database transactions, and optimized backend routing.',
        techStack: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'TypeScript'],
        images: [],
        label: 'WORK',
        modalDetails: [
          'Designing and building core features for a scalable, multi-tenant B2B/B2C e-commerce marketplace platform.',
          'Engineering highly responsive, pixel-perfect, and accessible frontend interfaces using Next.js, React, and TypeScript.',
          'Optimizing server-side rendering, data pre-fetching strategies, and API routing structures to minimize page-load latency.',
          'Designing and standardizing secure database schemas (PostgreSQL) and transaction workflows to ensure data consistency during checkouts.',
        ],
      },
      {
        id: 'tedxcrce-head',
        type: 'card',
        title: 'Internship Expo & Operations Head',
        subtitle: 'TEDxCRCE',
        logo: '',
        date: 'JUN 2025 — PRESENT',
        description: 'Leading the strategy, planning, and execution of the TEDxCRCE Internship Expo, onboarding 31 corporate partners and managing pipelines for 250+ student candidates.',
        techStack: ['Leadership', 'Event Management', 'Operations', 'Corporate Relations'],
        label: 'LEADERSHIP',
        modalDetails: [
          'Spearheading the strategy, planning, and end-to-end operational execution of the TEDxCRCE Internship Expo.',
          'Directing corporate outreach, onboarding, and coordination with 31 participating companies and startup recruiters.',
          'Managing the screening and scheduling workflow for 250+ student applicants to optimize interview coordination.',
          'Collaborating with cross-functional design, tech, marketing, and sponsorship teams to maintain brand integrity and operational synchronization.',
        ],
      },
    ],
  },
  {
    chapter: 'experience',
    chapterLabel: 'Experience',
    chapterIcon: '💼',
    chapterColor: '#06b6d4',
    items: [
      {
        id: 'tedxcrce-design',
        type: 'card',
        title: 'Design Manager',
        subtitle: 'TEDxCRCE',
        logo: '',
        date: 'AUG 2024 — JUN 2025',
        description: 'Led visual brand identity and digital/print collateral creation for TEDxCRCE, managing a team of designers to execute successful event marketing.',
        techStack: ['Design Thinking', 'Graphic Design', 'Team Management', 'Branding'],
        label: 'MANAGEMENT',
        modalDetails: [
          'Directed design initiatives and established the visual brand guidelines for TEDxCRCE across digital and physical touchpoints.',
          'Coordinated with multi-disciplinary teams (curation, web development, marketing) to ensure smooth event branding and asset execution.',
          'Managed creative workflows for poster design, speaker announcements, stage layouts, and overall event aesthetics.',
        ],
      },
    ],
  },
  {
    chapter: 'foundation',
    chapterLabel: 'Foundation',
    chapterIcon: '🎓',
    chapterColor: '#3b82f6',
    items: [
      {
        id: 'frcrce',
        type: 'card',
        title: 'B.E. Computers (Honours in Blockchain)',
        subtitle: 'Fr. Conceicao Rodrigues College of Engineering (FRCRCE), Mumbai',
        date: '2023 — 2027',
        description: 'Pursuing a Bachelor of Engineering in Computer Engineering with a specialized Honours in Blockchain.',
        techStack: ['MERN Stack', 'SQL', 'Solidity', 'Cloud Computing', 'Deep Learning', 'Docker', 'FastAPI'],
        label: 'EDUCATION',
        logo: '',
        modalDetails: [
          'Maintaining a strong academic standing with a current cumulative GPA of 8.464 / 10.',
          'Relevant Coursework: Data Structures & Algorithms, Database Management Systems, Computer Networks, Operating Systems, Cloud Computing, Distributed Systems, DevOps, Deep Learning.',
        ],
      },
      {
        id: 'thomas-baptista',
        type: 'card',
        title: 'XIIth — Science (PCM + CS)',
        subtitle: 'Thomas Baptista Junior College',
        date: '2021 — 2023',
        description: 'Completed Higher Secondary Certificate with a focus on Physics, Chemistry, Mathematics, and Computer Science.',
        techStack: ['HTML5', 'Assembly Language (8085)', 'C++'],
        label: 'EDUCATION',
        logo: '',
        modalDetails: [],
      },
      {
        id: 'st-augustines',
        type: 'card',
        title: 'Xth — Secondary School',
        subtitle: "St. Augustine's High School",
        date: '2015 — 2021',
        description: 'Completed Secondary School Certificate with active involvement in sports and student leadership.',
        techStack: ['Leadership', 'Sports'],
        label: 'EDUCATION',
        logo: '',
        modalDetails: [],
      },
    ],
  },
];

export const projects = [
  {
    id: 'articea',
    name: 'Articea',
    tagline: 'Digital marketplace for local artisans',
    description: 'A Next.js & PostgreSQL e-commerce platform designed to connect local artisans with buyers worldwide. Built with multi-portal integration for customers, sellers, and admins, featuring secure transaction flows, email notifications, and optimized search engine indexing.',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'SMTP', 'SEO'],
    liveUrl: 'https://articea.in',
    githubUrl: '',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
    logo: '/articea/logo.png',
    navBg: '#ffffff',
    images: [
      '/articea/home.png',
      '/articea/products.png',
      '/articea/seller.png'
    ],
    portals: [
      { label: 'articea.in', url: 'https://articea.in' },
      { label: 'seller.articea.in', url: 'https://seller.articea.in' }
    ],
  },
  {
    id: 'authblock',
    name: 'Authblock',
    tagline: 'Blockchain-based credential verification',
    description: 'Enterprise-grade blockchain system using Ethereum (Sepolia Testnet) and AWS (S3, Lambda, SNS, SQS) to securely generate, store, and verify academic marksheets, preventing academic credential fraud.',
    techStack: ['Next.js', 'Ether.js', 'AWS S3/Lambda', 'Flutter', 'Solidity'],
    liveUrl: 'https://authblock.onrender.com',
    githubUrl: 'https://github.com/Jason3105/Authblock',
    color: '#a855f7',
    gradient: 'linear-gradient(135deg, #a855f7, #c084fc)',
    logo: '/authblock/logo.png',
    navBg: '#0a0a0a',
    images: [
      '/authblock/home.png',
      '/authblock/marksheet-issuance.png',
      '/authblock/access-management.png',
      '/authblock/network-stats.png',
      '/authblock/profile.png'
    ],
  },
  {
    id: 'cashnet',
    name: 'Cashnet',
    tagline: 'AI-powered DeFi risk and fraud detection',
    description: 'Platform featuring ML-based market prediction, threat classification, volatility forecasting, and intelligent trading agents. Integrated FastAPI and Next.js with scikit-learn models and Web3 network interfaces.',
    techStack: ['FastAPI', 'Next.js', 'Ether.js', 'scikit-learn', 'PostgreSQL'],
    liveUrl: 'https://cash-net.vercel.app',
    githubUrl: 'https://github.com/Jason3105/Cashnet',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899, #f472b6)',
    logo: '',
    navBg: '#ffffff',
    noEmbed: true,
    images: [
      '/cashnet/home.png',
      '/cashnet/overview.png',
      '/cashnet/market-analysis.png',
      '/cashnet/threats.png',
      '/cashnet/simulation.png',
    ],
  },
];

export const ideas = [
  {
    icon: '🏆',
    title: 'IIT Madras Competition (Healing Algorithms)',
    description: 'Presented a Brain Tumor Detection Model at the Healing Algorithms competition, showcasing the application of AI in healthcare diagnostics.',
    phase: 'Achievement',
    phaseColor: '#f59e0b',
    type: 'exploring',
  },
  {
    icon: '🏅',
    title: 'IIT Madras Competition (Digital Law & Policy)',
    description: 'Won 3rd Prize in the Digital Law & Policy Track Competition at IIT Madras for developing innovative technology-driven policy solutions.',
    phase: 'Achievement',
    phaseColor: '#3b82f6',
    type: 'exploring',
  },
];

export const skills = {
  'Languages': ['C', 'Java', 'Python', 'JavaScript', 'TypeScript', 'Solidity'],
  'Frontend': ['HTML', 'CSS', 'React.js', 'Next.js'],
  'Backend & Databases': ['Node.js', 'Django', 'FastAPI', 'SQL', 'MongoDB', 'PostgreSQL'],
  'Blockchain & Cloud': ['Ether.js', 'Web3.js', 'Smart Contracts', 'AWS', 'Docker', 'Firebase'],
};

