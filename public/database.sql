-- ==============================================================================
-- TC CONSULTANCY FZC — HOSTINGER BUSINESS SHARED HOSTING DATABASE SCHEMA
-- Production Domain: https://tcconsultancy.in/
-- Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. Table structure for `admins`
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

INSERT INTO `admins` (`id`, `username`, `email`, `name`, `password_hash`, `role`, `created_at`) VALUES
(1, 'tc_director', 'admin@tcconsultancy.in', 'Eng. Tariq Al-Mansoor', '$2y$12$DizQK2lXArw9YhdPO5a70..J4LiptDuUfqKw.u9DxC/8SzBuZpRA.', 'super_admin', NOW());

-- ------------------------------------------------------------------------------
-- 2. Table structure for `website_settings`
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
('site_logo_url', ''),
('site_logo_dark_url', ''),
('site_logo_mobile_url', ''),
('site_favicon_url', ''),
('branding_updated_at', '2026-10-28 00:00:00'),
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
('page_faqs', '[{\"id\":\"faq-1\",\"category\":\"contracts\",\"categoryLabel\":\"Contracts & FIDIC\",\"question\":\"Which standard forms of building contracts does TC Consultancy administer?\",\"answer\":\"TC Consultancy specializes in the administration of the complete FIDIC Suite of Contracts as well as local government standard conditions across the UAE, Saudi Arabia, and Qatar. Our chartered MRICS surveyors routinely act as The Engineer or Employer Representative.\",\"points\":[\"FIDIC Red Book (Conditions of Contract for Construction)\",\"FIDIC Yellow Book (Plant & Design-Build Contracts)\",\"FIDIC White Book (Client / Consultant Model Services Agreement)\",\"UAE Ministry of Infrastructure & Sharjah Public Works bespoke contracts\"]},{\"id\":\"faq-2\",\"category\":\"cost\",\"categoryLabel\":\"Cost & Estimating\",\"question\":\"How are professional fee proposals structured for engineering & QS services?\",\"answer\":\"Fee arrangements are transparent and determined through our standardized engineering rate matrix. Proposals depend on built-up area (sq. ft.), complexity, and engagement duration.\",\"points\":[\"Percentage of Estimated Construction Cost (standard for multi-year capital developments)\",\"Lump-Sum Fixed Deliverables (ideal for Concept BoQ, Tender Documentation, and Feasibility)\",\"Monthly Retainer / Interim Valuations (suited for on-site Resident Supervision and QA/QC inspection)\",\"Clients can calculate preliminary fee projections instantly using our online RFQ calculator\"]},{\"id\":\"faq-3\",\"category\":\"compliance\",\"categoryLabel\":\"Authority Approvals\",\"question\":\"Is TC Consultancy accredited with UAE government authorities and Civil Defence?\",\"answer\":\"Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.\"},{\"id\":\"faq-4\",\"category\":\"supervision\",\"categoryLabel\":\"Site Supervision\",\"question\":\"What site governance and QA/QC protocols are implemented during construction?\",\"answer\":\"Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).\"}]'),
('page_clients', '[{\"id\":\"c-1\",\"name\":\"HH The Ruler\'s Office, Sharjah\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"SHJ-GOV\",\"projectsCount\":6,\"country\":\"UAE\"},{\"id\":\"c-2\",\"name\":\"Dubai Electricity Water Authority (DEWA)\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"DEWA\",\"projectsCount\":4,\"country\":\"UAE\"},{\"id\":\"c-3\",\"name\":\"Department of Transport, Abu Dhabi\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"DoT\",\"projectsCount\":3,\"country\":\"UAE\"},{\"id\":\"c-4\",\"name\":\"Ministry of Labour, UAE\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"MoL\",\"projectsCount\":2,\"country\":\"UAE\"},{\"id\":\"c-5\",\"name\":\"Ministry of Foreign Affairs (MOFA)\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"MOFA\",\"projectsCount\":2,\"country\":\"UAE\"},{\"id\":\"c-6\",\"name\":\"Hamriya Free Zone Authority (HFZA)\",\"sector\":\"Government & Authorities\",\"logoPlaceholder\":\"HFZA\",\"projectsCount\":3,\"country\":\"UAE\"},{\"id\":\"c-7\",\"name\":\"Kuwait University\",\"sector\":\"Education\",\"logoPlaceholder\":\"KUWAIT-U\",\"projectsCount\":2,\"country\":\"Kuwait\"},{\"id\":\"c-9\",\"name\":\"Katara Hospitality\",\"sector\":\"Hospitality\",\"logoPlaceholder\":\"KATARA\",\"projectsCount\":3,\"country\":\"Qatar\"},{\"id\":\"c-11\",\"name\":\"GASCO (Abu Dhabi Gas Industries)\",\"sector\":\"Industrial & Energy\",\"logoPlaceholder\":\"GASCO\",\"projectsCount\":4,\"country\":\"UAE\"},{\"id\":\"c-15\",\"name\":\"Sheffield Real Estate\",\"sector\":\"Real Estate & Development\",\"logoPlaceholder\":\"SHEFFIELD\",\"projectsCount\":1,\"country\":\"UAE\"},{\"id\":\"c-16\",\"name\":\"Dubai Sports City\",\"sector\":\"Real Estate & Development\",\"logoPlaceholder\":\"DSC\",\"projectsCount\":2,\"country\":\"UAE\"},{\"id\":\"c-17\",\"name\":\"Miven Depa Contracting LLC\",\"sector\":\"Real Estate & Development\",\"logoPlaceholder\":\"DEPA\",\"projectsCount\":5,\"country\":\"UAE\"}]'),
('page_careers_jobs', '[{\"id\":\"job-1\",\"title\":\"Senior Quantity Surveyor (MRICS)\",\"department\":\"Commercial & Cost Advisory\",\"location\":\"Sharjah HQ (SAIF Zone)\",\"type\":\"Full-time\",\"experience\":\"8+ Years\",\"status\":\"open\",\"description\":\"Chartered surveyor to oversee FIDIC pre-contract BOQ preparation, variation pricing, and monthly contractor valuation certificates.\"},{\"id\":\"job-2\",\"title\":\"Principal Structural Engineer (PE / CEng)\",\"department\":\"Civil & Structural Engineering\",\"location\":\"Sharjah HQ / Dubai Site Desk\",\"type\":\"Full-time\",\"experience\":\"10+ Years\",\"status\":\"open\",\"description\":\"Senior structural engineer experienced in high-rise concrete structures, post-tensioned slabs, and deep foundation systems in the GCC.\"},{\"id\":\"job-3\",\"title\":\"Senior MEP Design Consultant\",\"department\":\"Electro-Mechanical Engineering\",\"location\":\"Sharjah HQ\",\"type\":\"Full-time\",\"experience\":\"7+ Years\",\"status\":\"open\",\"description\":\"Lead engineer for HVAC, life-safety, power distribution, and utility authority approvals (SEWA, DEWA, ADDC).\"}]'),
('navigation_config', '[{\"id\":\"nav-home\",\"label\":\"Home\",\"path\":\"/\",\"page\":\"home\",\"isExternal\":false,\"isVisible\":true,\"order\":1},{\"id\":\"nav-about\",\"label\":\"About Us\",\"path\":\"/about\",\"page\":\"about\",\"isExternal\":false,\"isVisible\":true,\"order\":2},{\"id\":\"nav-services\",\"label\":\"Services\",\"path\":\"/services\",\"page\":\"services\",\"isExternal\":false,\"isVisible\":true,\"order\":3},{\"id\":\"nav-projects\",\"label\":\"Projects\",\"path\":\"/projects\",\"page\":\"projects\",\"isExternal\":false,\"isVisible\":true,\"order\":4},{\"id\":\"nav-clients\",\"label\":\"Clients\",\"path\":\"/clients\",\"page\":\"clients\",\"isExternal\":false,\"isVisible\":true,\"order\":5},{\"id\":\"nav-careers\",\"label\":\"Careers\",\"path\":\"/careers\",\"page\":\"careers\",\"isExternal\":false,\"isVisible\":true,\"order\":6},{\"id\":\"nav-blog\",\"label\":\"Bulletin\",\"path\":\"/blog\",\"page\":\"blog\",\"isExternal\":false,\"isVisible\":true,\"order\":7},{\"id\":\"nav-contact\",\"label\":\"Contact\",\"path\":\"/contact\",\"page\":\"contact\",\"isExternal\":false,\"isVisible\":true,\"order\":8}]'),
('footer_config', '{\"blurb\":\"TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm established in 1999 at Sharjah Airport International Free Zone (SAIF Zone), UAE. Specializing in Cost Advice, Quantity Surveying, Pre-Design Feasibility, and FIDIC Contract Governance.\",\"columns\":[{\"title\":\"Core Disciplines\",\"links\":[{\"label\":\"Cost Consultancy & BOQ\",\"url\":\"/services\"},{\"label\":\"Pre-Design Feasibility\",\"url\":\"/services\"},{\"label\":\"Project Management\",\"url\":\"/services\"},{\"label\":\"Structural & MEP Engineering\",\"url\":\"/services\"},{\"label\":\"FIDIC Claims Advisory\",\"url\":\"/services\"}]},{\"title\":\"Corporate\",\"links\":[{\"label\":\"About Our Heritage\",\"url\":\"/about\"},{\"label\":\"Delivered Projects\",\"url\":\"/projects\"},{\"label\":\"Institutional Clients\",\"url\":\"/clients\"},{\"label\":\"Engineering Bulletin\",\"url\":\"/blog\"},{\"label\":\"Careers & Opportunities\",\"url\":\"/careers\"}]},{\"title\":\"Sharjah HQ & India\",\"links\":[{\"label\":\"SAIF Zone, P.O. Box 7970\",\"url\":\"/contact\"},{\"label\":\"Sharjah: +971 6 557 3924\",\"url\":\"tel:+97165573924\"},{\"label\":\"India: +91 89714 82255\",\"url\":\"tel:+918971482255\"},{\"label\":\"WhatsApp: +91 8105233700\",\"url\":\"https://wa.me/918105233700\"},{\"label\":\"Email: info@tcconsultancy.in\",\"url\":\"mailto:info@tcconsultancy.in\"}]}],\"copyright\":\"© 2026 TC Consultancy FZC. All rights reserved. Registered in Sharjah Airport International Free Zone, UAE.\"}');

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
  `coordinates` TEXT NULL,
  `year` VARCHAR(16) NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `projects` (`id`, `name`, `service`, `client`, `consultant`, `project_value`, `location`, `category`, `status`, `image`, `is_featured`, `coordinates`, `year`, `description`) VALUES
