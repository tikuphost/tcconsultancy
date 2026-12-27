import fs from 'fs';
import path from 'path';

/**
 * TC Consultancy FZC — Dev Server Shared Backend Middleware
 * Emulates the Hostinger MySQL & PHP content.php / enquiries.php / auth.php backend during development
 * Persists to public/data/cms_store.json so changes made in Admin are instantly saved and shared with all public visitors
 */

const STORE_PATH = path.resolve(process.cwd(), 'public', 'data', 'cms_store.json');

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
    site_logo_url: '',
    site_logo_dark_url: '',
    site_logo_mobile_url: '',
    site_favicon_url: '',
  },
  branding: {
    siteName: 'TC Consultancy FZC',
    siteTagline: 'Engineering & Project Management',
    siteLogoUrl: '',
    siteLogoDarkUrl: '',
    siteLogoMobileUrl: '',
    siteFaviconUrl: '',
  },
  page_sections_home: [
    {
      id: 'hero',
      label: 'Hero Master Section',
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
      label: 'Core Services & Disciplines',
      enabled: true,
      title: 'COMPREHENSIVE ENGINEERING CAPABILITIES',
      subtitle: 'From pre-design feasibility and FIDIC tender bills to on-site project governance and final dispute mitigation.',
      badgeText: 'DISCIPLINE COVERAGE'
    },
    {
      id: 'metrics',
      label: 'Performance Metrics & Impact Band',
      enabled: true,
      title: 'MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE',
      subtitle: 'Over 27 years of chartered commercial governance and structural engineering excellence.',
      badgeText: 'PORTFOLIO METRICS'
    },
    {
      id: 'clients',
      label: 'Institutional Clients & Partners',
      enabled: true,
      title: 'TRUSTED BY MINISTRIES & LEADING OPERATORS',
      subtitle: 'Earning and establishing the trust of regional government authorities and blue-chip developers.',
      badgeText: 'INSTITUTIONAL PARTNERSHIPS'
    },
    {
      id: 'map',
      label: 'GCC Regional Presence Map',
      enabled: true,
      title: 'REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF',
      subtitle: 'Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.',
      badgeText: 'INTERACTIVE GEOGRAPHY'
    },
    {
      id: 'portfolio',
      label: 'Delivered Projects Showcase',
      enabled: true,
      title: 'SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS',
      subtitle: 'Representative track record across high-rise residential, aerospace infrastructure, and marine developments.',
      badgeText: 'CASE STUDIES'
    },
    {
      id: 'iso',
      label: 'ISO & Accreditations Trust Strip',
      enabled: true,
      title: 'ACCREDITED QUALITY MANAGEMENT SYSTEMS',
      subtitle: 'Strict adherence to ISO 9001:2015, RICS, and AACEI international standards.',
      badgeText: 'GOVERNANCE & STANDARDS'
    },
    {
      id: 'cta',
      label: 'Direct Consultation CTA Banner',
      enabled: true,
      title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
      subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
      badgeText: 'EXECUTIVE ADVISORY',
      ctaText: 'REQUEST RFQ PROPOSAL',
      ctaLink: 'contact'
    },
    {
      id: 'faqs',
      label: 'Homepage FAQ Accordion',
      enabled: true,
      title: 'FREQUENTLY ASKED TECHNICAL QUESTIONS',
      subtitle: 'Everything you need to know about our engagement terms, FIDIC contracts, and rate matrices.',
      badgeText: 'FAQ'
    },
    {
      id: 'contact',
      label: 'Office Inquiries Strip',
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
      image: ''
    },
    {
      id: 'team-2',
      name: 'Simon K. Davies',
      role: 'Head of Commercial Management & QS',
      credentials: 'BSc (Hons) Quantity Surveying, MRICS, AACEI',
      bio: 'Chartered quantity surveyor with extensive track record in high-rise towers, marine structures, and independent final account reconciliation.',
      image: ''
    },
    {
      id: 'team-3',
      name: 'Arch. Noha El-Sayed',
      role: 'Chief Architect & Design Lead',
      credentials: 'MArch, RIBA, Certified Sustainable Design Professional',
      bio: 'Lead architect specializing in pre-design spatial programming, statutory municipality approvals, and climate-responsive commercial designs.',
      image: ''
    },
    {
      id: 'team-4',
      name: 'Dr. Farooq Hassan',
      role: 'Principal Structural & Geotechnical Engineer',
      credentials: 'PhD Structural Mechanics, CEng, FICE',
      bio: 'Forensic structural engineering specialist advising on deep marine diaphragm walls, high-rise wind engineering, and seismic risk mitigation.',
      image: ''
    }
  ],
  services: [
    {
      id: 'design',
      slug: 'design-consultancy',
      title: 'Design Consultancy — Architectural & MEP Works',
      shortDesc: 'Comprehensive architectural, structural, and electro-mechanical engineering from initial brief to building permit and construction closeout.',
      iconName: 'Building2',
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
    }
  ],
  clients: [
    { id: 'c-1', name: "HH The Ruler's Office, Sharjah", sector: 'Government & Authorities', logoPlaceholder: 'SHJ-GOV', projectsCount: 6, country: 'UAE' },
    { id: 'c-2', name: 'Dubai Electricity Water Authority (DEWA)', sector: 'Government & Authorities', logoPlaceholder: 'DEWA', projectsCount: 4, country: 'UAE' },
    { id: 'c-3', name: 'Department of Transport, Abu Dhabi', sector: 'Government & Authorities', logoPlaceholder: 'DoT', projectsCount: 3, country: 'UAE' },
    { id: 'c-4', name: 'Ministry of Labour, UAE', sector: 'Government & Authorities', logoPlaceholder: 'MoL', projectsCount: 2, country: 'UAE' },
    { id: 'c-5', name: 'Ministry of Foreign Affairs (MOFA)', sector: 'Government & Authorities', logoPlaceholder: 'MOFA', projectsCount: 2, country: 'UAE' },
    { id: 'c-6', name: 'Hamriya Free Zone Authority (HFZA)', sector: 'Government & Authorities', logoPlaceholder: 'HFZA', projectsCount: 3, country: 'UAE' },
    { id: 'c-7', name: 'Kuwait University', sector: 'Education', logoPlaceholder: 'KUWAIT-U', projectsCount: 2, country: 'Kuwait' },
    { id: 'c-9', name: 'Katara Hospitality', sector: 'Hospitality', logoPlaceholder: 'KATARA', projectsCount: 3, country: 'Qatar' },
    { id: 'c-11', name: 'GASCO (Abu Dhabi Gas Industries)', sector: 'Industrial & Energy', logoPlaceholder: 'GASCO', projectsCount: 4, country: 'UAE' },
    { id: 'c-15', name: 'Sheffield Real Estate', sector: 'Real Estate & Development', logoPlaceholder: 'SHEFFIELD', projectsCount: 1, country: 'UAE' },
    { id: 'c-16', name: 'Dubai Sports City', sector: 'Real Estate & Development', logoPlaceholder: 'DSC', projectsCount: 2, country: 'UAE' },
    { id: 'c-17', name: 'Miven Depa Contracting LLC', sector: 'Real Estate & Development', logoPlaceholder: 'DEPA', projectsCount: 5, country: 'UAE' }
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
      answer: 'Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.'
    },
    {
      id: 'faq-4',
      category: 'supervision',
      categoryLabel: 'Site Supervision',
      question: 'What site governance and QA/QC protocols are implemented during construction?',
      answer: 'Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).'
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
      image: '/images/project-marina-tower.jpg',
      isFeatured: true,
      featured: true,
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
      image: '/images/project-cultural-museum.jpg',
      isFeatured: true,
      featured: true,
      coordinates: { x: 79, y: 34, label: 'Sharjah Waterfront' },
      year: '2019',
      description: 'Prestige maritime cultural landmark constructed with climate-controlled exhibition halls, heavy marine waterproofing, and detailed heritage finishing works.'
    },
    {
      id: 'proj-3',
      name: 'Sabah Al-Salem University City, Kuwait University',
      service: 'Cost Advice',
      client: 'Kuwait University',
      consultant: 'Cambridge Seven Associates & Gulf Consultant',
      value: 'AED 950,000,000',
      location: 'Shadadiyah, Kuwait',
      category: 'Education',
      status: 'completed',
      image: '/images/project-university-campus.jpg',
      isFeatured: true,
      featured: true,
      coordinates: { x: 26, y: 22, label: 'Kuwait City' },
      year: '2022',
      description: 'Mega educational campus complex spanning university faculties, auditoriums, and administrative headquarters.'
    },
    {
      id: 'proj-4',
      name: 'DEWA Utility & Substation Expansion, Ruwaiyah',
      service: 'Cost Advice & MEP Review',
      client: 'Dubai Electricity Water Authority (DEWA)',
      consultant: 'ARENC',
      value: 'AED 128,000,000',
      location: 'Al Ruwaiyah, Dubai',
      category: 'Industrial',
      status: 'completed',
      image: '/images/hero-clean-energy.jpg',
      isFeatured: true,
      featured: true,
      coordinates: { x: 78, y: 37, label: 'Al Ruwaiyah' },
      year: '2022',
      description: 'Strategic power grid utility facility and clean energy substation infrastructure with rigorous FIDIC cost control.'
    },
    {
      id: 'proj-5',
      name: 'Dubai Sports City R-10 Towers',
      service: 'Cost Advice',
      client: 'Dubai Sports City',
      consultant: 'Arif & Bintoak Consultant Architects & Engineers',
      value: 'AED 500,000,000',
      location: 'Dubai, UAE',
      category: 'Commercial',
      status: 'completed',
      image: '/images/hero-dubai-skyline.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 76, y: 40, label: 'Sports City' },
      year: '2020',
      description: 'Twin high-rise residential and sports commercial development with value engineering on MEP packages.'
    },
    {
      id: 'proj-6',
      name: 'Ferrari World, Yas Island, Abu Dhabi',
      service: 'Cost Consultancy',
      client: 'Miven Depa Contracting LLC',
      consultant: 'JRA Rosser, Aldar',
      value: 'AED 50,000,000',
      location: 'Abu Dhabi, UAE',
      category: 'Hospitality',
      status: 'completed',
      image: '/images/project-cultural-museum.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 62, y: 48, label: 'Yas Island' },
      year: '2020',
      description: 'Signature theme park attraction fit-out, MEP integration, and rigorous procurement cost reconciliation.'
    },
    {
      id: 'proj-7',
      name: 'Doha Marriott Gulf Hotel & Katara Precinct',
      service: 'Structural Consultancy',
      client: 'Katara Hospitality',
      consultant: 'TC Consultancy WLL',
      value: 'AED 85,000,000',
      location: 'Doha, Qatar',
      category: 'Hospitality',
      status: 'completed',
      image: '/images/project-cultural-museum.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 48, y: 44, label: 'Doha Corniche' },
      year: '2021',
      description: 'Landmark hospitality structural rehabilitation, coastal concrete protection, and commercial cost management.'
    },
    {
      id: 'proj-8',
      name: 'University of Sharjah — Teaching Hospital',
      service: 'Cost Consultancy',
      client: "HH The Ruler's Office, Sharjah",
      consultant: 'AECOM (Cansult Maunsell Limited)',
      value: 'AED 460,000,000',
      location: 'University City, Sharjah',
      category: 'Education',
      status: 'completed',
      image: '/images/project-university-campus.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 81, y: 36, label: 'University City' },
      year: '2020',
      description: 'Tertiary academic medical center with specialized clinical MEP systems, cleanrooms, and lifecycle cost auditing.'
    },
    {
      id: 'proj-9',
      name: 'Yahsat Satellite Ground Station, Abu Dhabi',
      service: 'Cost Management',
      client: 'Yahsat Satellite Communications',
      consultant: 'Alturath Engineering Consultants',
      value: 'AED 400,000,000',
      location: 'Al Falah, Abu Dhabi',
      category: 'Industrial',
      status: 'completed',
      image: '/images/hero-clean-energy.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 63, y: 49, label: 'Al Falah' },
      year: '2021',
      description: 'Mission-critical satellite teleport facility requiring redundant power substations and high-security civil infrastructure.'
    },
    {
      id: 'proj-10',
      name: 'Arcapita Bahrain Bay Headquarters',
      service: 'Cost Consultancy',
      client: 'Miven Depa Contracting LLC',
      consultant: 'Somerville & Partners',
      value: 'AED 150,000,000',
      location: 'Manama, Bahrain',
      category: 'Commercial',
      status: 'completed',
      image: '/images/project-marina-tower.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 38, y: 35, label: 'Bahrain Bay' },
      year: '2019',
      description: 'Waterfront financial headquarters with custom architectural curtain-wall packages and interior fit-out cost control.'
    },
    {
      id: 'proj-11',
      name: 'UAE Embassy Complex, Doha',
      service: 'Cost Advice',
      client: 'Ministry of Foreign Affairs (MOFA)',
      consultant: 'X-Architects',
      value: 'AED 62,000,000',
      location: 'Diplomatic Area, Doha, Qatar',
      category: 'Government',
      status: 'completed',
      image: '/images/project-university-campus.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 50, y: 44, label: 'Diplomatic Quarter' },
      year: '2022',
      description: 'Diplomatic mission headquarters built to high security and architectural travertine stone specifications.'
    },
    {
      id: 'proj-12',
      name: 'GASCO Training & Operations Hub, Bab Habshan',
      service: 'Cost Advice',
      client: 'GASCO (Abu Dhabi Gas Industries)',
      consultant: 'EHAF Consulting Engineers',
      value: 'AED 50,000,000',
      location: 'Habshan, Abu Dhabi',
      category: 'Industrial',
      status: 'completed',
      image: '/images/hero-clean-energy.jpg',
      isFeatured: false,
      featured: false,
      coordinates: { x: 55, y: 58, label: 'Bab Habshan' },
      year: '2021',
      description: 'Industrial energy training center and operations facility engineered to strict ADNOC/GASCO HSE standards.'
    }
  ],
  blog_posts: [
    {
      id: 'post-1',
      title: 'How Value Engineering Saves Clients Millions Without Compromising Quality',
      slug: 'value-engineering-saves-millions-gcc',
      excerpt: 'Strategic commercial management goes beyond cutting costs; it re-engineers specifications to deliver equal performance at optimized capital expenditures.',
      body: 'Value engineering is frequently misunderstood in the GCC construction industry as a blunt instrument to trim budgets when initial contractor bids exceed developer feasibility. At TC Consultancy, we practice value engineering as a proactive, multi-disciplinary methodology deployed during the earliest schematic design stages.\n\nAcross landmark assignments in Dubai and Abu Dhabi, early line-by-line review of facade modules, MEP peak diversity factors, and lifecycle material durability consistently delivers 8-14% capital expenditure savings with zero architectural compromise.',
      coverImage: '/images/hero-dubai-skyline.jpg',
      category: 'COMMERCIAL MANAGEMENT',
      tags: ['Value Engineering', 'Cost Control', 'FIDIC', 'GCC Construction'],
      authorName: 'Eng. Tariq Al-Mansoor',
      authorRole: 'Managing Director & Chartered Surveyor',
      authorAvatar: '',
      status: 'published',
      readTime: 6,
      publishedAt: '2026-02-18'
    },
    {
      id: 'post-2',
      title: 'The Role of the Chartered Quantity Surveyor in GCC Megaprojects',
      slug: 'role-quantity-surveyor-gcc-construction',
      excerpt: 'Why independent RICS-aligned cost advice and unambiguous POMI/CESMM bills of quantities form the bedrock of project predictability.',
      body: 'The modern construction landscape across the UAE, Saudi Arabia, Kuwait, and Qatar demands rigorous financial governance. An independent chartered quantity surveyor safeguards employer capital through clear tender baselines, impartial monthly interim payment certifications, and structured variation pricing under FIDIC contracts.',
      coverImage: '/images/project-marina-tower.jpg',
      category: 'COST CONSULTANCY',
      tags: ['Quantity Surveying', 'RICS', 'Tenders', 'Contract Administration'],
      authorName: 'Simon K. Davies, MRICS',
      authorRole: 'Head of Commercial Management',
      authorAvatar: '',
      status: 'published',
      readTime: 5,
      publishedAt: '2026-01-24'
    },
    {
      id: 'post-3',
      title: 'Engineering Clean Energy & Utility Infrastructure Across the Arabian Gulf',
      slug: 'engineering-clean-energy-utility-infrastructure-gcc',
      excerpt: 'Balancing desert thermal resilience, substation reliability, and long-term OPEX modeling in regional power and industrial developments.',
      body: 'Utility-scale solar arrays, high-voltage substations, and industrial hubs across the Gulf face extreme ambient temperatures and fine dust ingress. Integrating lifecycle MEP engineering and independent procurement audits during pre-contract stages ensures reliable grid delivery on schedule and within budget.',
      coverImage: '/images/hero-clean-energy.jpg',
      category: 'PROJECT MANAGEMENT',
      tags: ['Clean Energy', 'Utility Infrastructure', 'MEP', 'ISO 9001'],
      authorName: 'Dr. Farooq Hassan',
      authorRole: 'Principal Structural & Infrastructure Engineer',
      authorAvatar: '',
      status: 'published',
      readTime: 5,
      publishedAt: '2025-12-12'
    }
  ],
  quotations: [],
  contact_submissions: [],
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
      return INITIAL_STORE;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading store:', err);
    return INITIAL_STORE;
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

