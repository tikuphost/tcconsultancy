import { ProjectItem, BlogPost } from '../types';

const KNOWN_APP_ROUTES = new Set([
  'home',
  'about',
  'services',
  'projects',
  'clients',
  'careers',
  'blog',
  'contact',
  'tcdashboard',
  'tc-sec-gateway-8x2',
  'admin',
]);

/**
 * Returns the normalized base path (e.g. '' on root domains or '/repo-name' on GitHub Pages).
 */
export function getRuntimeBasePath(): string {
  const envBase = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL;
  if (envBase && envBase !== '/' && envBase !== './' && envBase !== '.') {
    return '/' + envBase.replace(/^\/+|\/+$/g, '');
  }
  // Fallback detection if hosted under https://<user>.github.io/<repo-name>/
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    const segments = window.location.pathname.split('/').filter(Boolean);
    if (segments.length > 0 && !KNOWN_APP_ROUTES.has(segments[0].toLowerCase())) {
      return `/${segments[0]}`;
    }
  }
  return '';
}

/**
 * Strips the deployment base path (e.g. '/repo-name') from window.location.pathname
 * so SPA route matching works identically on root domains and GitHub Pages subpaths.
 */
export function stripBasePath(pathname: string): string {
  const cleanPath = pathname || '/';
  const base = getRuntimeBasePath();
  let stripped = cleanPath;
  if (base) {
    const lowerPath = cleanPath.toLowerCase();
    const lowerBase = base.toLowerCase();
    if (lowerPath === lowerBase || lowerPath.startsWith(`${lowerBase}/`)) {
      stripped = cleanPath.slice(base.length) || '/';
    }
  }
  return stripped.replace(/^\/+|\/+$/g, '').toLowerCase();
}

/**
 * Remaps gitignored AI Studio attachment paths to permanent git-tracked /images/ assets.
 */
function upgradeLegacyAssetPath(url: string): string {
  if (url.includes('Twin_Swoosh_TC_Consultancy_Logo_7cb278d1.png')) {
    return '/images/tc-consultancy-logo.png';
  }
  if (url.includes('Sharjah_Excellence_Award_Ceremony_0ef6b8ad.png')) {
    return '/images/sharjah-excellence-award.png';
  }
  return url;
}

/**
 * Resolves public asset and navigation paths cleanly on both root domains (localhost, Hostinger)
 * and GitHub Pages subpath deployments (e.g. https://user.github.io/repo-name/).
 */
export function withBasePath(rawUrl?: string): string {
  const url = upgradeLegacyAssetPath((rawUrl || '').trim());
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('//')
  ) {
    return url;
  }
  const base = getRuntimeBasePath();
  const normalized = url.startsWith('/') ? url : `/${url}`;
  if (!base) {
    return normalized;
  }
  if (normalized === base || normalized.startsWith(`${base}/`)) {
    return normalized;
  }
  return `${base}${normalized}`;
}

/**
 * Validates external URLs for social links and partner links to prevent unsafe schemes.
 */
export function sanitizeExternalUrl(rawUrl?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  if (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    url.startsWith('mailto:') ||
    url.startsWith('tel:')
  ) {
    return url;
  }
  return '';
}

export const DEFAULT_BRAND_LOGO_PATH = '/images/tc-consultancy-logo.png';

export const LOCAL_MEDIA = {
  brandLogo: withBasePath(DEFAULT_BRAND_LOGO_PATH),
  heroSharjahAward: withBasePath('/images/sharjah-excellence-award.png'),
  arabianGulfMap: withBasePath('/images/arabian-gulf-map.png'),
  heroDubai: withBasePath('/images/hero-dubai-skyline.jpg'),
  heroCleanEnergy: withBasePath('/images/hero-clean-energy.jpg'),
  projectMarinaTower: withBasePath('/images/project-marina-tower.jpg'),
  projectCulturalMuseum: withBasePath('/images/project-cultural-museum.jpg'),
  projectUniversityCampus: withBasePath('/images/project-university-campus.jpg'),
} as const;

export const PROJECT_MEDIA_POOL = [
  LOCAL_MEDIA.projectMarinaTower,
  LOCAL_MEDIA.projectCulturalMuseum,
  LOCAL_MEDIA.projectUniversityCampus,
  LOCAL_MEDIA.heroDubai,
  LOCAL_MEDIA.heroCleanEnergy,
];

