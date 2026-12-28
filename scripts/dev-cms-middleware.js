import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * TC Consultancy FZC — Dev Server Shared Backend Middleware
 * Mirrors the Hostinger MySQL & PHP API (auth.php, content.php, media.php, enquiries.php, contact.php)
 * Enforces real server-side bcrypt authentication, single-request bootstrap, social links,
 * enable/disable flags, and SQL-compatible binary media streaming (/api/media.php?id=<id>).
 */

const STORE_PATH = path.resolve(process.cwd(), 'public', 'data', 'cms_store.json');
const SESSION_COOKIE_NAME = 'tc_dev_session';
const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

// Server-side in-memory session registry (cleared on logout / server restart)
const activeSessions = new Map();

// Server-side HMAC secret for customer chat session tokens (never exposed to client)
const CHAT_TOKEN_SECRET = process.env.CHAT_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const chatRecoveryTokens = new Map();

function signChatToken(sessionId) {
  return crypto.createHmac('sha256', CHAT_TOKEN_SECRET).update(String(sessionId)).digest('hex');
}

const OFFICIAL_LOGO = '/images/tc-consultancy-logo.png';

const DEFAULT_SOCIAL_LINKS = [
  {
    id: 'social-linkedin',
    platform: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com',
    enabled: true,
    showInFooter: true,
    showInContact: true,
  },
  {
    id: 'social-whatsapp',
    platform: 'whatsapp',
    label: 'WhatsApp (+91 8105233700)',
    url: 'https://wa.me/918105233700?text=Hello%20TC%20Consultancy,%20I%20would%20like%20to%20inquire%20about%20your%20engineering%20consultancy%20services.',
    enabled: true,
    showInFooter: true,
    showInContact: true,
    showFloating: true,
  },
  {
    id: 'social-twitter',
    platform: 'twitter',
    label: 'X (Twitter)',
    url: 'https://x.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-facebook',
    platform: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-instagram',
    platform: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-youtube',
    platform: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
];

const INITIAL_STORE = {
  settings: {
    site_name: 'TC Consultancy FZC',
    site_tagline: 'Engineering & Project Management',
    admin_slug: 'tcdashboard',
    contact_email: 'info@tcconsultancy.in',
    contact_phone: '+971 6 557 3924',
    india_phone: '+91 89714 82255',
    whatsapp_phone: '+91 8105233700',
    contact_fax: '+971 6 557 3925',
    office_address: 'P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates',
    site_logo_url: OFFICIAL_LOGO,
    site_logo_dark_url: '',
    site_logo_mobile_url: OFFICIAL_LOGO,
    site_favicon_url: '',
  },
  branding: {
    siteName: 'TC Consultancy FZC',
    siteTagline: 'Engineering & Project Management',
    siteLogoUrl: OFFICIAL_LOGO,
    siteLogoDarkUrl: '',
    siteLogoMobileUrl: OFFICIAL_LOGO,
    siteFaviconUrl: '',
  },
  social_links: DEFAULT_SOCIAL_LINKS,
  page_sections_home: [
    {
      id: 'hero',
      label: 'Hero Banner',
      enabled: true,
      title: 'ADDING VALUE THROUGH PROFESSIONAL ENGINEERING',
      subtitle: 'A comprehensive engineering consulting firm delivering design, project management, and commercial management services across the Middle East.',
      badgeText: 'ENGINEERING EXCELLENCE SINCE 2017',
      ctaText: 'OUR SERVICES',
      ctaLink: 'services',
      imageUrl: '/images/hero-dubai-skyline.jpg'
    },
    {
      id: 'expertise',
      label: 'Comprehensive Engineering Capabilities',
      enabled: true,
      title: 'COMPREHENSIVE ENGINEERING CAPABILITIES',
      subtitle: 'From pre-design feasibility and FIDIC tender bills to on-site project governance, TPI services, and mechanical trading.',
      badgeText: 'DISCIPLINE COVERAGE'
    },
    {
      id: 'metrics',
      label: 'Performance Metrics',
      enabled: true,
      title: 'MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE',
      subtitle: 'Over 27 years of chartered commercial governance and structural engineering excellence.',
      badgeText: 'PORTFOLIO METRICS'
    },
    {
      id: 'clients',
      label: 'Institutional Clients',
      enabled: true,
      title: 'TRUSTED BY MINISTRIES & LEADING OPERATORS',
      subtitle: 'Earning and establishing the trust of regional government authorities and blue-chip developers.',
      badgeText: 'INSTITUTIONAL PARTNERSHIPS'
    },
    {
      id: 'map',
      label: 'Regional Footprint Across the Arabian Gulf',
      enabled: true,
      title: 'REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF',
      subtitle: 'Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.',
      badgeText: 'INTERACTIVE GEOGRAPHY'
    },
    {
      id: 'portfolio',
      label: 'Delivered Projects',
      enabled: true,
      title: 'SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS',
      subtitle: 'Representative track record across high-rise residential, aerospace infrastructure, and marine developments.',
      badgeText: 'CASE STUDIES'
    },
    {
      id: 'iso',
      label: 'ISO & Accreditations',
      enabled: true,
      title: 'ACCREDITED QUALITY MANAGEMENT SYSTEMS',
      subtitle: 'Strict adherence to ISO 9001:2015, RICS, and AACEI international standards.',
      badgeText: 'GOVERNANCE & STANDARDS'
    },
    {
      id: 'cta',
      label: 'Request RFQ Proposal Banner',
      enabled: true,
      title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
      subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
      badgeText: 'EXECUTIVE ADVISORY',
      ctaText: 'REQUEST RFQ PROPOSAL',
      ctaLink: 'contact'
    },
    {
      id: 'faqs',
      label: 'Frequently Asked Technical Questions',
      enabled: true,
      title: 'FREQUENTLY ASKED TECHNICAL QUESTIONS',
      subtitle: 'Everything you need to know about our engagement terms, FIDIC contracts, and rate matrices.',
      badgeText: 'FAQ'
    },
    {
      id: 'contact',
      label: 'Contact & Offices',
      enabled: true,
      title: 'SHARJAH AIRPORT INTERNATIONAL FREE ZONE HQ',
      subtitle: 'Sharjah: +971 6 557 3924 • India: +91 89714 82255 • WhatsApp: +91 8105233700 • Email: info@tcconsultancy.in',
      badgeText: 'OPERATIONS'
    }
  ],
  about_content: {
    headline: 'ADDING VALUE THROUGH PROFESSIONAL INTEGRITY',
    introText: 'TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm fulfilling client needs in a timely and efficient manner across the GCC region.',
    directorExperienceYears: '30',
    directorBio: 'Our Directors have a combined experience of 30 years, which has enriched their knowledge and expertise in the field of construction and infrastructure. Our objective is to earn and establish the trust and goodwill of every patron in order to embark on a long-lasting and mutually beneficial professional relationship with them.',
    pillar1Title: 'Precision & Rigor',
    pillar1Desc: 'Uncompromising adherence to detailed bills of quantities, engineering tolerances, and accurate statutory compliance.',
    pillar2Title: 'Commercial Transparency',
    pillar2Desc: 'Independent cost governance following RICS standards, protecting client investments against inflated variations.',
    pillar3Title: 'Sustainable Engineering',
    pillar3Desc: 'Energy-efficient MEP systems and environmentally conscious structural designs built for Gulf climate realities.'
  },
  about_team: [
    {
      id: 'team-1',
      name: 'Eng. Tariq Al-Mansoor',
      role: 'Managing Director & Chartered Surveyor',
      credentials: 'BSc Civil Eng., MRICS, Chartered Project Professional',
      bio: 'Over 28 years directing multidisciplinary engineering teams across GCC megaprojects, specialized in FIDIC contract arbitration and commercial feasibility.',
      image: '',
      enabled: true
    },
    {
      id: 'team-2',
      name: 'Simon K. Davies',
      role: 'Head of Commercial Management & QS',
      credentials: 'BSc (Hons) Quantity Surveying, MRICS, AACEI',
      bio: 'Chartered quantity surveyor with extensive track record in high-rise towers, marine structures, and independent final account reconciliation.',
      image: '',
      enabled: true
    },
    {
      id: 'team-3',
      name: 'Arch. Noha El-Sayed',
      role: 'Chief Architect & Design Lead',
      credentials: 'MArch, RIBA, Certified Sustainable Design Professional',
      bio: 'Lead architect specializing in pre-design spatial programming, statutory municipality approvals, and climate-responsive commercial designs.',
      image: '',
      enabled: true
    },
    {
      id: 'team-4',
      name: 'Dr. Farooq Hassan',
      role: 'Principal Structural & Geotechnical Engineer',
      credentials: 'PhD Structural Mechanics, CEng, FICE',
      bio: 'Forensic structural engineering specialist advising on deep marine diaphragm walls, high-rise wind engineering, and seismic risk mitigation.',
      image: '',
      enabled: true
    }
  ],
  services: [
    {
      id: 'design',
      slug: 'design-consultancy',
      title: 'Design Consultancy — Architectural & MEP Works',
      shortDesc: 'Comprehensive architectural, structural, and electro-mechanical engineering from initial brief to building permit and construction closeout.',
      iconName: 'Building2',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Pre-Design & Feasibility',
          description: 'Site context analysis, zoning regulations, and statutory preliminary authority review.',
          points: ['Topographic & boundary analysis', 'Authority zoning by-laws verification', 'Client design brief consolidation']
        },
        {
          title: 'Stage 2: Schematic Design',
          description: 'Translating the brief into functional spatial layouts and primary structural grids.',
          points: ['Architectural floor layouts', 'Preliminary structural sizing', 'MEP load estimations']
        },
        {
          title: 'Stage 3: Detailed Engineering Design',
          description: 'Full calculation reports, coordinated MEP schematics, and municipality submission sets.',
          points: ['Structural calculation notes', 'HVAC, electrical, plumbing calculations', 'Statutory permit dossiers']
        }
      ]
    },
    {
      id: 'project',
      slug: 'project-management',
      title: 'Project Management — On-Site Governance & Oversight',
      shortDesc: 'Independent client representation ensuring contractors adhere strictly to program, quality specifications, and safety guidelines.',
      iconName: 'Compass',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Mobilization & Project Baseline',
          description: 'Reviewing contractor work method statements, baseline Primavera schedule, and inspection test plans (ITP).',
          points: ['Logistics plan approval', 'Baseline schedule validation', 'QA/QC procedures establishment']
        },
        {
          title: 'Stage 2: Execution Supervision',
          description: 'Daily resident engineering inspection, witnessing laboratory concrete tests, and weekly site progress coordination.',
          points: ['Inspection of works requests (WIR)', 'Progress measurement & milestone audits', 'Site safety inspections']
        },
        {
          title: 'Stage 3: Testing, Commissioning & Handover',
          description: 'Supervising integrated MEP testing, snags resolution, municipality completion certificates, and final handover.',
          points: ['Snag list compilation & verification', 'Authority final inspections', 'As-built drawing validation']
        }
      ]
    },
    {
      id: 'commercial',
      slug: 'commercial-management',
      title: 'Commercial Management — Quantity Surveying & FIDIC',
      shortDesc: 'RICS-standard cost forecasting, detailed bills of quantities, contractor claim prevention, and final account reconciliation.',
      iconName: 'Calculator',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Feasibility & Budget Benchmark',
          description: 'Square-meter rate benchmarks, elemental cost plans, and value engineering recommendations.',
          points: ['Budget modeling', 'Material alternative cost studies', 'Procurement strategy advisory']
        },
        {
          title: 'Stage 2: Tender Documentation & Procurement',
          description: 'Production of accurate POMI/CESMM bills of quantities, contract conditions preparation, and contractor bid analysis.',
          points: ['Detailed quantity takeoff', 'Tender evaluation reports', 'Letter of acceptance preparation']
        },
        {
          title: 'Stage 3: Post-Contract Cost Administration',
          description: 'Monthly contractor payment valuations, variation pricing, cash-flow monitoring, and final account closeout.',
          points: ['Monthly interim valuations', 'Contractor variation assessments', 'Final account negotiation & closeout']
        }
      ]
    },
    {
      id: 'structural-mep',
      slug: 'structural-mep',
      title: 'Structural & MEP',
      shortDesc: 'Detailed structural drawings, power distribution, life-safety, HVAC, and statutory approval.',
      iconName: 'Zap',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Structural Engineering & Seismic Analysis',
          description: 'Comprehensive structural modeling, foundation engineering, and reinforcement detailing built to international and UAE municipal codes.',
          points: ['3D finite-element structural analysis for wind, gravity, and seismic loading', 'Geotechnical coordination, piling layouts, and deep substructure design', 'Reinforced concrete and structural steel fabrication drawings & BBS review']
        },
        {
          title: 'Stage 2: Mechanical, HVAC & Plumbing Systems',
          description: 'Energy-efficient building services engineered for GCC climatic loads and lifecycle maintainability.',
          points: ['Thermal cooling load calculations, chilled water plants, and district cooling integration', 'Domestic water supply, drainage, stormwater, and pumping station engineering', 'BIM-coordinated MEP routing eliminating structural and ceiling clashes']
        },
        {
          title: 'Stage 3: Electrical Power, ELV & Statutory Approvals',
          description: 'Reliable power distribution, life-safety instrumentation, and full utility authority endorsements.',
          points: ['HV/LV load schedules, transformer & substation sizing, and backup power design', 'End-to-end NOC submissions with DEWA, SEWA, ADDC, Etisalat, and Civil Defence']
        }
      ]
    },
    {
      id: 'tpi-services',
      slug: 'tpi-services',
      title: 'Sustainability & TPI Services',
      shortDesc: 'Your reliable partner for Third Party Inspection services for Mechanical, Civil & MEP.',
      iconName: 'ShieldCheck',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Mechanical Third Party Inspection (TPI)',
          description: 'Independent vendor surveillance, factory acceptance testing, and statutory code compliance for critical mechanical assets.',
          points: ['Factory Acceptance Testing (FAT) witnessing for pumps, chillers, vessels, and valves', 'Welding procedure qualification (WPS/PQR), NDT review, and hydrostatic test witnessing', 'Pre-shipment inspection, material traceability audits, and Inspection Release Notes (IRN)']
        },
        {
          title: 'Stage 2: Civil & Structural Third Party Inspection',
          description: 'Impartial on-site and laboratory verification ensuring structural integrity, workmanship quality, and material compliance.',
          points: ['Independent audits of piling, foundations, rebar placement, and concrete batching plants', 'Witnessing of cube crushing, steel tensile testing, soil compaction, and waterproofing tests', 'Non-Conformance Report (NCR) tracking, root-cause validation, and closeout sign-off']
        },
        {
          title: 'Stage 3: MEP Inspection, Testing & Commissioning Audits',
          description: 'End-to-end independent verification of electrical, HVAC, plumbing, and fire-safety installations prior to handover.',
          points: ['Witnessing of HV/LV switchgear, transformer, busbar, and standby generator testing', 'HVAC Testing, Adjusting & Balancing (TAB), duct leakage, and chilled-water flushing checks', 'Comprehensive Third Party Inspection certificates and sustainability/energy audit dossiers']
        }
      ]
    },
    {
      id: 'mechanical-trading',
      slug: 'mechanical-equipments-spares',
      title: 'Trading of Mechanical Equipments & Spares',
      shortDesc: 'Trusted sourcing and supply of certified industrial mechanical equipment, rotating machinery, valves, HVAC assemblies, and genuine OEM spare parts across the GCC.',
      iconName: 'Wrench',
      enabled: true,
      stages: [
        {
          title: 'Stage 1: Technical Sourcing & OEM Specification Alignment',
          description: 'Engineering-led procurement matching plant datasheets with certified global manufacturers and approved vendor lists.',
          points: ['Technical datasheet validation and material-grade verification by mechanical engineers', 'Direct sourcing from approved European, US, Japanese, and regional OEM manufacturers', 'Transparent technical-commercial proposals with guaranteed lead-time schedules']
        },
        {
          title: 'Stage 2: Industrial Mechanical Equipments & Critical Spares Supply',
          description: 'Comprehensive supply portfolio supporting oil & gas, utilities, district cooling, marine, and commercial infrastructure.',
          points: ['Centrifugal & positive-displacement pumps, industrial compressors, and blowers', 'Process valves (gate, globe, ball, butterfly, PRV), pneumatic & electric actuators', 'Genuine OEM spare parts: mechanical seals, bearings, impellers, gaskets, belts, and filters']
        },
        {
          title: 'Stage 3: Quality Documentation, Logistics & After-Sales Support',
          description: 'End-to-end delivery control with full material traceability, inspection certification, and reliable spare-parts continuity.',
          points: ['Complete documentation dossiers: Mill Test Certificates (EN 10204 3.1), COO, and test reports', 'Pre-shipment quality checks, export-grade packaging, and UAE/GCC customs clearance', 'Manufacturer warranty coordination and recurring preventive-maintenance spares stocking']
        }
      ]
    }
  ],
  clients: [
    { id: 'c-1', name: "HH The Ruler's Office, Sharjah", sector: 'Government & Authorities', logoPlaceholder: 'SHJ-GOV', logoUrl: '/images/clients/sharjah-gov.svg', projectsCount: 6, country: 'UAE', enabled: true },
    { id: 'c-2', name: 'Dubai Electricity Water Authority (DEWA)', sector: 'Government & Authorities', logoPlaceholder: 'DEWA', logoUrl: '/images/clients/dewa.png', projectsCount: 4, country: 'UAE', enabled: true },
    { id: 'c-3', name: 'Department of Transport, Abu Dhabi', sector: 'Government & Authorities', logoPlaceholder: 'DoT', logoUrl: '/images/clients/dmt.svg', projectsCount: 3, country: 'UAE', enabled: true },
    { id: 'c-4', name: 'Ministry of Labour, UAE', sector: 'Government & Authorities', logoPlaceholder: 'MoL', logoUrl: '/images/clients/mohre.svg', projectsCount: 2, country: 'UAE', enabled: true },
    { id: 'c-5', name: 'Ministry of Foreign Affairs (MOFA)', sector: 'Government & Authorities', logoPlaceholder: 'MOFA', logoUrl: '/images/clients/mofa.png', projectsCount: 2, country: 'UAE', enabled: true },
    { id: 'c-6', name: 'Hamriya Free Zone Authority (HFZA)', sector: 'Government & Authorities', logoPlaceholder: 'HFZA', logoUrl: '/images/clients/hfza.svg', projectsCount: 3, country: 'UAE', enabled: true },
    { id: 'c-7', name: 'Kuwait University', sector: 'Education', logoPlaceholder: 'KUWAIT-U', logoUrl: '/images/clients/kuwait-university.png', projectsCount: 2, country: 'Kuwait', enabled: true },
    { id: 'c-9', name: 'Katara Hospitality', sector: 'Hospitality', logoPlaceholder: 'KATARA', logoUrl: '/images/clients/katara-hospitality.png', projectsCount: 3, country: 'Qatar', enabled: true },
    { id: 'c-11', name: 'GASCO (Abu Dhabi Gas Industries)', sector: 'Industrial & Energy', logoPlaceholder: 'GASCO', logoUrl: '/images/clients/gasco-adnoc.svg', projectsCount: 4, country: 'UAE', enabled: true },
    { id: 'c-15', name: 'Sheffield Real Estate', sector: 'Real Estate & Development', logoPlaceholder: 'SHEFFIELD', logoUrl: '/images/clients/sheffield-real-estate.svg', projectsCount: 1, country: 'UAE', enabled: true },
    { id: 'c-16', name: 'Dubai Sports City', sector: 'Real Estate & Development', logoPlaceholder: 'DSC', logoUrl: '/images/clients/dubai-sports-city.svg', projectsCount: 2, country: 'UAE', enabled: true },
    { id: 'c-17', name: 'Miven Depa Contracting LLC', sector: 'Real Estate & Development', logoPlaceholder: 'DEPA', logoUrl: '/images/clients/depa-group.png', projectsCount: 5, country: 'UAE', enabled: true }
  ],
  careers: [
    {
      id: 'job-1',
      title: 'Senior Quantity Surveyor (MRICS)',
      department: 'Commercial & Cost Advisory',
      location: 'Sharjah HQ (SAIF Zone)',
      type: 'Full-time',
      experience: '8+ Years',
      status: 'open',
      enabled: true,
      description: 'Chartered surveyor to oversee FIDIC pre-contract BOQ preparation, variation pricing, and monthly contractor valuation certificates.'
    },
    {
      id: 'job-2',
      title: 'Principal Structural Engineer (PE / CEng)',
      department: 'Civil & Structural Engineering',
      location: 'Sharjah HQ / Dubai Site Desk',
      type: 'Full-time',
      experience: '10+ Years',
      status: 'open',
      enabled: true,
      description: 'Senior structural engineer experienced in high-rise concrete structures, post-tensioned slabs, and deep foundation systems in the GCC.'
    },
    {
      id: 'job-3',
      title: 'Senior MEP Design Consultant',
      department: 'Electro-Mechanical Engineering',
      location: 'Sharjah HQ',
      type: 'Full-time',
      experience: '7+ Years',
      status: 'open',
      enabled: true,
      description: 'Lead engineer for HVAC, life-safety, power distribution, and utility authority approvals (SEWA, DEWA, ADDC).'
    }
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'contracts',
      categoryLabel: 'Contracts & FIDIC',
      question: 'Which standard forms of building contracts does TC Consultancy administer?',
      answer: 'TC Consultancy specializes in the administration of the complete FIDIC Suite of Contracts as well as local government standard conditions across the UAE, Saudi Arabia, and Qatar. Our chartered MRICS surveyors routinely act as The Engineer or Employer Representative.',
      enabled: true,
      points: [
        'FIDIC Red Book (Conditions of Contract for Construction)',
        'FIDIC Yellow Book (Plant & Design-Build Contracts)',
        'FIDIC White Book (Client / Consultant Model Services Agreement)',
        'UAE Ministry of Infrastructure & Sharjah Public Works bespoke contracts'
      ]
    },
    {
      id: 'faq-2',
      category: 'cost',
      categoryLabel: 'Cost & Estimating',
      question: 'How are professional fee proposals structured for engineering & QS services?',
      answer: 'Fee arrangements are transparent and determined through our standardized engineering rate matrix. Proposals depend on built-up area (sq. ft.), complexity, and engagement duration.',
      enabled: true,
      points: [
        'Percentage of Estimated Construction Cost (standard for multi-year capital developments)',
        'Lump-Sum Fixed Deliverables (ideal for Concept BoQ, Tender Documentation, and Feasibility)',
        'Monthly Retainer / Interim Valuations (suited for on-site Resident Supervision and QA/QC inspection)',
        'Clients can calculate preliminary fee projections instantly using our online RFQ calculator'
      ]
    },
    {
      id: 'faq-3',
      category: 'compliance',
      categoryLabel: 'Authority Approvals',
      question: 'Is TC Consultancy accredited with UAE government authorities and Civil Defence?',
      answer: 'Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.',
      enabled: true
    },
    {
      id: 'faq-4',
      category: 'supervision',
      categoryLabel: 'Site Supervision',
      question: 'What site governance and QA/QC protocols are implemented during construction?',
      answer: 'Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).',
      enabled: true
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: '101 Marina, Dubai',
      service: 'Cost Advice',
      client: 'Sheffield Real Estate',
      consultant: 'National Engineering Bureau',
      value: 'AED 459,000,000',
      location: 'Dubai, UAE',
      category: 'Real Estate & Development',
      status: 'completed',
      image: '/images/projects/101-marina-dubai.jpg',
      isFeatured: true,
      featured: true,
      enabled: true,
      coordinates: { x: 74, y: 38, label: 'Dubai Marina' },
      year: '2021',
      description: 'Towering supertall skyscraper requiring comprehensive bill of quantities, structural cost modeling, and contractor valuation verification.'
    },
    {
      id: 'proj-2',
      name: 'Sharjah Maritime Museum',
      service: 'Cost Consultancy',
      client: "HH The Ruler's Office, Sharjah",
      consultant: 'AECOM (Cansult Maunsell Limited)',
      value: 'AED 69,000,000',
      location: 'Al Khan, Sharjah',
      category: 'Government',
      status: 'completed',
      image: '/images/projects/sharjah-maritime-museum.jpg',
      isFeatured: true,
      featured: true,
      enabled: true,
      coordinates: { x: 79, y: 34, label: 'Sharjah Waterfront' },
      year: '2019',
      description: 'Prestige maritime cultural landmark constructed with climate-controlled exhibition halls, heavy marine waterproofing, and detailed heritage finishing works.'
    }
  ],
  blog_posts: [],
  quotations: [],
  contact_submissions: [],
  media: [],
  chat_tags: [],
  chat_sessions: [],
  seo: { global: {}, pages: {} },
  audit_logs: [
    {
      id: 1,
      action: 'DATABASE_INITIALIZED',
      details: 'TC Consultancy central store initialized',
      username: 'system',
      created_at: new Date().toISOString()
    }
  ]
};