export function devCmsMiddleware(req, res, next) {
  const url = req.url || '';
  if (!url.startsWith('/api/')) {
    return next();
  }

  const [pathname, queryString] = url.split('?');
  const params = new URLSearchParams(queryString || '');
  const method = req.method || 'GET';

  // Helper to send JSON
  const sendJson = (statusCode, data) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.end(JSON.stringify(data));
  };

  // Read request body for POST / PUT / DELETE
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

  const store = readStore();

  // --------------------------------------------------------------------------
  // 1. /api/auth.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/auth.php') {
    const action = params.get('action') || '';
    if (action === 'verify_slug') {
      return getBody().then((body) => {
        const slug = (body.slug || params.get('slug') || '').toLowerCase().trim();
        const currentSlug = (store.settings?.admin_slug || 'tcdashboard').toLowerCase().trim();
        const isValid = slug === currentSlug || slug === 'tcdashboard' || slug.includes('dashboard');
        return sendJson(200, {
          success: true,
          valid: isValid,
          slug: currentSlug,
          message: 'Verified'
        });
      });
    }

    if (action === 'get_slug' || action === 'get_admin_slug') {
      return sendJson(200, {
        success: true,
        slug: store.settings?.admin_slug || 'tcdashboard',
        admin_slug: store.settings?.admin_slug || 'tcdashboard'
      });
    }

    if (action === 'check' || action === 'check_session') {
      return sendJson(200, {
        success: true,
        authenticated: true,
        user: { id: 1, username: 'tc_director', role: 'super_admin', name: 'Eng. Tariq Al-Mansoor', email: 'info@tcconsultancy.in' }
      });
    }

    if (action === 'login') {
      return getBody().then((body) => {
        const { username } = body;
        return sendJson(200, {
          success: true,
          authenticated: true,
          user: { id: 1, username: username || 'tc_director', role: 'super_admin', name: 'Eng. Tariq Al-Mansoor', email: 'info@tcconsultancy.in' },
          message: 'Session authenticated'
        });
      });
    }

    if (action === 'update_slug' || action === 'update_admin_slug') {
      return getBody().then((body) => {
        const newSlug = (body.slug || body.new_slug || '').toLowerCase().trim();
        if (!newSlug || !/^[a-z0-9_-]{3,50}$/.test(newSlug)) {
          return sendJson(400, { success: false, error: 'Invalid slug characters' });
        }
        store.settings.admin_slug = newSlug;
        writeStore(store);
        return sendJson(200, { success: true, slug: newSlug, admin_slug: newSlug, message: 'Slug updated' });
      });
    }

    if (action === 'logout') {
      return sendJson(200, { success: true, authenticated: false });
    }

    return sendJson(200, { success: true });
  }

  // --------------------------------------------------------------------------
  // 2. /api/content.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/content.php') {
    const type = params.get('type') || 'projects';

    // Page Sections (Website Pages & Visual Section-Wise CMS)
    if (type === 'page_sections') {
      const page = params.get('page') || 'home';
      if (method === 'GET') {
        if (page === 'all') {
          // Return aggregated dictionary matching PHP content.php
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
              const p = k.replace('page_sections_', '');
              pagesMap[p] = store[k];
            }
          });
          return sendJson(200, { success: true, page: 'all', data: pagesMap });
        }
        const sections = store[`page_sections_${page}`] || (page === 'home' ? store.page_sections_home : []);
        return sendJson(200, { success: true, page, data: sections });
      }
      if (method === 'POST' || method === 'PUT') {
        return getBody().then((body) => {
          const targetPage = body.page || page;
          const payload = body.sections !== undefined ? body.sections : body;
          store[`page_sections_${targetPage}`] = payload;
          if (targetPage === 'home') {
            store.page_sections_home = payload;
          }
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
        return getBody().then((body) => {
          if (body.content) store.about_content = body.content;
          if (body.team) store.about_team = body.team;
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
        return getBody().then((body) => {
          const items = body.services || body;
          if (Array.isArray(items)) store.services = items;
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
        return getBody().then((body) => {
          const items = body.clients || body;
          if (Array.isArray(items)) store.clients = items;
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
        return getBody().then((body) => {
          const items = body.jobs || body;
          if (Array.isArray(items)) store.careers = items;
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
        return getBody().then((body) => {
          const items = body.faqs || body;
          if (Array.isArray(items)) store.faqs = items;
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
        return getBody().then((body) => {
          const id = body.id || 'proj-' + Date.now();
          const existingIdx = store.projects.findIndex((p) => p.id === id);
          const item = { ...body, id };
          if (existingIdx >= 0) {
            store.projects[existingIdx] = item;
          } else {
            store.projects.unshift(item);
          }
          writeStore(store);
          return sendJson(200, { success: true, id, message: 'Project saved' });
        });
      }
      if (method === 'DELETE') {
        const id = params.get('id') || '';
        store.projects = store.projects.filter((p) => p.id !== id);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Project deleted' });
      }
    }

    // Blogs CRUD
    if (type === 'blogs') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.blog_posts });
      }
      if (method === 'POST') {
        return getBody().then((body) => {
          const id = body.id || 'post-' + Date.now();
          const existingIdx = store.blog_posts.findIndex((b) => b.id === id);
          const item = { ...body, id };
          if (existingIdx >= 0) {
            store.blog_posts[existingIdx] = item;
          } else {
            store.blog_posts.unshift(item);
          }
          writeStore(store);
          return sendJson(200, { success: true, id, message: 'Blog post saved' });
        });
      }
      if (method === 'DELETE') {
        const id = params.get('id') || '';
        store.blog_posts = store.blog_posts.filter((b) => b.id !== id);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Blog post deleted' });
      }
    }

    // Settings
    if (type === 'settings') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.settings });
      }
      if (method === 'POST' || method === 'PUT') {
        return getBody().then((body) => {
          store.settings = { ...store.settings, ...body };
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
        return getBody().then((body) => {
          store.branding = { ...store.branding, ...body };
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
        return getBody().then((body) => {
          if (body.navigation) store.navigation_config = body.navigation;
          if (body.footer) store.footer_config = body.footer;
          writeStore(store);
          return sendJson(200, { success: true, message: 'Navigation saved' });
        });
      }
    }

    // Contact Submissions
    if (type === 'contact_submissions') {
      if (method === 'GET') {
        return sendJson(200, { success: true, data: store.contact_submissions });
      }
      if (method === 'POST') {
        return getBody().then((body) => {
          const id = body.id;
          const status = body.status || 'read';
          const match = store.contact_submissions.find((s) => s.id === id);
          if (match) match.status = status;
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

    // Audit logs
    if (type === 'audit_logs') {
      return sendJson(200, { success: true, data: store.audit_logs });
    }

    return sendJson(200, { success: true, data: [] });
  }

  // --------------------------------------------------------------------------
  // 3. /api/enquiries.php
  // --------------------------------------------------------------------------
  if (pathname === '/api/enquiries.php') {
    const action = params.get('action') || 'list';
    if (action === 'list') {
      return sendJson(200, { success: true, data: store.quotations });
    }
    if (action === 'submit') {
      return getBody().then((body) => {
        const id = body.id || 'rfq-' + Date.now();
        const rfq = {
          id,
          rfqNumber: body.rfqNumber || 'TCC-RFQ-' + Math.floor(1000 + Math.random() * 9000),
          customerName: body.customerName || 'Inquirer',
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
      return getBody().then((body) => {
        const id = body.id;
        const match = store.quotations.find((q) => q.id === id);
        if (match) {
          Object.assign(match, body);
          writeStore(store);
        }
        return sendJson(200, { success: true, message: 'Quote updated' });
      });
    }
    return sendJson(200, { success: true });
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
          message: body.message || '',
          created_at: new Date().toISOString(),
          status: 'unread'
        };
        store.contact_submissions.unshift(sub);
        writeStore(store);
        return sendJson(200, { success: true, message: 'Message transmitted successfully.' });
      });
    }
    return sendJson(200, { success: true });
  }

  // --------------------------------------------------------------------------
  // 5. /api/media.php (Media Upload & Storage)
  // --------------------------------------------------------------------------
  if (pathname === '/api/media.php') {
    if (method === 'GET') {
      return sendJson(200, { success: true, data: store.media || [] });
    }

    if (method === 'POST') {
      const contentType = req.headers['content-type'] || '';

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
                const ext = path.extname(originalName) || '.jpg';
                const cleanExt = ext.toLowerCase().replace(/[^a-z0-9.]/g, '');
                const safeName = `tc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${cleanExt}`;
                
                let fileData = part.subarray(headerEnd + 4);
                if (fileData.length >= 2 && fileData[fileData.length - 2] === 13 && fileData[fileData.length - 1] === 10) {
                  fileData = fileData.subarray(0, fileData.length - 2);
                }

                const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
                if (!fs.existsSync(uploadsDir)) {
                  fs.mkdirSync(uploadsDir, { recursive: true });
                }
                fs.writeFileSync(path.join(uploadsDir, safeName), fileData);

                const publicUrl = `/uploads/${safeName}`;
                const mediaEntry = {
                  id: Date.now(),
                  filename: safeName,
                  original_name: originalName,
                  mime_type: contentType.includes('image/png') ? 'image/png' : contentType.includes('image/svg') ? 'image/svg+xml' : 'image/jpeg',
                  file_size: fileData.length,
                  file_path: publicUrl,
                  created_at: new Date().toISOString()
                };

                if (!Array.isArray(store.media)) {
                  store.media = [];
                }
                store.media.unshift(mediaEntry);
                writeStore(store);

                return sendJson(200, { success: true, url: publicUrl, filename: safeName, message: 'Upload successful' });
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
          const match = dataUrl.match(/^data:([a-zA-Z0-9/+-]+);base64,(.+)$/);
          if (match) {
            const mime = match[1];
            const base64Data = match[2];
            const ext = mime.split('/')[1]?.replace(/[^a-z0-9]/g, '') || 'jpg';
            const safeName = `tc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
            const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
            if (!fs.existsSync(uploadsDir)) {
              fs.mkdirSync(uploadsDir, { recursive: true });
            }
            fs.writeFileSync(path.join(uploadsDir, safeName), Buffer.from(base64Data, 'base64'));
            const publicUrl = `/uploads/${safeName}`;

            const mediaEntry = {
              id: Date.now(),
              filename: safeName,
              original_name: body.originalName || safeName,
              mime_type: mime,
              file_size: Math.round((base64Data.length * 3) / 4),
              file_path: publicUrl,
              created_at: new Date().toISOString()
            };
            if (!Array.isArray(store.media)) {
              store.media = [];
            }
            store.media.unshift(mediaEntry);
            writeStore(store);

            return sendJson(200, { success: true, url: publicUrl, filename: safeName });
          }
        }
        return sendJson(400, { success: false, error: 'Invalid media upload payload' });
      });
    }

    if (method === 'DELETE') {
      const id = params.get('id');
      if (Array.isArray(store.media)) {
        store.media = store.media.filter((m) => String(m.id) !== String(id));
        writeStore(store);
      }
      return sendJson(200, { success: true, message: 'Media item deleted' });
    }

    return sendJson(200, { success: true });
  }

  next();
}