/**
 * Returns a clean, reliable image URL for projects, heroes, and editorial articles.
 * Automatically upgrades legacy/fragile external Unsplash links to our high-fidelity local architectural imagery,
 * while preserving any custom admin-uploaded images (data URLs, /uploads/, /images/, or custom domains).
 */
export function resolveArchitecturalImage(
  rawUrl?: string,
  hint: string = '',
  index: number = 0
): string {
  const url = (rawUrl || '').trim();
  const isLegacyUnsplash = url.includes('images.unsplash.com');

  if (url && !isLegacyUnsplash) {
    return withBasePath(url);
  }

  const lower = hint.toLowerCase();
  if (lower.includes('museum') || lower.includes('aquarium') || lower.includes('cultural') || lower.includes('hotel') || lower.includes('resort') || lower.includes('marriott') || lower.includes('sheraton') || lower.includes('club')) {
    return LOCAL_MEDIA.projectCulturalMuseum;
  }
  if (lower.includes('university') || lower.includes('school') || lower.includes('hospital') || lower.includes('embassy') || lower.includes('ministry') || lower.includes('campus') || lower.includes('education')) {
    return LOCAL_MEDIA.projectUniversityCampus;
  }
  if (lower.includes('solar') || lower.includes('energy') || lower.includes('dewa') || lower.includes('gasco') || lower.includes('takreer') || lower.includes('yahsat') || lower.includes('industrial') || lower.includes('power') || lower.includes('warehouse') || lower.includes('ruwais') || lower.includes('habshan')) {
    return LOCAL_MEDIA.heroCleanEnergy;
  }
  if (lower.includes('marina') || lower.includes('tower') || lower.includes('bahrain') || lower.includes('north gate') || lower.includes('villa') || lower.includes('commercial') || lower.includes('real estate')) {
    return LOCAL_MEDIA.projectMarinaTower;
  }

  return PROJECT_MEDIA_POOL[Math.abs(index) % PROJECT_MEDIA_POOL.length];
}

/**
 * Normalizes project coordinates into GCC SVG map percentages { x, y, label }.
 * Handles both { x, y } objects and [lat, lng] arrays stored in backend JSON.
 */
export function normalizeProjectCoordinates(
  coords: any,
  location: string = '',
  fallbackLabel: string = ''
): { x: number; y: number; label: string } {
  if (coords && typeof coords === 'object' && !Array.isArray(coords)) {
    const x = Number(coords.x);
    const y = Number(coords.y);
    if (Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      return {
        x,
        y,
        label: String(coords.label || fallbackLabel || location || 'GCC Hub'),
      };
    }
  }

  const loc = (location || fallbackLabel || '').toLowerCase();
  if (loc.includes('kuwait')) return { x: 26, y: 22, label: fallbackLabel || 'Kuwait City' };
  if (loc.includes('bahrain') || loc.includes('manama')) return { x: 38, y: 35, label: fallbackLabel || 'Manama, Bahrain' };
  if (loc.includes('doha') || loc.includes('qatar')) return { x: 48, y: 44, label: fallbackLabel || 'Doha, Qatar' };
  if (loc.includes('ruwais') || loc.includes('habshan')) return { x: 52, y: 56, label: fallbackLabel || 'Western Region, UAE' };
  if (loc.includes('abu dhabi') || loc.includes('yas') || loc.includes('zirku')) return { x: 62, y: 49, label: fallbackLabel || 'Abu Dhabi, UAE' };
  if (loc.includes('sharjah') || loc.includes('hamriya') || loc.includes('ajman')) return { x: 80, y: 34, label: fallbackLabel || 'Sharjah, UAE' };
  if (loc.includes('dubai') || loc.includes('marina') || loc.includes('palm')) return { x: 75, y: 39, label: fallbackLabel || 'Dubai, UAE' };
  if (loc.includes('riyadh') || loc.includes('saudi') || loc.includes('jeddah')) return { x: 24, y: 60, label: fallbackLabel || 'Saudi Arabia' };
  if (loc.includes('oman') || loc.includes('muscat')) return { x: 88, y: 62, label: fallbackLabel || 'Muscat, Oman' };

  return { x: 76, y: 38, label: fallbackLabel || location || 'UAE' };
}