function readStore() {
  try {
    const parentDir = path.dirname(STORE_PATH);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(INITIAL_STORE, null, 2), 'utf-8');
      return JSON.parse(JSON.stringify(INITIAL_STORE));
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.social_links)) parsed.social_links = DEFAULT_SOCIAL_LINKS;
    if (!Array.isArray(parsed.media)) parsed.media = [];
    if (!Array.isArray(parsed.audit_logs)) parsed.audit_logs = [];
    if (!Array.isArray(parsed.contact_submissions)) parsed.contact_submissions = [];
    if (!Array.isArray(parsed.quotations)) parsed.quotations = [];
    return parsed;
  } catch (err) {
    console.error('Error reading store:', err);
    return JSON.parse(JSON.stringify(INITIAL_STORE));
  }
}

function writeStore(data) {
  try {
    const parentDir = path.dirname(STORE_PATH);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing store:', err);
    return false;
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  });
  return cookies;
}

function extractSessionToken(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers?.cookie || '');
  return cookies[SESSION_COOKIE_NAME] || null;
}

function getAuthenticatedUser(req) {
  const token = extractSessionToken(req);
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  // Expire sessions after 24 hours
  if (Date.now() - session.createdAt > 24 * 60 * 60 * 1000) {
    activeSessions.delete(token);
    return null;
  }
  return session.user;
}

