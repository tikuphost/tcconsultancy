-- ==============================================================================
-- TC CONSULTANCY FZC — HOSTINGER BUSINESS SHARED HOSTING DATABASE SCHEMA
-- Production Domain: https://tcconsultancy.in/
-- Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- 100% SQL Storage: Content, Settings, Projects, Social Links & Media (LONGBLOB)
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. Table structure for `admins`
-- Intentionally starts empty so /install.php or first-run /tcdashboard Setup
-- creates your own Super Admin credentials with bcrypt (cost 12).
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(64) NOT NULL UNIQUE,
  `email` VARCHAR(128) NOT NULL UNIQUE,
  `name` VARCHAR(128) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(32) NOT NULL DEFAULT 'super_admin',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login_at` TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Table structure for `website_settings`
-- Stores branding, homepage sections, services, clients, team, FAQs, careers,
-- social media links, navigation, footer, and SEO metadata in SQL.
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `website_settings`;
CREATE TABLE `website_settings` (
  `setting_key` VARCHAR(64) PRIMARY KEY,
  `setting_value` LONGTEXT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `website_settings` (`setting_key`, `setting_value`) VALUES
('site_name', 'TC Consultancy FZC'),
('site_tagline', 'Engineering & Project Management'),
('production_domain', 'https://tcconsultancy.in'),
('admin_slug', 'tcdashboard'),
('site_logo_url', '/assets/aistudio/Twin_Swoosh_TC_Consultancy_Logo_7cb278d1.png'),
('site_logo_dark_url', ''),
('site_logo_mobile_url', '/assets/aistudio/Twin_Swoosh_TC_Consultancy_Logo_7cb278d1.png'),
('site_favicon_url', ''),
('branding_updated_at', '2026-12-28 00:00:00'),
('branding_updated_by', 'system'),
('contact_email', 'info@tcconsultancy.in'),
('contact_phone', '+971 6 557 3924'),
('india_phone', '+91 89714 82255'),
('whatsapp_phone', '+91 8105233700'),
('contact_fax', '+971 6 557 3925'),
('office_address', 'P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates'),
('smtp_enabled', '0'),
('smtp_host', 'smtp.hostinger.com'),
('smtp_port', '465'),
('smtp_user', ''),
('smtp_pass', ''),
('smtp_encryption', 'ssl'),
('smtp_sender_email', 'noreply@tcconsultancy.in'),
('smtp_sender_name', 'TC Consultancy Notification Desk'),
('page_sections_home', '[{"id":"hero","label":"Hero Banner","enabled":true,"title":"ADDING VALUE THROUGH PROFESSIONAL ENGINEERING","subtitle":"A comprehensive engineering consulting firm delivering design, project management, and commercial management services across the Middle East.","badgeText":"ENGINEERING EXCELLENCE SINCE 2017","ctaText":"OUR SERVICES","ctaLink":"services","imageUrl":"/images/hero-dubai-skyline.jpg"},{"id":"expertise","label":"Comprehensive Engineering Capabilities","enabled":true,"title":"COMPREHENSIVE ENGINEERING CAPABILITIES","subtitle":"From pre-design feasibility and FIDIC tender bills to on-site project governance, TPI services, and mechanical trading.","badgeText":"DISCIPLINE COVERAGE"},{"id":"metrics","label":"Performance Metrics","enabled":true,"title":"MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE","subtitle":"Over 27 years of chartered commercial governance and structural engineering excellence.","badgeText":"PORTFOLIO METRICS"},{"id":"clients","label":"Institutional Clients","enabled":true,"title":"TRUSTED BY MINISTRIES & LEADING OPERATORS","subtitle":"Earning and establishing the trust of regional government authorities and blue-chip developers.","badgeText":"INSTITUTIONAL PARTNERSHIPS"},{"id":"map","label":"Regional Footprint Across the Arabian Gulf","enabled":true,"title":"REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF","subtitle":"Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.","badgeText":"INTERACTIVE GEOGRAPHY"},{"id":"portfolio","label":"Delivered Projects","enabled":true,"title":"SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS","subtitle":"Representative track record across high-rise residential, aerospace infrastructure, and marine developments.","badgeText":"CASE STUDIES"},{"id":"iso","label":"ISO & Accreditations","enabled":true,"title":"ACCREDITED QUALITY MANAGEMENT SYSTEMS","subtitle":"Strict adherence to ISO 9001:2015, RICS, and AACEI international standards.","badgeText":"GOVERNANCE & STANDARDS"},{"id":"cta","label":"Request RFQ Proposal Banner","enabled":true,"title":"COMMISSION AN INDEPENDENT COMMERCIAL AUDIT","subtitle":"Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.","badgeText":"EXECUTIVE ADVISORY","ctaText":"REQUEST RFQ PROPOSAL","ctaLink":"contact"},{"id":"faqs","label":"Frequently Asked Technical Questions","enabled":true,"title":"FREQUENTLY ASKED TECHNICAL QUESTIONS","subtitle":"Everything you need to know about our engagement terms, FIDIC contracts, and rate matrices.","badgeText":"FAQ"},{"id":"contact","label":"Contact & Offices","enabled":true,"title":"SHARJAH AIRPORT INTERNATIONAL FREE ZONE HQ","subtitle":"Sharjah: +971 6 557 3924 • India: +91 89714 82255 • WhatsApp: +91 8105233700 • Email: info@tcconsultancy.in","badgeText":"OPERATIONS"}]'),
('page_about_content', '{"headline":"ADDING VALUE THROUGH PROFESSIONAL INTEGRITY","introText":"TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm fulfilling client needs in a timely and efficient manner across the GCC region.","directorExperienceYears":"30","directorBio":"Our Directors have a combined experience of 30 years, which has enriched their knowledge and expertise in the field of construction and infrastructure. Our objective is to earn and establish the trust and goodwill of every patron in order to embark on a long-lasting and mutually beneficial professional relationship with them.","pillar1Title":"Precision & Rigor","pillar1Desc":"Uncompromising adherence to detailed bills of quantities, engineering tolerances, and accurate statutory compliance.","pillar2Title":"Commercial Transparency","pillar2Desc":"Independent cost governance following RICS standards, protecting client investments against inflated variations.","pillar3Title":"Sustainable Engineering","pillar3Desc":"Energy-efficient MEP systems and environmentally conscious structural designs built for Gulf climate realities."}'),
('page_about_team', '[{"id":"team-1","name":"Eng. Tariq Al-Mansoor","role":"Managing Director & Chartered Surveyor","credentials":"BSc Civil Eng., MRICS, Chartered Project Professional","bio":"Over 28 years directing multidisciplinary engineering teams across GCC megaprojects, specialized in FIDIC contract arbitration and commercial feasibility.","image":"","enabled":true},{"id":"team-2","name":"Simon K. Davies","role":"Head of Commercial Management & QS","credentials":"BSc (Hons) Quantity Surveying, MRICS, AACEI","bio":"Chartered quantity surveyor with extensive track record in high-rise towers, marine structures, and independent final account reconciliation.","image":"","enabled":true},{"id":"team-3","name":"Arch. Noha El-Sayed","role":"Chief Architect & Design Lead","credentials":"MArch, RIBA, Certified Sustainable Design Professional","bio":"Lead architect specializing in pre-design spatial programming, statutory municipality approvals, and climate-responsive commercial designs.","image":"","enabled":true},{"id":"team-4","name":"Dr. Farooq Hassan","role":"Principal Structural & Geotechnical Engineer","credentials":"PhD Structural Mechanics, CEng, FICE","bio":"Forensic structural engineering specialist advising on deep marine diaphragm walls, high-rise wind engineering, and seismic risk mitigation.","image":"","enabled":true}]'),
('page_services_list', '[{"id":"design","slug":"design-consultancy","title":"Design Consultancy — Architectural & MEP Works","shortDesc":"Comprehensive architectural, structural, and electro-mechanical engineering from initial brief to building permit and construction closeout.","iconName":"Building2","enabled":true,"stages":[{"title":"Stage 1: Pre-Design & Feasibility","description":"Site context analysis, zoning regulations, and statutory preliminary authority review.","points":["Topographic & boundary analysis","Authority zoning by-laws verification","Client design brief consolidation"]},{"title":"Stage 2: Schematic Design","description":"Translating the brief into functional spatial layouts and primary structural grids.","points":["Architectural floor layouts","Preliminary structural sizing","MEP load estimations"]},{"title":"Stage 3: Detailed Engineering Design","description":"Full calculation reports, coordinated MEP schematics, and municipality submission sets.","points":["Structural calculation notes","HVAC, electrical, plumbing calculations","Statutory permit dossiers"]}]},{"id":"project","slug":"project-management","title":"Project Management — On-Site Governance & Oversight","shortDesc":"Independent client representation ensuring contractors adhere strictly to program, quality specifications, and safety guidelines.","iconName":"Compass","enabled":true,"stages":[{"title":"Stage 1: Mobilization & Project Baseline","description":"Reviewing contractor work method statements, baseline Primavera schedule, and inspection test plans (ITP).","points":["Logistics plan approval","Baseline schedule validation","QA/QC procedures establishment"]},{"title":"Stage 2: Execution Supervision","description":"Daily resident engineering inspection, witnessing laboratory concrete tests, and weekly site progress coordination.","points":["Inspection of works requests (WIR)","Progress measurement & milestone audits","Site safety inspections"]},{"title":"Stage 3: Testing, Commissioning & Handover","description":"Supervising integrated MEP testing, snags resolution, municipality completion certificates, and final handover.","points":["Snag list compilation & verification","Authority final inspections","As-built drawing validation"]}]},{"id":"commercial","slug":"commercial-management","title":"Commercial Management — Quantity Surveying & FIDIC","shortDesc":"RICS-standard cost forecasting, detailed bills of quantities, contractor claim prevention, and final account reconciliation.","iconName":"Calculator","enabled":true,"stages":[{"title":"Stage 1: Feasibility & Budget Benchmark","description":"Square-meter rate benchmarks, elemental cost plans, and value engineering recommendations.","points":["Budget modeling","Material alternative cost studies","Procurement strategy advisory"]},{"title":"Stage 2: Tender Documentation & Procurement","description":"Production of accurate POMI/CESMM bills of quantities, contract conditions preparation, and contractor bid analysis.","points":["Detailed quantity takeoff","Tender evaluation reports","Letter of acceptance preparation"]},{"title":"Stage 3: Post-Contract Cost Administration","description":"Monthly contractor payment valuations, variation pricing, cash-flow monitoring, and final account closeout.","points":["Monthly interim valuations","Contractor variation assessments","Final account negotiation & closeout"]}]},{"id":"structural-mep","slug":"structural-mep","title":"Structural & MEP","shortDesc":"Detailed structural drawings, power distribution, life-safety, HVAC, and statutory approval.","iconName":"Zap","enabled":true,"stages":[{"title":"Stage 1: Structural Engineering & Seismic Analysis","description":"Comprehensive structural modeling, foundation engineering, and reinforcement detailing built to international and UAE municipal codes.","points":["3D finite-element structural analysis for wind, gravity, and seismic loading","Geotechnical coordination, piling layouts, and deep substructure design","Reinforced concrete and structural steel fabrication drawings & BBS review","Authority structural calculation dossiers and peer review compliance"]},{"title":"Stage 2: Mechanical, HVAC & Plumbing Systems","description":"Energy-efficient building services engineered for GCC climatic loads and lifecycle maintainability.","points":["Thermal cooling load calculations, chilled water plants, and district cooling integration","Domestic water supply, drainage, stormwater, and pumping station engineering","Fire-fighting, sprinkler hydraulics, and smoke extraction design","BIM-coordinated MEP routing eliminating structural and ceiling clashes"]},{"title":"Stage 3: Electrical Power, ELV & Statutory Approvals","description":"Reliable power distribution, life-safety instrumentation, and full utility authority endorsements.","points":["HV/LV load schedules, transformer & substation sizing, and backup power design","Lighting, earthing, lightning protection, BMS, and ELV security networks","End-to-end NOC submissions with DEWA, SEWA, ADDC, Etisalat, and Civil Defence","Site technical reviews during MEP installation, testing, and commissioning"]}]},{"id":"tpi-services","slug":"tpi-services","title":"Sustainability & TPI Services","shortDesc":"Your reliable partner for Third Party Inspection services for Mechanical, Civil & MEP.","iconName":"ShieldCheck","enabled":true,"stages":[{"title":"Stage 1: Mechanical Third Party Inspection (TPI)","description":"Independent vendor surveillance, factory acceptance testing, and statutory code compliance for critical mechanical assets.","points":["Factory Acceptance Testing (FAT) witnessing for pumps, chillers, vessels, and valves","Welding procedure qualification (WPS/PQR), NDT review, and hydrostatic test witnessing","Compliance verification against ASME, API, ASTM, ISO, and project specifications","Pre-shipment inspection, material traceability audits, and Inspection Release Notes (IRN)"]},{"title":"Stage 2: Civil & Structural Third Party Inspection","description":"Impartial on-site and laboratory verification ensuring structural integrity, workmanship quality, and material compliance.","points":["Independent audits of piling, foundations, rebar placement, and concrete batching plants","Witnessing of cube crushing, steel tensile testing, soil compaction, and waterproofing tests","Structural steel fabrication shop inspection, coating thickness, and bolt-torque verification","Non-Conformance Report (NCR) tracking, root-cause validation, and closeout sign-off"]},{"title":"Stage 3: MEP Inspection, Testing & Commissioning Audits","description":"End-to-end independent verification of electrical, HVAC, plumbing, and fire-safety installations prior to handover.","points":["Witnessing of HV/LV switchgear, transformer, busbar, and standby generator testing","HVAC Testing, Adjusting & Balancing (TAB), duct leakage, and chilled-water flushing checks","Fire alarm, firefighting, and life-safety readiness audits for Civil Defence compliance","Comprehensive Third Party Inspection certificates and sustainability/energy audit dossiers"]}]},{"id":"mechanical-trading","slug":"mechanical-equipments-spares","title":"Trading of Mechanical Equipments & Spares","shortDesc":"Trusted sourcing and supply of certified industrial mechanical equipment, rotating machinery, valves, HVAC assemblies, and genuine OEM spare parts across the GCC.","iconName":"Wrench","enabled":true,"stages":[{"title":"Stage 1: Technical Sourcing & OEM Specification Alignment","description":"Engineering-led procurement matching plant datasheets with certified global manufacturers and approved vendor lists.","points":["Technical datasheet validation and material-grade verification by mechanical engineers","Direct sourcing from approved European, US, Japanese, and regional OEM manufacturers","Cross-referencing legacy or discontinued part numbers to certified OEM equivalents","Transparent technical-commercial proposals with guaranteed lead-time schedules"]},{"title":"Stage 2: Industrial Mechanical Equipments & Critical Spares Supply","description":"Comprehensive supply portfolio supporting oil & gas, utilities, district cooling, marine, and commercial infrastructure.","points":["Centrifugal & positive-displacement pumps, industrial compressors, and blowers","Process valves (gate, globe, ball, butterfly, PRV), pneumatic & electric actuators","HVAC chillers, AHU/FCU assemblies, heat exchangers, cooling towers, and motors","Genuine OEM spare parts: mechanical seals, bearings, impellers, gaskets, belts, and filters"]},{"title":"Stage 3: Quality Documentation, Logistics & After-Sales Support","description":"End-to-end delivery control with full material traceability, inspection certification, and reliable spare-parts continuity.","points":["Complete documentation dossiers: Mill Test Certificates (EN 10204 3.1), COO, and test reports","Pre-shipment quality checks, export-grade packaging, and UAE/GCC customs clearance","Scheduled delivery tracking directly to project sites, warehouses, and free-zone facilities","Manufacturer warranty coordination and recurring preventive-maintenance spares stocking"]}]}]'),
('page_faqs', '[{"id":"faq-1","category":"contracts","categoryLabel":"Contracts & FIDIC","question":"Which standard forms of building contracts does TC Consultancy administer?","answer":"TC Consultancy specializes in the administration of the complete FIDIC Suite of Contracts as well as local government standard conditions across the UAE, Saudi Arabia, and Qatar. Our chartered MRICS surveyors routinely act as The Engineer or Employer Representative.","enabled":true,"points":["FIDIC Red Book (Conditions of Contract for Construction)","FIDIC Yellow Book (Plant & Design-Build Contracts)","FIDIC White Book (Client / Consultant Model Services Agreement)","UAE Ministry of Infrastructure & Sharjah Public Works bespoke contracts"]},{"id":"faq-2","category":"cost","categoryLabel":"Cost & Estimating","question":"How are professional fee proposals structured for engineering & QS services?","answer":"Fee arrangements are transparent and determined through our standardized engineering rate matrix. Proposals depend on built-up area (sq. ft.), complexity, and engagement duration.","enabled":true,"points":["Percentage of Estimated Construction Cost (standard for multi-year capital developments)","Lump-Sum Fixed Deliverables (ideal for Concept BoQ, Tender Documentation, and Feasibility)","Monthly Retainer / Interim Valuations (suited for on-site Resident Supervision and QA/QC inspection)","Clients can calculate preliminary fee projections instantly using our online RFQ calculator"]},{"id":"faq-3","category":"compliance","categoryLabel":"Authority Approvals","question":"Is TC Consultancy accredited with UAE government authorities and Civil Defence?","answer":"Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.","enabled":true},{"id":"faq-4","category":"supervision","categoryLabel":"Site Supervision","question":"What site governance and QA/QC protocols are implemented during construction?","answer":"Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).","enabled":true}]'),
('page_clients', '[{"id":"c-1","name":"HH The Ruler''s Office, Sharjah","sector":"Government & Authorities","logoPlaceholder":"SHJ-GOV","logoUrl":"/images/clients/sharjah-gov.svg","projectsCount":6,"country":"UAE","enabled":true},{"id":"c-2","name":"Dubai Electricity Water Authority (DEWA)","sector":"Government & Authorities","logoPlaceholder":"DEWA","logoUrl":"/images/clients/dewa.png","projectsCount":4,"country":"UAE","enabled":true},{"id":"c-3","name":"Department of Transport, Abu Dhabi","sector":"Government & Authorities","logoPlaceholder":"DoT","logoUrl":"/images/clients/dmt.svg","projectsCount":3,"country":"UAE","enabled":true},{"id":"c-4","name":"Ministry of Labour, UAE","sector":"Government & Authorities","logoPlaceholder":"MoL","logoUrl":"/images/clients/mohre.svg","projectsCount":2,"country":"UAE","enabled":true},{"id":"c-5","name":"Ministry of Foreign Affairs (MOFA)","sector":"Government & Authorities","logoPlaceholder":"MOFA","logoUrl":"/images/clients/mofa.png","projectsCount":2,"country":"UAE","enabled":true},{"id":"c-6","name":"Hamriya Free Zone Authority (HFZA)","sector":"Government & Authorities","logoPlaceholder":"HFZA","logoUrl":"/images/clients/hfza.svg","projectsCount":3,"country":"UAE","enabled":true},{"id":"c-7","name":"Kuwait University","sector":"Education","logoPlaceholder":"KUWAIT-U","logoUrl":"/images/clients/kuwait-university.png","projectsCount":2,"country":"Kuwait","enabled":true},{"id":"c-9","name":"Katara Hospitality","sector":"Hospitality","logoPlaceholder":"KATARA","logoUrl":"/images/clients/katara-hospitality.png","projectsCount":3,"country":"Qatar","enabled":true},{"id":"c-11","name":"GASCO (Abu Dhabi Gas Industries)","sector":"Industrial & Energy","logoPlaceholder":"GASCO","logoUrl":"/images/clients/gasco-adnoc.svg","projectsCount":4,"country":"UAE","enabled":true},{"id":"c-15","name":"Sheffield Real Estate","sector":"Real Estate & Development","logoPlaceholder":"SHEFFIELD","logoUrl":"/images/clients/sheffield-real-estate.svg","projectsCount":1,"country":"UAE","enabled":true},{"id":"c-16","name":"Dubai Sports City","sector":"Real Estate & Development","logoPlaceholder":"DSC","logoUrl":"/images/clients/dubai-sports-city.svg","projectsCount":2,"country":"UAE","enabled":true},{"id":"c-17","name":"Miven Depa Contracting LLC","sector":"Real Estate & Development","logoPlaceholder":"DEPA","logoUrl":"/images/clients/depa-group.png","projectsCount":5,"country":"UAE","enabled":true}]'),
('page_careers_jobs', '[{"id":"job-1","title":"Senior Quantity Surveyor (MRICS)","department":"Commercial & Cost Advisory","location":"Sharjah HQ (SAIF Zone)","type":"Full-time","experience":"8+ Years","status":"open","enabled":true,"description":"Chartered surveyor to oversee FIDIC pre-contract BOQ preparation, variation pricing, and monthly contractor valuation certificates."},{"id":"job-2","title":"Principal Structural Engineer (PE / CEng)","department":"Civil & Structural Engineering","location":"Sharjah HQ / Dubai Site Desk","type":"Full-time","experience":"10+ Years","status":"open","enabled":true,"description":"Senior structural engineer experienced in high-rise concrete structures, post-tensioned slabs, and deep foundation systems in the GCC."},{"id":"job-3","title":"Senior MEP Design Consultant","department":"Electro-Mechanical Engineering","location":"Sharjah HQ","type":"Full-time","experience":"7+ Years","status":"open","enabled":true,"description":"Lead engineer for HVAC, life-safety, power distribution, and utility authority approvals (SEWA, DEWA, ADDC)."}]'),
('social_links_config', '[{"id":"social-linkedin","platform":"linkedin","label":"LinkedIn","url":"https://www.linkedin.com","enabled":true,"showInFooter":true,"showInContact":true},{"id":"social-whatsapp","platform":"whatsapp","label":"WhatsApp (+91 8105233700)","url":"https://wa.me/918105233700?text=Hello%20TC%20Consultancy,%20I%20would%20like%20to%20inquire%20about%20your%20engineering%20consultancy%20services.","enabled":true,"showInFooter":true,"showInContact":true,"showFloating":true},{"id":"social-twitter","platform":"twitter","label":"X (Twitter)","url":"https://x.com","enabled":true,"showInFooter":true,"showInContact":false},{"id":"social-facebook","platform":"facebook","label":"Facebook","url":"https://www.facebook.com","enabled":true,"showInFooter":true,"showInContact":false},{"id":"social-instagram","platform":"instagram","label":"Instagram","url":"https://www.instagram.com","enabled":true,"showInFooter":true,"showInContact":false},{"id":"social-youtube","platform":"youtube","label":"YouTube","url":"https://www.youtube.com","enabled":true,"showInFooter":true,"showInContact":false}]'),
('navigation_config', '[{"id":"nav-home","label":"Home","path":"/","page":"home","isExternal":false,"isVisible":true,"order":1},{"id":"nav-about","label":"About Us","path":"/about","page":"about","isExternal":false,"isVisible":true,"order":2},{"id":"nav-services","label":"Services","path":"/services","page":"services","isExternal":false,"isVisible":true,"order":3},{"id":"nav-projects","label":"Projects","path":"/projects","page":"projects","isExternal":false,"isVisible":true,"order":4},{"id":"nav-clients","label":"Clients","path":"/clients","page":"clients","isExternal":false,"isVisible":true,"order":5},{"id":"nav-careers","label":"Careers","path":"/careers","page":"careers","isExternal":false,"isVisible":true,"order":6},{"id":"nav-blog","label":"Bulletin","path":"/blog","page":"blog","isExternal":false,"isVisible":true,"order":7},{"id":"nav-contact","label":"Contact","path":"/contact","page":"contact","isExternal":false,"isVisible":true,"order":8}]'),
('footer_config', '{"blurb":"TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm established in 1999 at Sharjah Airport International Free Zone (SAIF Zone), UAE. Specializing in Cost Advice, Quantity Surveying, Pre-Design Feasibility, TPI Services, Mechanical Trading, and FIDIC Contract Governance.","columns":[{"title":"Core Disciplines","links":[{"label":"Design Consultancy","url":"/services"},{"label":"Project Management","url":"/services"},{"label":"Commercial Management","url":"/services"},{"label":"Structural & MEP","url":"/services"},{"label":"Sustainability & TPI Services","url":"/services"},{"label":"Trading of Mechanical Equipments & Spares","url":"/services"}]},{"title":"Corporate","links":[{"label":"About Our Heritage","url":"/about"},{"label":"Delivered Projects","url":"/projects"},{"label":"Institutional Clients","url":"/clients"},{"label":"Engineering Bulletin","url":"/blog"},{"label":"Careers & Opportunities","url":"/careers"}]},{"title":"Sharjah HQ & India","links":[{"label":"SAIF Zone, P.O. Box 7970","url":"/contact"},{"label":"Sharjah: +971 6 557 3924","url":"tel:+97165573924"},{"label":"India: +91 89714 82255","url":"tel:+918971482255"},{"label":"WhatsApp: +91 8105233700","url":"https://wa.me/918105233700"},{"label":"Email: info@tcconsultancy.in","url":"mailto:info@tcconsultancy.in"}]}],"copyright":"© 2026 TC Consultancy FZC. All rights reserved. Registered in Sharjah Airport International Free Zone, UAE."}');

-- ------------------------------------------------------------------------------
-- 3. Table structure for `projects`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `service` VARCHAR(128) NOT NULL,
  `client` VARCHAR(255) NOT NULL,
  `consultant` VARCHAR(255) NOT NULL,
  `project_value` VARCHAR(64) NOT NULL,
  `location` VARCHAR(128) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'completed',
  `image` TEXT NOT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `coordinates` TEXT NULL,
  `year` VARCHAR(16) NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `projects` (`id`, `name`, `service`, `client`, `consultant`, `project_value`, `location`, `category`, `status`, `image`, `is_featured`, `is_enabled`, `coordinates`, `year`, `description`) VALUES
('proj-1', '101 Marina, Dubai', 'Cost Advice', 'Sheffield Real Estate', 'National Engineering Bureau', 'AED 459,000,000', 'Dubai, UAE', 'Real Estate & Development', 'completed', '/images/projects/101-marina-dubai.jpg', 1, 1, '{"x": 74, "y": 38, "label": "Dubai Marina"}', '2021', 'Towering supertall skyscraper requiring comprehensive bill of quantities, structural cost modeling, and contractor valuation verification.'),
('proj-2', 'Sharjah Maritime Museum', 'Cost Consultancy', 'HH The Ruler''s Office, Sharjah', 'AECOM (Cansult Maunsell Limited)', 'AED 69,000,000', 'Al Khan, Sharjah', 'Government', 'completed', '/images/projects/sharjah-maritime-museum.jpg', 1, 1, '{"x": 79, "y": 34, "label": "Sharjah Waterfront"}', '2019', 'Prestige maritime cultural landmark constructed with climate-controlled exhibition halls, heavy marine waterproofing, and detailed heritage finishing works.'),
('proj-3', 'Sabah Al-Salem University City, Kuwait University', 'Cost Advice', 'Kuwait University', 'Cambridge Seven Associates & Gulf Consultant', 'AED 950,000,000', 'Shadadiyah, Kuwait', 'Education', 'completed', '/images/projects/sabah-al-salem-university.jpg', 1, 1, '{"x": 26, "y": 22, "label": "Kuwait City"}', '2022', 'Mega educational campus complex spanning university faculties, auditoriums, and administrative headquarters.'),
('proj-4', 'DEWA Utility & Substation Expansion, Ruwaiyah', 'Cost Advice & MEP Review', 'Dubai Electricity Water Authority (DEWA)', 'ARENC', 'AED 128,000,000', 'Al Ruwaiyah, Dubai', 'Industrial', 'completed', '/images/projects/dewa-ruwaiyah-substation.jpg', 1, 1, '{"x": 78, "y": 37, "label": "Al Ruwaiyah"}', '2022', 'Strategic power grid utility facility and clean energy substation infrastructure with rigorous FIDIC cost control.'),
('proj-5', 'Dubai Sports City R-10 Towers', 'Cost Advice', 'Dubai Sports City', 'Arif & Bintoak Consultant Architects & Engineers', 'AED 500,000,000', 'Dubai, UAE', 'Commercial', 'completed', '/images/projects/dubai-sports-city-r10.jpg', 0, 1, '{"x": 76, "y": 40, "label": "Sports City"}', '2020', 'Twin high-rise residential and sports commercial development with value engineering on MEP packages.'),
('proj-6', 'Ferrari World, Yas Island, Abu Dhabi', 'Cost Consultancy', 'Miven Depa Contracting LLC', 'JRA Rosser, Aldar', 'AED 50,000,000', 'Abu Dhabi, UAE', 'Hospitality', 'completed', '/images/projects/ferrari-world-abu-dhabi.jpg', 0, 1, '{"x": 62, "y": 48, "label": "Yas Island"}', '2020', 'Signature theme park attraction fit-out, MEP integration, and rigorous procurement cost reconciliation.'),
('proj-7', 'Doha Marriott Gulf Hotel & Katara Precinct', 'Structural Consultancy', 'Katara Hospitality', 'TC Consultancy WLL', 'AED 85,000,000', 'Doha, Qatar', 'Hospitality', 'completed', '/images/projects/doha-marriott-katara.jpg', 0, 1, '{"x": 48, "y": 44, "label": "Doha Corniche"}', '2021', 'Landmark hospitality structural rehabilitation, coastal concrete protection, and commercial cost management.'),
('proj-8', 'University of Sharjah — Teaching Hospital', 'Cost Consultancy', 'HH The Ruler''s Office, Sharjah', 'AECOM (Cansult Maunsell Limited)', 'AED 460,000,000', 'University City, Sharjah', 'Education', 'completed', '/images/projects/university-hospital-sharjah.jpg', 0, 1, '{"x": 81, "y": 36, "label": "University City"}', '2020', 'Tertiary academic medical center with specialized clinical MEP systems, cleanrooms, and lifecycle cost auditing.'),
('proj-9', 'Yahsat Satellite Ground Station, Abu Dhabi', 'Cost Management', 'Yahsat Satellite Communications', 'Alturath Engineering Consultants', 'AED 400,000,000', 'Al Falah, Abu Dhabi', 'Industrial', 'completed', '/images/projects/yahsat-ground-station.jpg', 0, 1, '{"x": 63, "y": 49, "label": "Al Falah"}', '2021', 'Mission-critical satellite teleport facility requiring redundant power substations and high-security civil infrastructure.'),
('proj-10', 'Arcapita Bahrain Bay Headquarters', 'Cost Consultancy', 'Miven Depa Contracting LLC', 'Somerville & Partners', 'AED 150,000,000', 'Manama, Bahrain', 'Commercial', 'completed', '/images/projects/arcapita-bahrain-bay.jpg', 0, 1, '{"x": 38, "y": 35, "label": "Bahrain Bay"}', '2019', 'Waterfront financial headquarters with custom architectural curtain-wall packages and interior fit-out cost control.'),
('proj-11', 'UAE Embassy Complex, Doha', 'Cost Advice', 'Ministry of Foreign Affairs (MOFA)', 'X-Architects', 'AED 62,000,000', 'Diplomatic Area, Doha, Qatar', 'Government', 'completed', '/images/projects/uae-embassy-doha.jpg', 0, 1, '{"x": 50, "y": 44, "label": "Diplomatic Quarter"}', '2022', 'Diplomatic mission headquarters built to high security and architectural travertine stone specifications.'),
('proj-12', 'GASCO Training & Operations Hub, Bab Habshan', 'Cost Advice', 'GASCO (Abu Dhabi Gas Industries)', 'EHAF Consulting Engineers', 'AED 50,000,000', 'Habshan, Abu Dhabi', 'Industrial', 'completed', '/images/projects/gasco-adnoc-hq.jpg', 0, 1, '{"x": 55, "y": 58, "label": "Bab Habshan"}', '2021', 'Industrial energy training center and operations facility engineered to strict ADNOC/GASCO HSE standards.');

-- ------------------------------------------------------------------------------
-- 4. Table structure for `blog_posts`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `blog_posts`;
CREATE TABLE `blog_posts` (
  `id` VARCHAR(64) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `excerpt` TEXT NOT NULL,
  `body` LONGTEXT NOT NULL,
  `cover_image` TEXT NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `tags` TEXT NOT NULL,
  `author_name` VARCHAR(128) NOT NULL,
  `author_role` VARCHAR(128) NOT NULL,
  `author_avatar` TEXT NOT NULL,
  `contributor_email` VARCHAR(128) NULL,
  `moderation_feedback` TEXT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'published',
  `read_time` INT NOT NULL DEFAULT 4,
  `published_at` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `blog_posts` (`id`, `title`, `slug`, `excerpt`, `body`, `cover_image`, `category`, `tags`, `author_name`, `author_role`, `author_avatar`, `status`, `read_time`, `published_at`) VALUES
('post-1', 'How Value Engineering Saves Clients Millions Without Compromising Quality', 'value-engineering-saves-millions-gcc', 'Strategic commercial management goes beyond cutting costs; it re-engineers specifications to deliver equal performance at optimized capital expenditures.', 'Value engineering is frequently misunderstood in the GCC construction industry as a blunt instrument to trim budgets when initial contractor bids exceed developer feasibility. At TC Consultancy, we practice value engineering as a proactive, multi-disciplinary methodology deployed during the earliest schematic design stages.', '/images/hero-dubai-skyline.jpg', 'COMMERCIAL MANAGEMENT', 'Value Engineering,Cost Control,FIDIC,GCC Construction', 'Eng. Tariq Al-Mansoor', 'Managing Director & Chartered Surveyor', '', 'published', 6, '2026-02-18'),
('post-2', 'The Role of the Chartered Quantity Surveyor in GCC Megaprojects', 'role-quantity-surveyor-gcc-construction', 'Why independent RICS-aligned cost advice and unambiguous POMI/CESMM bills of quantities form the bedrock of project predictability.', 'The modern construction landscape across the UAE, Saudi Arabia, Kuwait, and Qatar demands rigorous financial governance. An independent chartered quantity surveyor safeguards employer capital through clear tender baselines, impartial monthly interim payment certifications, and structured variation pricing under FIDIC contracts.', '/images/project-marina-tower.jpg', 'COST CONSULTANCY', 'Quantity Surveying,RICS,Tenders,Contract Administration', 'Simon K. Davies, MRICS', 'Head of Commercial Management', '', 'published', 5, '2026-01-24'),
('post-3', 'Engineering Clean Energy & Utility Infrastructure Across the Arabian Gulf', 'engineering-clean-energy-utility-infrastructure-gcc', 'Balancing desert thermal resilience, substation reliability, and long-term OPEX modeling in regional power and industrial developments.', 'Utility-scale solar arrays, high-voltage substations, and industrial hubs across the Gulf face extreme ambient temperatures and fine dust ingress. Integrating lifecycle MEP engineering and independent procurement audits during pre-contract stages ensures reliable grid delivery on schedule and within budget.', '/images/hero-clean-energy.jpg', 'PROJECT MANAGEMENT', 'Clean Energy,Utility Infrastructure,MEP,ISO 9001', 'Dr. Farooq Hassan', 'Principal Structural & Infrastructure Engineer', '', 'published', 5, '2025-12-12');

-- ------------------------------------------------------------------------------
-- 5. Table structure for `chat_tags`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `chat_tags`;
CREATE TABLE `chat_tags` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(128) NOT NULL,
  `label` VARCHAR(128) NOT NULL,
  `slug` VARCHAR(128) NOT NULL UNIQUE,
  `color` VARCHAR(32) NOT NULL DEFAULT '#3B82F6',
  `description` TEXT NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `usage_count` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chat_tags` (`id`, `name`, `label`, `slug`, `color`, `description`, `is_system`, `usage_count`) VALUES