/**
 * Safely formats project monetary values for display (e.g. "AED 459M", "AED 3.7M", "AED 850K").
 * Never renders "AED NaNM".
 */
export function formatProjectValueShort(rawValue?: string | number | null): string {
  if (rawValue === null || rawValue === undefined) return 'Confidential';
  const str = String(rawValue).trim();
  if (!str || str.toLowerCase() === 'n/a' || str.toLowerCase() === 'tbd') return 'Confidential';

  const numeric = Number(str.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return str;
  }

  if (numeric >= 1_000_000_000) {
    const billions = numeric / 1_000_000_000;
    return `AED ${Number.isInteger(billions) ? billions : billions.toFixed(1)}B`;
  }
  if (numeric >= 1_000_000) {
    const millions = numeric / 1_000_000;
    return `AED ${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (numeric >= 1_000) {
    return `AED ${Math.round(numeric / 1_000)}K`;
  }
  return `AED ${numeric.toLocaleString()}`;
}

export function formatProjectValueFull(rawValue?: string | number | null): string {
  if (rawValue === null || rawValue === undefined) return 'Confidential';
  const str = String(rawValue).trim();
  if (!str || str.toLowerCase() === 'n/a') return 'Confidential';
  if (str.toUpperCase().startsWith('AED')) return str;
  const numeric = Number(str.replace(/[^0-9.]/g, ''));
  if (Number.isFinite(numeric) && numeric > 0) {
    return `AED ${numeric.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return str;
}

/**
 * Normalizes a ProjectItem from CMS/localStorage/seed so no UI component ever crashes on malformed fields.
 */
export function normalizeProjectItem(item: any, idx: number = 0): ProjectItem {
  const name = String(item?.name || 'Engineering Assignment');
  const location = String(item?.location || 'UAE');
  const category = (item?.category || 'Commercial') as ProjectItem['category'];
  const hint = `${name} ${category} ${item?.client || ''} ${location}`;

  return {
    id: item?.id ? String(item.id) : `proj-${idx + 1}`,
    name,
    service: String(item?.service || 'Cost Consultancy'),
    client: String(item?.client || 'Institutional Client'),
    value: item?.value !== undefined && item?.value !== null ? String(item.value) : 'Confidential',
    consultant: String(item?.consultant || 'TC Consultancy FZC'),
    location,
    category,
    status: item?.status === 'in_progress' || item?.status === 'upcoming' ? item.status : 'completed',
    image: resolveArchitecturalImage(item?.image, hint, idx),
    isFeatured: Boolean(item?.isFeatured ?? item?.featured),
    enabled: item?.enabled !== false && item?.enabled !== 0 && item?.is_enabled !== 0,
    coordinates: normalizeProjectCoordinates(item?.coordinates, location, name.split(',')[0]),
    year: item?.year ? String(item.year) : '2022',
    description: item?.description ? String(item.description) : undefined,
  };
}

/**
 * Normalizes a BlogPost so tags is always string[] and images never break.
 */
export function normalizeBlogPost(post: any, idx: number = 0): BlogPost {
  const rawTags = post?.tags;
  const tags: string[] = Array.isArray(rawTags)
    ? rawTags.filter(Boolean).map(String)
    : typeof rawTags === 'string'
    ? rawTags.split(',').map((t) => t.trim()).filter(Boolean)
    : ['Engineering'];

  const title = String(post?.title || 'Technical Engineering Insight');
  const category = String(post?.category || 'ENGINEERING');

  return {
    id: post?.id ? String(post.id) : `post-${idx + 1}`,
    title,
    slug: String(post?.slug || `article-${idx + 1}`),
    excerpt: String(post?.excerpt || ''),
    body: String(post?.body || ''),
    coverImage: resolveArchitecturalImage(post?.coverImage, `${title} ${category}`, idx),
    category,
    tags,
    authorName: String(post?.authorName || 'TC Editorial Desk'),
    authorRole: String(post?.authorRole || 'Chartered Engineering Team'),
    authorAvatar:
      post?.authorAvatar && !String(post.authorAvatar).includes('images.unsplash.com')
        ? String(post.authorAvatar)
        : '',
    status: post?.status || 'published',
    readTime: Number(post?.readTime) > 0 ? Number(post.readTime) : 5,
    publishedAt: String(post?.publishedAt || '2026-01-15'),
  };
}