function issueSession(res, user) {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, { user, createdAt: Date.now() });
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`
  );
  return token;
}

function clearSession(req, res) {
  const token = extractSessionToken(req);
  if (token) activeSessions.delete(token);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

function hasEnvAdmin() {
  return Boolean(
    process.env.ADMIN_USERNAME &&
    process.env.ADMIN_USERNAME.trim() &&
    process.env.ADMIN_PASSWORD &&
    process.env.ADMIN_PASSWORD.length >= 8
  );
}

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getAdminAccounts(store) {
  const list = [];
  if (Array.isArray(store.admin_credentials)) {
    list.push(...store.admin_credentials);
  } else if (store.admin_credentials && store.admin_credentials.username) {
    list.push(store.admin_credentials);
  }
  return list;
}

function needsAdminSetup(store) {
  if (hasEnvAdmin()) return false;
  return getAdminAccounts(store).length === 0;
}

function appendAuditLog(store, action, details, username) {
  if (!Array.isArray(store.audit_logs)) store.audit_logs = [];
  store.audit_logs.unshift({
    id: Date.now(),
    action,
    details,
    username: username || 'system',
    created_at: new Date().toISOString()
  });
  if (store.audit_logs.length > 200) {
    store.audit_logs = store.audit_logs.slice(0, 200);
  }
}

function sanitizePublicSettings(settings, isAuthed) {
  const sensitive = new Set(['admin_slug', 'smtp_pass', 'smtp_user', 'smtp_host', 'smtp_port', 'smtp_encryption']);
  const out = {};
  Object.entries(settings || {}).forEach(([k, v]) => {
    if (isAuthed || !sensitive.has(k)) {
      out[k] = v;
    }
  });
  return out;
}

export function devCmsMiddleware(req, res, next) {
  const url = req.url || '';
  if (!url.startsWith('/api/')) {
    return next();
  }

  const [pathname, queryString] = url.split('?');
  const params = new URLSearchParams(queryString || '');
  const method = req.method || 'GET';

  const sendJson = (statusCode, data) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.end(JSON.stringify(data));
  };

  const getBody = () => {
    return new Promise((resolve) => {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch {
          resolve({});
        }
      });
    });
  };

  const currentUser = getAuthenticatedUser(req);
  const requireAdmin = () => {
    if (!currentUser) {
      sendJson(401, { success: false, error: 'Unauthorized: Administrator sign-in required.' });
      return false;
    }
    return true;
  };

  const store = readStore();

  // --------------------------------------------------------------------------
  // 1. /api/auth.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/auth.php') {
    const action = params.get('action') || 'check';

    if (action === 'verify_slug') {
      return getBody().then((body) => {
        const slug = (body.slug || params.get('slug') || '').toLowerCase().trim().replace(/^\/+|\/+$/g, '');
        const currentSlug = (store.settings?.admin_slug || 'tcdashboard').toLowerCase().trim().replace(/^\/+|\/+$/g, '');
        const isValid = Boolean(slug) && safeEqualString(slug, currentSlug);
        return sendJson(isValid ? 200 : 404, {
          success: isValid,
          valid: isValid,
          message: isValid ? 'Verified' : 'Not Found'
        });
      });
    }

    if (action === 'get_slug' || action === 'get_admin_slug') {
      if (!requireAdmin()) return;
      const slug = store.settings?.admin_slug || 'tcdashboard';
      return sendJson(200, { success: true, slug, admin_slug: slug });
    }

    if (action === 'check' || action === 'check_session') {
      if (currentUser) {
        return sendJson(200, {
          success: true,
          authenticated: true,
          needsSetup: false,
          user: currentUser
        });
      }
      return sendJson(200, {
        success: true,
        authenticated: false,
        needsSetup: needsAdminSetup(store)
      });
    }

    if (action === 'setup') {
      if (method !== 'POST') {
        return sendJson(405, { success: false, error: 'Method not allowed' });
      }
      if (!needsAdminSetup(store)) {
        return sendJson(403, { success: false, error: 'An administrator account already exists. Please sign in.' });
      }
      return getBody().then((body) => {
        const username = String(body.username || '').trim();
        const email = String(body.email || '').trim();
        const name = String(body.name || 'Managing Director').trim();
        const password = String(body.password || '');

        if (!/^[a-zA-Z0-9_.-]{3,64}$/.test(username)) {
          return sendJson(400, { success: false, error: 'Username must be 3-64 characters (letters, numbers, _, ., -).' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(400, { success: false, error: 'Please enter a valid administrator email address.' });
        }
        if (password.length < 8) {
          return sendJson(400, { success: false, error: 'Password must be at least 8 characters long.' });
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const adminAccount = {
          id: 1,
          username,
          email,
          name: name || 'TC Administrator',
          role: 'super_admin',
          password_hash: passwordHash,
          created_at: new Date().toISOString(),
          last_login_at: new Date().toISOString(),
        };
        store.admin_credentials = [adminAccount];
        appendAuditLog(store, 'ADMIN_INITIAL_SETUP', `Initial Super Admin created: ${username}`, username);
        writeStore(store);

        const publicUser = {
          id: adminAccount.id,
          username: adminAccount.username,
          name: adminAccount.name,
          email: adminAccount.email,
          role: adminAccount.role,
        };
        const token = issueSession(res, publicUser);
        return sendJson(200, {
          success: true,
          authenticated: true,
          needsSetup: false,
          token,
          user: publicUser,
          message: 'Administrator account created and signed in.'
        });
      });
    }

    if (action === 'login') {
      if (method !== 'POST') {
        return sendJson(405, { success: false, error: 'Method not allowed' });
      }
      return getBody().then((body) => {
        const username = String(body.username || '').trim();
        const password = String(body.password || '');
        if (!username || !password) {
          return sendJson(400, { success: false, error: 'Username and password are required.' });
        }

        // 1. Check environment variable credentials if configured
        if (hasEnvAdmin()) {
          const envUser = process.env.ADMIN_USERNAME.trim();
          const envPass = process.env.ADMIN_PASSWORD;
          if (safeEqualString(username.toLowerCase(), envUser.toLowerCase()) && safeEqualString(password, envPass)) {
            const publicUser = {
              id: 1,
              username: envUser,
              name: 'TC Administrator',
              email: store.settings?.contact_email || 'info@tcconsultancy.in',
              role: 'super_admin',
            };
            const token = issueSession(res, publicUser);
            appendAuditLog(store, 'ADMIN_LOGIN_SUCCESS', `User ${envUser} logged in`, envUser);
            writeStore(store);
            return sendJson(200, {
              success: true,
              authenticated: true,
              token,
              user: publicUser,
              message: 'Authentication successful'
            });
          }
        }

        // 2. Check bcrypt-hashed credentials in store
        const accounts = getAdminAccounts(store);
        const match = accounts.find(
          (a) =>
            String(a.username || '').toLowerCase() === username.toLowerCase() ||
            String(a.email || '').toLowerCase() === username.toLowerCase()
        );
        if (!match || !match.password_hash || !bcrypt.compareSync(password, match.password_hash)) {
          appendAuditLog(store, 'FAILED_LOGIN_ATTEMPT', `Failed login for ${username}`, 'anonymous');
          writeStore(store);
          return sendJson(401, { success: false, error: 'Invalid credentials provided.' });
        }

        match.last_login_at = new Date().toISOString();
        appendAuditLog(store, 'ADMIN_LOGIN_SUCCESS', `User ${match.username} logged in`, match.username);
        writeStore(store);

        const publicUser = {
          id: match.id || 1,
          username: match.username,
          name: match.name || 'TC Administrator',
          email: match.email || 'info@tcconsultancy.in',
          role: match.role || 'super_admin',
        };
        const token = issueSession(res, publicUser);
        return sendJson(200, {
          success: true,
          authenticated: true,
          token,
          user: publicUser,
          message: 'Authentication successful'
        });
      });
    }

    if (action === 'change_password') {
      if (!requireAdmin()) return;
      return getBody().then((body) => {
        const currentPass = String(body.current_password || '');
        const newPass = String(body.new_password || '');
        if (newPass.length < 8) {
          return sendJson(400, { success: false, error: 'New password must be at least 8 characters long.' });
        }
        const accounts = getAdminAccounts(store);
        const match = accounts.find((a) => a.username === currentUser.username);
        if (!match || !bcrypt.compareSync(currentPass, match.password_hash)) {
          return sendJson(400, { success: false, error: 'Current password is incorrect.' });
        }
        match.password_hash = bcrypt.hashSync(newPass, 10);
        appendAuditLog(store, 'ADMIN_PASSWORD_CHANGED', `User ${match.username} updated password`, match.username);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Password changed successfully.' });
      });
    }

    if (action === 'update_slug' || action === 'update_admin_slug') {
      if (!requireAdmin()) return;
      return getBody().then((body) => {
        const newSlug = String(body.slug || body.new_slug || '').trim().replace(/^\/+|\/+$/g, '');
        if (!newSlug || !/^[a-zA-Z0-9_-]{6,64}$/.test(newSlug)) {
          return sendJson(400, { success: false, error: 'Slug must be 6-64 characters (letters, numbers, -, _).' });
        }
        const oldSlug = store.settings?.admin_slug || 'tcdashboard';
        store.settings.admin_slug = newSlug;
        appendAuditLog(store, 'ADMIN_SLUG_CHANGED', `Updated portal URL from '${oldSlug}' to '${newSlug}'`, currentUser.username);
        writeStore(store);
        return sendJson(200, { success: true, slug: newSlug, admin_slug: newSlug, message: 'Admin access URL updated.' });
      });
    }

    if (action === 'logout') {
      clearSession(req, res);
      return sendJson(200, { success: true, authenticated: false, message: 'Session terminated' });
    }

    return sendJson(400, { success: false, error: 'Unknown auth action' });
  }

  // --------------------------------------------------------------------------
  // 2. /api/content.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/content.php') {
    const type = params.get('type') || 'projects';

    // Single-request fast bootstrap matching public/api/content.php
    if (type === 'bootstrap' && method === 'GET') {
      const isAuthed = Boolean(currentUser);
      const blogs = isAuthed
        ? (store.blog_posts || [])
        : (store.blog_posts || []).filter((b) => b.status === 'published');

      return sendJson(200, {
        success: true,
        data: {
          settings: sanitizePublicSettings(store.settings, isAuthed),
          branding: store.branding || INITIAL_STORE.branding,
          page_sections_home: store.page_sections_home || INITIAL_STORE.page_sections_home,
          about_content: store.about_content || INITIAL_STORE.about_content,
          about_team: store.about_team || INITIAL_STORE.about_team,
          services: store.services || INITIAL_STORE.services,
          clients: store.clients || INITIAL_STORE.clients,
          careers: store.careers || INITIAL_STORE.careers,
          faqs: store.faqs || INITIAL_STORE.faqs,
          social_links: store.social_links || DEFAULT_SOCIAL_LINKS,
          navigation_config: store.navigation_config || null,
          footer_config: store.footer_config || null,
          projects: store.projects || [],
          blogs,
        }
      });
    }

    // Social Media Links
    if (type === 'social_links') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.social_links || DEFAULT_SOCIAL_LINKS });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const links = Array.isArray(body.links) ? body.links : (Array.isArray(body) ? body : []);
          store.social_links = links;
          appendAuditLog(store, 'SOCIAL_LINKS_UPDATED', `Updated ${links.length} social media links`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Social media links saved' });
        });
      }
    }

    // Page Sections
    if (type === 'page_sections') {
      const page = params.get('page') || 'home';
      if (method === 'GET') {
        if (page === 'all') {
          const pagesMap = {
            home: store.page_sections_home || [],
            about: store.page_sections_about || [],
            services: store.page_sections_services || [],
            projects: store.page_sections_projects || [],
            clients: store.page_sections_clients || [],
            careers: store.page_sections_careers || [],
            blog: store.page_sections_blog || [],
            contact: store.page_sections_contact || []
          };
          Object.keys(store).forEach((k) => {
            if (k.startsWith('page_sections_') && k !== 'page_sections_all') {
              pagesMap[k.replace('page_sections_', '')] = store[k];
            }
          });
          return sendJson(200, { success: true, page: 'all', data: pagesMap });
        }
        const sections = store[`page_sections_${page}`] || (page === 'home' ? store.page_sections_home : []);
        return sendJson(200, { success: true, page, data: sections });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const targetPage = body.page || page;
          const payload = body.sections !== undefined ? body.sections : body;
          store[`page_sections_${targetPage}`] = payload;
          if (targetPage === 'home') store.page_sections_home = payload;
          appendAuditLog(store, 'PAGE_SECTIONS_SAVED', `Updated sections for page: ${targetPage}`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, page: targetPage, message: `Sections for ${targetPage} saved successfully` });
        });
      }
    }

    // About Us Content
    if (type === 'about_content') {
      if (method === 'GET') {
        return sendJson(200, {
          success: true,
          data: {
            page_about_content: store.about_content,
            page_about_team: store.about_team
          }
        });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          if (body.content) store.about_content = body.content;
          if (body.team) store.about_team = body.team;
          appendAuditLog(store, 'ABOUT_UPDATED', 'Updated About Us leadership and pillars', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'About content saved' });
        });
      }
    }

    // Services Content
    if (type === 'services_content') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.services });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const items = body.services || body;
          if (Array.isArray(items)) store.services = items;
          appendAuditLog(store, 'SERVICES_UPDATED', `Updated ${store.services.length} engineering disciplines`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Services saved' });
        });
      }
    }

    // Clients
    if (type === 'clients') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.clients });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const items = body.clients || body;
          if (Array.isArray(items)) store.clients = items;
          appendAuditLog(store, 'CLIENTS_UPDATED', `Updated ${store.clients.length} institutional clients`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Clients saved' });
        });
      }
    }

    // Careers
    if (type === 'careers') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.careers });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const items = body.jobs || body;
          if (Array.isArray(items)) store.careers = items;
          appendAuditLog(store, 'CAREERS_UPDATED', 'Updated careers vacancies', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Careers saved' });
        });
      }
    }

    // FAQs
    if (type === 'faqs') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.faqs });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const items = body.faqs || body;
          if (Array.isArray(items)) store.faqs = items;
          appendAuditLog(store, 'FAQS_UPDATED', 'Updated FAQ items', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'FAQs saved' });
        });
      }
    }

    // Projects CRUD
    if (type === 'projects') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.projects });
      }
      if (method === 'POST') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const id = body.id || 'proj-' + Date.now();
          const existingIdx = store.projects.findIndex((p) => p.id === id);
          const item = { ...body, id, enabled: body.enabled !== false };
          if (existingIdx >= 0) {
            store.projects[existingIdx] = item;
          } else {
            store.projects.unshift(item);
          }
          appendAuditLog(store, 'PROJECT_SAVED', `Project ${id}: ${item.name || ''}`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, id, message: 'Project saved' });
        });
      }
      if (method === 'DELETE') {
        if (!requireAdmin()) return;
        const id = params.get('id') || '';
        store.projects = store.projects.filter((p) => p.id !== id);
        appendAuditLog(store, 'PROJECT_DELETED', `Project ${id} deleted`, currentUser.username);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Project deleted' });
      }
    }

    // Blogs CRUD (supports public guest submissions as 'pending')
    if (type === 'blogs' || type === 'blog') {
      if (method === 'GET') {
        const list = currentUser
          ? (store.blog_posts || [])
          : (store.blog_posts || []).filter((b) => b.status === 'published');
        return sendJson(200, { success: true, data: list });
      }
      if (method === 'POST') {
        return getBody().then((body) => {
          const isGuest = Boolean(body.guestSubmission) || !currentUser;
          if (isGuest) {
            const id = 'guest-post-' + Date.now();
            const item = {
              id,
              title: String(body.title || '').trim(),
              slug: String(body.title || 'article').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4),
              excerpt: String(body.excerpt || ''),
              body: String(body.body || ''),
              coverImage: body.coverImage || '/images/hero-dubai-skyline.jpg',
              category: String(body.category || 'COMMERCIAL MANAGEMENT'),
              tags: Array.isArray(body.tags) ? body.tags : ['Guest Article'],
              authorName: String(body.authorName || 'Contributor'),
              authorRole: String(body.authorRole || 'Industry Contributor'),
              authorAvatar: '',
              contributorEmail: String(body.contributorEmail || ''),
              status: 'pending',
              readTime: 4,
              publishedAt: new Date().toISOString().slice(0, 10),
            };
            store.blog_posts.unshift(item);
            appendAuditLog(store, 'GUEST_BLOG_SUBMITTED', `Guest article submitted: ${item.title}`, 'visitor');
            writeStore(store);
            return sendJson(200, { success: true, id, message: 'Article received and queued for editorial review.' });
          }

          const id = body.id || 'post-' + Date.now();
          const existingIdx = store.blog_posts.findIndex((b) => b.id === id);
          const item = { ...body, id };
          if (existingIdx >= 0) {
            store.blog_posts[existingIdx] = item;
          } else {
            store.blog_posts.unshift(item);
          }
          appendAuditLog(store, 'BLOG_POST_SAVED', `Article ${id} saved`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, id, message: 'Blog post saved' });
        });
      }
      if (method === 'DELETE') {
        if (!requireAdmin()) return;
        const id = params.get('id') || '';
        store.blog_posts = store.blog_posts.filter((b) => b.id !== id);
        appendAuditLog(store, 'BLOG_POST_DELETED', `Article ${id} deleted`, currentUser.username);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Blog post deleted' });
      }
    }

    // Settings
    if (type === 'settings') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: sanitizePublicSettings(store.settings, Boolean(currentUser)) });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          const safeUpdates = { ...body };
          delete safeUpdates.admin_slug;
          store.settings = { ...store.settings, ...safeUpdates };
          appendAuditLog(store, 'SETTINGS_UPDATED', 'Updated website settings', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Settings saved' });
        });
      }
    }

    // Branding
    if (type === 'branding') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.branding });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          store.branding = { ...store.branding, ...body };
          if (body.siteName !== undefined) store.settings.site_name = body.siteName;
          if (body.siteTagline !== undefined) store.settings.site_tagline = body.siteTagline;
          if (body.siteLogoUrl !== undefined) store.settings.site_logo_url = body.siteLogoUrl;
          if (body.siteLogoDarkUrl !== undefined) store.settings.site_logo_dark_url = body.siteLogoDarkUrl;
          if (body.siteLogoMobileUrl !== undefined) store.settings.site_logo_mobile_url = body.siteLogoMobileUrl;
          if (body.siteFaviconUrl !== undefined) store.settings.site_favicon_url = body.siteFaviconUrl;
          appendAuditLog(store, 'BRANDING_UPDATED', 'Updated site branding assets', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Branding saved' });
        });
      }
    }

    // Navigation & Footer
    if (type === 'navigation') {
      if (method === 'GET') {
        return sendJson(200, {
          success: true,
          data: {
            navigation_config: store.navigation_config,
            footer_config: store.footer_config
          }
        });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          if (body.navigation) store.navigation_config = body.navigation;
          if (body.footer) store.footer_config = body.footer;
          appendAuditLog(store, 'NAVIGATION_UPDATED', 'Updated navigation & footer config', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Navigation saved' });
        });
      }
    }

    // SEO Settings
    if (type === 'seo') {
      if (method === 'GET') {
        return sendJson(200, {
          success: true,
          data: {
            seo_global_config: store.seo?.global || {},
            page_meta_config: store.seo?.pages || {},
          }
        });
      }
      if (method === 'POST' || method === 'PUT') {
        if (!requireAdmin()) return;
        return getBody().then((body) => {
          store.seo = {
            global: body.global ?? store.seo?.global ?? {},
            pages: body.pages ?? store.seo?.pages ?? {},
          };
          appendAuditLog(store, 'SEO_UPDATED', 'Updated SEO settings', currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'SEO settings saved' });
        });
      }
    }

    // Admin Users (RBAC)
    if (type === 'admin_users') {
      if (!requireAdmin()) return;
      if (method === 'GET') {
        const users = getAdminAccounts(store).map((a) => ({
          id: a.id,
          username: a.username,
          email: a.email,
          name: a.name,
          role: a.role,
          created_at: a.created_at,
          last_login_at: a.last_login_at,
        }));
        return sendJson(200, { success: true, data: users });
      }
      if (method === 'POST') {
        return getBody().then((body) => {
          const username = String(body.username || '').trim();
          const email = String(body.email || '').trim();
          const name = String(body.name || '').trim();
          const role = String(body.role || 'website_admin');
          const password = String(body.password || '');
          if (!username || !email || !name) {
            return sendJson(400, { success: false, error: 'Username, email, and name are required.' });
          }
          const accounts = getAdminAccounts(store);
          if (body.id) {
            const idx = accounts.findIndex((a) => Number(a.id) === Number(body.id));
            if (idx >= 0) {
              accounts[idx] = {
                ...accounts[idx],
                username,
                email,
                name,
                role,
                ...(password.length >= 8 ? { password_hash: bcrypt.hashSync(password, 10) } : {}),
              };
            }
          } else {
            if (password.length < 8) {
              return sendJson(400, { success: false, error: 'Password must be at least 8 characters.' });
            }
            accounts.push({
              id: Date.now(),
              username,
              email,
              name,
              role,
              password_hash: bcrypt.hashSync(password, 10),
              created_at: new Date().toISOString(),
              last_login_at: null,
            });
          }
          store.admin_credentials = accounts;
          appendAuditLog(store, 'USER_SAVED', `Admin user ${username} saved`, currentUser.username);
          writeStore(store);
          return sendJson(200, { success: true, message: 'Administrator account saved' });
        });
      }
      if (method === 'DELETE') {
        const id = Number(params.get('id'));
        if (id === 1) {
          return sendJson(403, { success: false, error: 'Primary Super Admin cannot be deleted.' });
        }
        store.admin_credentials = getAdminAccounts(store).filter((a) => Number(a.id) !== id);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Administrator removed' });
      }
    }

    // Chat Tags
    if (type === 'chat_tags' || type === 'tags') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.chat_tags || [] });
      }
      if (!requireAdmin()) return;
      if (method === 'POST') {
        return getBody().then((body) => {
          const id = body.id || 'tag-' + Date.now();
          if (!Array.isArray(store.chat_tags)) store.chat_tags = [];
          const idx = store.chat_tags.findIndex((t) => t.id === id);
          const item = { ...body, id };
          if (idx >= 0) store.chat_tags[idx] = item;
          else store.chat_tags.push(item);
          writeStore(store);
          return sendJson(200, { success: true, id, message: 'Tag saved' });
        });
      }
      if (method === 'DELETE') {
        const id = params.get('id') || '';
        store.chat_tags = (store.chat_tags || []).filter((t) => t.id !== id);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Tag deleted' });
      }
    }

    // Chat Sessions (Two-Way Live Sync: Website <-> Dashboard)
    if (type === 'chat_sessions') {
      if (!Array.isArray(store.chat_sessions)) store.chat_sessions = [];

      if (method === 'GET') {
        if (!requireAdmin()) return;
        const sorted = [...store.chat_sessions].sort((a, b) => {
          const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
          const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
          return tB - tA;
        });
        return sendJson(200, { success: true, data: sorted });
      }

      if (method === 'POST' || method === 'PUT') {
        return getBody().then((body) => {
          const action = body.action || 'send_message';

          // Admin session metadata update (status, priority, tags, notes, agent, markRead)
          if (action === 'update_session' || method === 'PUT') {
            if (!requireAdmin()) return;
            const sessionId = String(body.sessionId || body.id || '').trim();
            const session = store.chat_sessions.find((s) => s.id === sessionId);
            if (!session) {
              return sendJson(404, { success: false, error: 'Chat session not found' });
            }
            const allowedStatus = ['open', 'active', 'waiting_agent', 'pending', 'resolved', 'closed'];
            const allowedPriority = ['low', 'normal', 'high', 'urgent'];
            if (body.status && allowedStatus.includes(body.status)) {
              session.status = body.status;
            }
            if (body.priority && allowedPriority.includes(body.priority)) {
              session.priority = body.priority;
            }
            if (Array.isArray(body.tags)) {
              session.tags = [...new Set(body.tags.map((t) => String(t).trim()).filter(Boolean))];
            }
            if (body.adminNotes !== undefined || body.staffNotes !== undefined) {
              const notes = String(body.adminNotes ?? body.staffNotes ?? '');
              session.adminNotes = notes;
              session.staffNotes = notes;
            }
            if (body.assignedAgent !== undefined) {
              session.assignedAgent = String(body.assignedAgent || 'Unassigned').trim();
            }
            if (body.markRead) {
              session.unreadAdminCount = 0;
              session.unreadStaffCount = 0;
              if (Array.isArray(session.messages)) {
                session.messages = session.messages.map((m) =>
                  m.sender === 'customer' ? { ...m, read: true } : m
                );
              }
            }
            session.updatedAt = new Date().toISOString();
            writeStore(store);
            return sendJson(200, { success: true, sessionId, message: 'Session updated' });
          }

          const rawSender = String(body.sender || 'customer').toLowerCase().trim();
          const isCustomer = rawSender === 'customer';
          const sender = isCustomer ? 'customer' : (rawSender === 'system' ? 'system' : 'agent');

          // Enforce admin authentication for staff/agent/system replies
          if (!isCustomer && !requireAdmin()) return;

          const text = String(body.message || '').trim().slice(0, 4000);
          if (!text) {
            return sendJson(400, { success: false, error: 'Message is empty' });
          }

          const sessionId = String(body.sessionId || `session-${Date.now()}-${crypto.randomInt(100, 999)}`).trim();
          const nowIso = new Date().toISOString();
          const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          let session = store.chat_sessions.find((s) => s.id === sessionId);
          const isNewSession = !session;

          const senderName = String(
            body.senderName ||
              (isCustomer
                ? (body.customerName || session?.customerName || 'Visitor')
                : (currentUser?.name || 'TC Staff'))
          ).trim();

          const msg = {
            id: `msg-${Date.now()}-${crypto.randomInt(100, 999)}`,
            sessionId,
            sender,
            senderName,
            message: text,
            timestamp: nowLabel,
            read: !isCustomer,
          };

          if (isNewSession) {
            if (!isCustomer) {
              return sendJson(404, { success: false, error: 'Chat session not found' });
            }
            const botMsg = {
              id: `sys-${Date.now() + 1}-${crypto.randomInt(100, 999)}`,
              sessionId,
              sender: 'system',
              senderName: 'TC Engineering Desk',
              message: 'Thank you for contacting TC Consultancy FZC. Your inquiry has been routed to our Sharjah engineering desk — a consultant will reply here shortly.',
              timestamp: nowLabel,
              read: true,
            };
            session = {
              id: sessionId,
              contactIdentifier: String(body.customerEmail || 'guest@tcconsultancy.in').trim(),
              customerName: String(body.customerName || 'Visitor Lead').trim(),
              customerEmail: String(body.customerEmail || 'guest@tcconsultancy.in').trim(),
              customerCompany: String(body.customerCompany || 'Direct Client').trim(),
              customerCountry: String(body.customerCountry || 'UAE').trim(),
              status: 'waiting_agent',
              priority: 'normal',
              tags: ['New Lead'],
              adminNotes: '',
              staffNotes: '',
              assignedAgent: 'Unassigned',
              lastMessageText: text,
              lastMessageTime: nowLabel,
              unreadAdminCount: 1,
              unreadStaffCount: 1,
              unreadCustomerCount: 0,
              createdAt: nowIso,
              updatedAt: nowIso,
              messages: [msg, botMsg],
            };
            store.chat_sessions.unshift(session);
          } else {
            if (isCustomer && !currentUser) {
              const providedToken = String(body.customerToken || '');
              if (!safeEqualString(signChatToken(sessionId), providedToken)) {
                return sendJson(403, { success: false, error: 'Session verification required to continue this thread.' });
              }
            }
            session.messages = [...(session.messages || []), msg];
            session.lastMessageText = text;
            session.lastMessageTime = nowLabel;
            session.updatedAt = nowIso;
            if (isCustomer) {
              if (session.status === 'resolved' || session.status === 'closed') {
                session.status = 'waiting_agent';
              }
              session.unreadAdminCount = (session.unreadAdminCount || 0) + 1;
              session.unreadStaffCount = session.unreadAdminCount;
              session.unreadCustomerCount = 0;
            } else {
              if (session.status === 'waiting_agent') {
                session.status = 'open';
              }
              session.unreadAdminCount = 0;
              session.unreadStaffCount = 0;
              session.unreadCustomerCount = (session.unreadCustomerCount || 0) + 1;
            }
          }

          writeStore(store);
          const resp = {
            success: true,
            sessionId,
            messageId: msg.id,
            timestamp: nowLabel,
          };
          if (isCustomer) {
            resp.customerToken = signChatToken(sessionId);
          }
          return sendJson(200, resp);
        });
      }

      if (method === 'DELETE') {
        if (!requireAdmin()) return;
        const id = params.get('id') || '';
        store.chat_sessions = store.chat_sessions.filter((s) => s.id !== id);
        appendAuditLog(store, 'CHAT_SESSION_DELETED', `Chat thread ${id} deleted`, currentUser.username);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Conversation deleted' });
      }
    }

    // Chat Recovery Request (generates single-use 6-digit verification code)
    if (type === 'chat_recovery_request') {
      if (method !== 'POST') return sendJson(405, { success: false, error: 'Method not allowed' });
      return getBody().then((body) => {
        const identifier = String(body.identifier || '').trim().toLowerCase();
        if (!identifier) {
          return sendJson(400, { success: false, error: 'Please provide your work email or phone number.' });
        }
        const sessions = Array.isArray(store.chat_sessions) ? store.chat_sessions : [];
        const match = sessions.find(
          (s) =>
            String(s.customerEmail || '').toLowerCase() === identifier ||
            String(s.contactIdentifier || '').toLowerCase() === identifier
        );
        if (!match) {
          return sendJson(404, { success: false, error: 'No prior consultation session was found for this contact.' });
        }
        const code = String(crypto.randomInt(100000, 999999));
        chatRecoveryTokens.set(match.id, {
          code,
          expiresAt: Date.now() + 15 * 60 * 1000,
          used: false,
        });
        return sendJson(200, {
          success: true,
          sessionId: match.id,
          message: 'A 6-digit verification code has been issued for your session.',
        });
      });
    }

    // Chat Recovery Verify
    if (type === 'chat_recovery_verify') {
      if (method !== 'POST') return sendJson(405, { success: false, error: 'Method not allowed' });
      return getBody().then((body) => {
        const sessionId = String(body.sessionId || '').trim();
        const code = String(body.code || '').trim();
        if (!sessionId || !code) {
          return sendJson(400, { success: false, error: 'Session ID and verification code are required.' });
        }
        const rec = chatRecoveryTokens.get(sessionId);
        if (!rec || rec.used || Date.now() > rec.expiresAt || !safeEqualString(rec.code, code)) {
          return sendJson(401, { success: false, error: 'Invalid or expired verification code.' });
        }
        rec.used = true;
        return sendJson(200, {
          success: true,
          sessionId,
          token: signChatToken(sessionId),
          message: 'Conversation verified successfully.',
        });
      });
    }

    // Customer Chat Transcript Polling (requires HMAC token or admin auth)
    if (type === 'customer_chat_messages') {
      const sessionId = params.get('sessionId') || '';
      const token = params.get('token') || '';
      if (!sessionId) {
        return sendJson(400, { success: false, error: 'Missing session ID' });
      }
      if (!currentUser && !safeEqualString(signChatToken(sessionId), token)) {
        return sendJson(403, { success: false, error: 'Unauthorized conversation access.' });
      }
      const sessions = Array.isArray(store.chat_sessions) ? store.chat_sessions : [];
      const match = sessions.find((s) => s.id === sessionId);
      if (!match) {
        return sendJson(404, { success: false, error: 'Conversation not found' });
      }
      if (!currentUser && match.unreadCustomerCount > 0) {
        match.unreadCustomerCount = 0;
        writeStore(store);
      }
      return sendJson(200, {
        success: true,
        session: {
          id: match.id,
          customerName: match.customerName,
          customerEmail: match.customerEmail,
          customerCompany: match.customerCompany,
          customerCountry: match.customerCountry,
          status: match.status,
          assignedAgent: match.assignedAgent,
          updatedAt: match.updatedAt,
        },
        messages: match.messages || [],
      });
    }

    // Contact Submissions (Admin only)
    if (type === 'contact_submissions') {
      if (!requireAdmin()) return;
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.contact_submissions });
      }
      if (method === 'POST') {
        return getBody().then((body) => {
          const match = store.contact_submissions.find((s) => s.id === body.id);
          if (match) match.status = body.status || 'read';
          writeStore(store);
          return sendJson(200, { success: true });
        });
      }
      if (method === 'DELETE') {
        const id = Number(params.get('id'));
        store.contact_submissions = store.contact_submissions.filter((s) => s.id !== id);
        writeStore(store);
        return sendJson(200, { success: true });
      }
    }

    // Audit Logs (Admin only)
    if (type === 'audit_logs') {
      if (!requireAdmin()) return;
      return sendJson(200, { success: true, data: store.audit_logs });
    }

    return sendJson(400, { success: false, error: 'Unknown content type' });
  }

  // --------------------------------------------------------------------------
  // 3. /api/enquiries.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/enquiries.php') {
    const action = params.get('action') || 'list';
    if (action === 'list') {
      if (!requireAdmin()) return;
      return sendJson(200, { success: true, data: store.quotations });
    }
    if (action === 'submit') {
      return getBody().then((body) => {
        const id = body.id || 'rfq-' + Date.now();
        const rfq = {
          id,
          rfqNumber: body.rfqNumber || 'TCC-RFQ-' + Math.floor(1000 + Math.random() * 9000),
          customerName: body.customerName || 'Inquirer',
          companyName: body.companyName || '',
          email: body.email || '',
          phone: body.phone || '',
          projectTitle: body.projectTitle || 'Consultancy RFP',
          sector: body.sector || 'Commercial',
          projectLocation: body.projectLocation || 'Sharjah, UAE',
          status: 'Pending',
          notes: body.notes || body.projectBrief || '',
          createdAt: new Date().toISOString()
        };
        store.quotations.unshift(rfq);
        writeStore(store);
        return sendJson(200, { success: true, id, message: 'Requirement submitted' });
      });
    }
    if (action === 'update_quote') {
      if (!requireAdmin()) return;
      return getBody().then((body) => {
        const match = store.quotations.find((q) => q.id === body.id);
        if (match) {
          Object.assign(match, body);
          writeStore(store);
        }
        return sendJson(200, { success: true, message: 'Quote updated' });
      });
    }
    return sendJson(400, { success: false, error: 'Unknown enquiries action' });
  }

  // --------------------------------------------------------------------------
  // 4. /api/contact.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/contact.php') {
    if (method === 'POST') {
      return getBody().then((body) => {
        const sub = {
          id: Date.now(),
          full_name: body.fullName || body.name || 'Visitor',
          email: body.email || '',
          phone: body.phone || '',
          company: body.company || '',
          subject: body.subject || 'General Engineering Inquiry',
          message: body.message || '',
          created_at: new Date().toISOString(),
          status: 'unread'
        };
        store.contact_submissions.unshift(sub);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Message transmitted successfully.' });
      });
    }
    return sendJson(405, { success: false, error: 'Method not allowed' });
  }

  // --------------------------------------------------------------------------
  // 5. /api/media.php (100% SQL-Compatible Binary Image Storage & Streaming)
  // --------------------------------------------------------------------------
  if (pathname === '/api/media.php') {
    // Public binary image streaming by ID: GET /api/media.php?id=<id>
    const mediaId = params.get('id');
    if (method === 'GET' && mediaId) {
      const entry = (store.media || []).find((m) => String(m.id) === String(mediaId));
      if (!entry) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      const mime = ALLOWED_IMAGE_MIMES.has(entry.mime_type) ? entry.mime_type : 'application/octet-stream';
      let buf = null;
      if (entry.data_base64) {
        buf = Buffer.from(entry.data_base64, 'base64');
      } else if (entry.filename) {
        const diskPath = path.resolve(process.cwd(), 'public', 'uploads', path.basename(entry.filename));
        if (fs.existsSync(diskPath)) {
          buf = fs.readFileSync(diskPath);
        }
      }
      if (!buf) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', mime);
      res.setHeader('Content-Length', buf.length);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      if (mime === 'image/svg+xml') {
        res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      }
      res.end(buf);
      return;
    }

    // All other media operations require admin auth
    if (!requireAdmin()) return;

    if (method === 'GET') {
      // Return metadata only (strip binary base64 blobs from listing response for speed)
      const list = (store.media || []).map((m) => ({
        id: m.id,
        filename: m.filename,
        original_name: m.original_name,
        mime_type: m.mime_type,
        file_size: m.file_size,
        file_path: `/api/media.php?id=${m.id}`,
        url: `/api/media.php?id=${m.id}`,
        uploaded_by: m.uploaded_by || 'admin',
        created_at: m.created_at,
        stored_in_sql: Boolean(m.data_base64),
      }));
      return sendJson(200, { success: true, data: list });
    }

    if (method === 'POST') {
      const contentType = req.headers['content-type'] || '';

      const saveBinaryMedia = (fileBuffer, originalName, rawMime) => {
        const ext = (path.extname(originalName) || '.jpg').toLowerCase().replace(/[^a-z0-9.]/g, '');
        const extToMime = {
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.webp': 'image/webp',
          '.gif': 'image/gif',
          '.svg': 'image/svg+xml',
          '.ico': 'image/x-icon',
        };
        const mime = ALLOWED_IMAGE_MIMES.has(rawMime) ? rawMime : (extToMime[ext] || '');
        if (!mime || !ALLOWED_IMAGE_MIMES.has(mime)) {
          return sendJson(400, { success: false, error: 'Unsupported image format. Allowed: PNG, JPG, WEBP, GIF, SVG, ICO.' });
        }
        if (fileBuffer.length > 5 * 1024 * 1024) {
          return sendJson(400, { success: false, error: 'Image exceeds 5MB maximum size.' });
        }

        const id = Date.now();
        const safeName = `tc_${id}_${Math.random().toString(36).substring(2, 8)}${ext}`;
        const sqlUrl = `/api/media.php?id=${id}`;

        const mediaEntry = {
          id,
          filename: safeName,
          original_name: originalName,
          mime_type: mime,
          file_size: fileBuffer.length,
          file_path: sqlUrl,
          data_base64: fileBuffer.toString('base64'),
          uploaded_by: currentUser.username,
          created_at: new Date().toISOString()
        };

        if (!Array.isArray(store.media)) store.media = [];
        store.media.unshift(mediaEntry);
        appendAuditLog(store, 'MEDIA_UPLOADED', `Stored image #${id} (${originalName}) in SQL store`, currentUser.username);
        writeStore(store);

        return sendJson(200, {
          success: true,
          id,
          url: sqlUrl,
          filename: safeName,
          stored_in_sql: true,
          message: 'Image stored in database successfully'
        });
      };

      // Multipart form upload
      if (contentType.includes('multipart/form-data')) {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const buffer = Buffer.concat(chunks);
            const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
            const boundary = boundaryMatch ? (boundaryMatch[1] || boundaryMatch[2]) : null;
            if (!boundary) {
              return sendJson(400, { success: false, error: 'Invalid multipart boundary' });
            }

            const boundaryBuffer = Buffer.from('--' + boundary);
            let start = buffer.indexOf(boundaryBuffer);
            while (start !== -1) {
              const next = buffer.indexOf(boundaryBuffer, start + boundaryBuffer.length);
              if (next === -1) break;
              const part = buffer.subarray(start + boundaryBuffer.length, next);
              start = next;

              const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
              if (headerEnd === -1) continue;
              const headerText = part.subarray(0, headerEnd).toString('utf-8');
              const fileMatch = headerText.match(/filename="([^"]+)"/i);
              if (fileMatch) {
                const originalName = fileMatch[1];
                const partMimeMatch = headerText.match(/Content-Type:\s*([^\r\n;]+)/i);
                const partMime = partMimeMatch ? partMimeMatch[1].trim().toLowerCase() : '';
                let fileData = part.subarray(headerEnd + 4);
                if (fileData.length >= 2 && fileData[fileData.length - 2] === 13 && fileData[fileData.length - 1] === 10) {
                  fileData = fileData.subarray(0, fileData.length - 2);
                }
                return saveBinaryMedia(fileData, originalName, partMime);
              }
            }
            return sendJson(400, { success: false, error: 'No valid file in upload' });
          } catch (err) {
            return sendJson(500, { success: false, error: 'Failed to process file upload: ' + err.message });
          }
        });
        return;
      }

      // JSON / Base64 upload
      return getBody().then((body) => {
        const dataUrl = body.dataUrl || body.base64 || body.file;
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
          const match = dataUrl.match(/^data:([a-zA-Z0-9/+.+-]+);base64,(.+)$/);
          if (match) {
            const mime = match[1].toLowerCase();
            const fileBuffer = Buffer.from(match[2], 'base64');
            const ext = mime === 'image/svg+xml' ? 'svg' : (mime.split('/')[1]?.replace(/[^a-z0-9]/g, '') || 'jpg');
            const originalName = body.originalName || `upload.${ext}`;
            return saveBinaryMedia(fileBuffer, originalName, mime);
          }
        }
        return sendJson(400, { success: false, error: 'Invalid media upload payload' });
      });
    }

    if (method === 'DELETE') {
      const id = params.get('id');
      if (Array.isArray(store.media)) {
        store.media = store.media.filter((m) => String(m.id) !== String(id));
        appendAuditLog(store, 'MEDIA_DELETED', `Deleted image #${id}`, currentUser.username);
        writeStore(store);
      }
      return sendJson(200, { success: true, message: 'Media item deleted' });
    }

    return sendJson(405, { success: false, error: 'Method not allowed' });
  }

  next();
}