('tag-1', 'Bulk RFQ', 'Bulk RFQ', 'bulk-rfq', '#3B82F6', 'High volume commercial quotation inquiries', 1, 14),
('tag-2', 'Design Consultancy', 'Design Consultancy', 'design-consultancy', '#10B981', 'Architectural, Structural, MEP design requests', 1, 22),
('tag-3', 'Project Management', 'Project Management', 'project-management', '#8B5CF6', 'Site oversight, technical briefs, contractor management', 1, 18),
('tag-4', 'Commercial Management', 'Commercial Management', 'commercial-management', '#06B6D4', 'Cost control, variation valuation, tender BOQ', 1, 19),
('tag-5', 'Quantity Surveying', 'Quantity Surveying', 'quantity-surveying', '#EC4899', 'Detailed BOQs, payment certificates, final accounts', 1, 12),
('tag-6', 'Urgent', 'Urgent', 'urgent', '#EF4444', 'Requires immediate 1-hour response SLA', 1, 7),
('tag-7', 'VIP Client', 'VIP Client', 'vip-client', '#F59E0B', 'Strategic developers and governmental authorities', 1, 9),
('tag-8', 'Government Tender', 'Government Tender', 'government-tender', '#6366F1', 'Federal and municipal public procurement inquiries', 1, 11),
('tag-9', 'New Lead', 'New Lead', 'new-lead', '#14B8A6', 'First-time prospect inquiring through portal', 1, 31);