('proj-1', '101 Marina, Dubai', 'Cost Advice', 'Sheffield Real Estate', 'National Engineering Bureau', '459,000,000.00', 'Dubai, UAE', 'Real Estate & Development', 'completed', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 74, \"y\": 38, \"label\": \"Dubai Marina\"}', '2021', 'Towering supertall skyscraper requiring comprehensive bill of quantities, structural cost modeling, and contractor valuation verification.'),
('proj-2', 'Ferrari World, Yas Island, Abu Dhabi', 'Cost Consultancy', 'Miven Depa Contracting LLC', 'JRA Rosser, Aldar', '50,000,000.00', 'Abu Dhabi, UAE', 'Hospitality', 'completed', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 66, \"y\": 47, \"label\": \"Yas Island\"}', '2020', 'Signature theme park entertainment complex involving complex curved steel canopies, specialty ride foundations, and strict safety audit compliance.'),
('proj-3', 'Sharjah Maritime Museum', 'Cost Consultancy', 'HH The Ruler\'s Office, Sharjah', 'Cansult Maunsell Limited', '45,000,000.00', 'Al Khan, Sharjah', 'Government', 'completed', 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 79, \"y\": 34, \"label\": \"Al Khan Sharjah\"}', '2019', 'Prestige maritime cultural landmark constructed with climate-controlled exhibition halls, heavy marine waterproofing, and detailed heritage finishing works.'),
('proj-4', 'Ajman University, New IT Facility & Gymnasium', 'Cost Consultancy', 'Ajman University of Science & Technology', 'Dewan Architects & Engineers', '60,000,000.00', 'Ajman, UAE', 'Education', 'completed', 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 82, \"y\": 30, \"label\": \"Ajman University\"}', '2022', 'State-of-the-art academic facility featuring high-density server rooms, sports complexes, and energy-efficient building automation systems.'),
('proj-5', 'Al Dhafrah Air Base, Abu Dhabi', 'Cost Consultancy', 'Directorate of Military Works', 'Al Torath Engineering Consultants', '120,000,000.00', 'Al Dhafrah, Abu Dhabi', 'Government', 'completed', 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80', 0, '{\"x\": 58, \"y\": 53, \"label\": \"Al Dhafrah Base\"}', '2021', 'Heavy infrastructure and logistics installations completed under rigorous defence specifications and statutory security compliance protocols.'),
('proj-6', 'Al Forsan International Sports Resort', 'Cost Management', 'Al Forsan Real Estate', 'APG Architecture & Planning Group', '700,000,000.00', 'Khalifa City, Abu Dhabi', 'Hospitality', 'completed', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 64, \"y\": 48, \"label\": \"Al Forsan Resort\"}', '2022', 'Multi-disciplinary sporting destination comprising Olympic shooting ranges, cable ski lakes, equestrian facilities, and 5-star hotel components.'),
('proj-7', 'Al Reem Island Mixed-Use Development', 'Commercial Advisory', 'Sorouh Real Estate', 'WS Atkins & Partners Overseas', '1,200,000,000.00', 'Al Reem Island, Abu Dhabi', 'Real Estate & Development', 'completed', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80', 1, '{\"x\": 62, \"y\": 46, \"label\": \"Al Reem Island\"}', '2023', 'Large-scale waterfront township development including residential towers, retail promenades, and deep marine foundation works.'),
('proj-8', 'Dubai Silicon Oasis High-Tech Hub', 'Design & Project Management', 'DSO Authority', 'T C International Engineering', '350,000,000.00', 'Silicon Oasis, Dubai', 'Commercial', 'completed', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80', 0, '{\"x\": 76, \"y\": 40, \"label\": \"Silicon Oasis\"}', '2023', 'Tier-3 data centre and commercial corporate campus delivering advanced sustainable MEP designs and LEED Gold efficiency certifications.');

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
('post-1', 'The Evolution of Cost Consultancy in GCC Megaprojects', 'evolution-of-cost-consultancy-gcc-megaprojects', 'How precision Bill of Quantities (BOQ), value engineering, and FIDIC-aligned dispute avoidance are transforming commercial delivery across the UAE and Qatar.', 'Cost management in Gulf megaprojects has fundamentally transitioned from retrospective accounting to predictive advisory. With regional construction volumes exceeding billions of dollars annually, developers demand absolute transparency across every stage of procurement.', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', 'COMMERCIAL MANAGEMENT', 'Cost Consultancy,Quantity Surveying,FIDIC,GCC Construction', 'Simon Davies', 'Senior Quantity Surveyor & Commercial Lead', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 'published', 5, '2026-02-18'),
('post-2', 'Overcoming Geotechnical & Structural Challenges in Coastal Marine Projects', 'geotechnical-structural-challenges-coastal-marine-projects', 'A technical exploration of deep diaphragm walls, marine pile corrosion mitigation, and dewatering strategies in Arabian Gulf coastal developments.', 'Designing structural foundations within coastal saline aquifers demands rigorous material science. High water tables, aggressive sulphate exposure, and hydraulic pressures require specific pozzolanic cement blends and sacrificial anodes.', 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80', 'STRUCTURAL ENGINEERING', 'Civil Engineering,Marine Structures,Dubai Marina,Foundation Design', 'Dr. Farooq Hassan', 'Principal Structural Engineer', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', 'published', 6, '2026-01-24'),
('post-3', 'The Pre-Design Phase: Where Real Project Value is Created or Lost', 'pre-design-phase-real-value-created-or-lost', 'Why investing in thorough spatial programming, statutory zoning checks, and preliminary cost models during Stage 1 prevents multimillion-dirham contractor claims.', 'A building rarely fails in construction; it fails in the clarity of the initial brief. At TC Consultancy, our Pre-Design Stage is an intensive collaborative discovery process that tests space utilization, authority zoning bylaws, and client commercial objectives.', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80', 'DESIGN CONSULTANCY', 'Architectural Design,Concept Stage,Project Planning,Permits', 'Amina Al-Nuaimi', 'Lead Architectural Planner', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80', 'published', 4, '2025-12-10'),
('post-4', 'ISO 9001:2015 and What It Means for Our Clients', 'iso-9001-quality-assurance-meaning-for-clients', 'Continuous improvement, rigorous internal peer reviews, and verifiable document management in engineering consultancy.', 'Quality in engineering is not a subjective metric—it is the systematic adherence to verifiable standards. All offices of TC Consultancy Group operate under accredited ISO 9001:2015 systems.', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', 'COMPANY NEWS', 'ISO 9001,Quality Assurance,Engineering Governance', 'Eng. Tariq Al-Mansoor', 'Managing Director', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 'published', 4, '2025-11-15');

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
('session-101', 'ahmed.mansoori@aldar-partner.ae', 'Eng. Ahmed Al-Mansoori', 'ahmed.mansoori@aldar-partner.ae', 'Apex Developments LLC', 'UAE', 'waiting_agent', 'urgent', '[\"Bulk RFQ\", \"Design Consultancy\", \"VIP Client\", \"Urgent\"]', 'High-value prospect interested in full schematic MEP and QS for 42-storey tower in Al Reem Island.', 'Simon Davies (QS Lead)', 'Can you please review the attached structural brief and provide estimated timeline for BOQ preparation?', '10 mins ago', 2, 0);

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
('rfq-2026-001', 'TCC-RFQ-2026-084', 'Eng. Humaid Al-Zaabi', 'Gulf Horizon Properties LLC', 'humaid@gulfhorizon.ae', '+971 50 448 9201', 'Marina Pearl Residential Towers (G+32)', 'Dubai Marina, Plot 392', 'Real Estate & Development', 'Quoted', '2026-03-05', '2026-04-05', '[{\"id\":\"item-1\",\"service\":\"Design Consultancy\",\"description\":\"Architectural & MEP Detailed Design\",\"unit\":\"Lump Sum\",\"quantity\":1,\"unitRateAED\":185000,\"amountAED\":185000},{\"id\":\"item-2\",\"service\":\"Commercial Management\",\"description\":\"Preparation of Tender BOQ (FIDIC Red Book)\",\"unit\":\"Package\",\"quantity\":1,\"unitRateAED\":95000,\"amountAED\":95000}]', 280000, 5, 5, 279300, 'Includes full POMI Bill of Quantities and interim valuation visits.');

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
-- 10. Table structure for `media`
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `media`;
CREATE TABLE `media` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `filename` VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(64) NOT NULL,
  `file_size` INT NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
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