-- ------------------------------------------------------------------------------
-- 6. Table structure for `chat_sessions`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `chat_sessions`;
CREATE TABLE `chat_sessions` (
  `id` VARCHAR(64) PRIMARY KEY,
  `contact_identifier` VARCHAR(128) NULL,
  `customer_name` VARCHAR(128) NOT NULL,
  `customer_email` VARCHAR(128) NOT NULL,
  `customer_company` VARCHAR(128) NULL,
  `customer_country` VARCHAR(64) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'waiting_agent',
  `priority` VARCHAR(32) NOT NULL DEFAULT 'normal',
  `tags` TEXT NULL,
  `admin_notes` TEXT NULL,
  `assigned_agent` VARCHAR(128) NOT NULL DEFAULT 'Unassigned',
  `last_message_text` TEXT NULL,
  `last_message_time` VARCHAR(64) NULL,
  `unread_admin_count` INT NOT NULL DEFAULT 0,
  `unread_customer_count` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chat_sessions` (`id`, `contact_identifier`, `customer_name`, `customer_email`, `customer_company`, `customer_country`, `status`, `priority`, `tags`, `admin_notes`, `assigned_agent`, `last_message_text`, `last_message_time`, `unread_admin_count`, `unread_customer_count`) VALUES
('session-101', 'ahmed.mansoori@aldar-partner.ae', 'Eng. Ahmed Al-Mansoori', 'ahmed.mansoori@aldar-partner.ae', 'Apex Developments LLC', 'UAE', 'waiting_agent', 'urgent', '["Bulk RFQ", "Design Consultancy", "VIP Client", "Urgent"]', 'High-value prospect interested in full schematic MEP and QS for 42-storey tower in Al Reem Island.', 'Simon Davies (QS Lead)', 'Can you please review the attached structural brief and provide estimated timeline for BOQ preparation?', '10 mins ago', 2, 0);

-- ------------------------------------------------------------------------------
-- 7. Table structure for `chat_messages`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `chat_messages`;
CREATE TABLE `chat_messages` (
  `id` VARCHAR(64) PRIMARY KEY,
  `session_id` VARCHAR(64) NOT NULL,
  `sender` VARCHAR(32) NOT NULL,
  `sender_name` VARCHAR(128) NOT NULL,
  `message` TEXT NOT NULL,
  `timestamp` VARCHAR(64) NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_session` (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chat_messages` (`id`, `session_id`, `sender`, `sender_name`, `message`, `timestamp`, `is_read`) VALUES
('m-1', 'session-101', 'customer', 'Eng. Ahmed Al-Mansoori', 'Hello TC Consultancy team. We have a mixed-use hospitality project in Abu Dhabi requiring comprehensive cost advisory.', '09:05 AM', 1),
('m-2', 'session-101', 'system', 'TC Desk Bot', 'Thank you for reaching TC Consultancy. Our engineering desk in Sharjah has logged your inquiry.', '09:06 AM', 1),
('m-3', 'session-101', 'customer', 'Eng. Ahmed Al-Mansoori', 'Can you please review the attached structural brief and provide estimated timeline for BOQ preparation?', '09:18 AM', 0);

-- ------------------------------------------------------------------------------
-- 7b. Table structure for `chat_verification_tokens` (Secure Chat Continuation)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `chat_verification_tokens`;
CREATE TABLE `chat_verification_tokens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(64) NOT NULL,
  `contact_identifier` VARCHAR(128) NOT NULL,
  `token_code` VARCHAR(16) NOT NULL,
  `is_used` TINYINT(1) NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_verify` (`contact_identifier`, `token_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. Table structure for `quotations` (RFQs & Enquiries)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `quotations`;
CREATE TABLE `quotations` (
  `id` VARCHAR(64) PRIMARY KEY,
  `rfq_number` VARCHAR(64) NOT NULL UNIQUE,
  `customer_name` VARCHAR(128) NOT NULL,
  `company_name` VARCHAR(128) NULL,
  `email` VARCHAR(128) NOT NULL,
  `phone` VARCHAR(64) NULL,
  `project_title` VARCHAR(255) NOT NULL,
  `project_location` VARCHAR(128) NULL,
  `sector` VARCHAR(64) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'Pending',
  `date_issued` DATE NOT NULL,
  `valid_until` DATE NOT NULL,
  `items_json` LONGTEXT NULL,
  `subtotal_aed` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `discount_percent` DECIMAL(5,2) NOT NULL DEFAULT 0,
  `vat_percent` DECIMAL(5,2) NOT NULL DEFAULT 5,
  `total_aed` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `quotations` (`id`, `rfq_number`, `customer_name`, `company_name`, `email`, `phone`, `project_title`, `project_location`, `sector`, `status`, `date_issued`, `valid_until`, `items_json`, `subtotal_aed`, `discount_percent`, `vat_percent`, `total_aed`, `notes`) VALUES
('rfq-2026-001', 'TCC-RFQ-2026-084', 'Eng. Humaid Al-Zaabi', 'Gulf Horizon Properties LLC', 'humaid@gulfhorizon.ae', '+971 50 448 9201', 'Marina Pearl Residential Towers (G+32)', 'Dubai Marina, Plot 392', 'Real Estate & Development', 'Quoted', '2026-03-05', '2026-04-05', '[{"id":"item-1","service":"Design Consultancy","description":"Architectural & MEP Detailed Design","unit":"Lump Sum","quantity":1,"unitRateAED":185000,"amountAED":185000},{"id":"item-2","service":"Commercial Management","description":"Preparation of Tender BOQ (FIDIC Red Book)","unit":"Package","quantity":1,"unitRateAED":95000,"amountAED":95000}]', 280000, 5, 5, 279300, 'Includes full POMI Bill of Quantities and interim valuation visits.');

-- ------------------------------------------------------------------------------
-- 9. Table structure for `contact_messages`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `contact_messages`;
CREATE TABLE `contact_messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(128) NOT NULL,
  `email` VARCHAR(128) NOT NULL,
  `company` VARCHAR(128) NULL,
  `phone` VARCHAR(64) NULL,
  `subject` VARCHAR(128) NOT NULL DEFAULT 'General Engineering Inquiry',
  `message` TEXT NOT NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` TEXT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'unread',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 10. Table structure for `media` (100% SQL Image Storage via LONGBLOB)
-- Uploaded images & logos are stored directly in MySQL `file_data` and served
-- publicly via `/api/media.php?id=<id>` for full SQL portability.
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `media`;
CREATE TABLE `media` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `filename` VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(64) NOT NULL,
  `file_size` INT NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
  `file_data` LONGBLOB NULL,
  `uploaded_by` VARCHAR(64) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 11. Table structure for `audit_logs`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `action` VARCHAR(128) NOT NULL,
  `details` TEXT NULL,
  `username` VARCHAR(64) NULL,
  `ip_address` VARCHAR(45) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `audit_logs` (`action`, `details`, `username`, `ip_address`) VALUES
('DATABASE_INITIALIZED', 'Initial database schema imported for TC Consultancy FZC', 'system', '127.0.0.1');

SET FOREIGN_KEY_CHECKS = 1;
