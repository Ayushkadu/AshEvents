export const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_floral_mandap_1796799438053.jpg';

export interface BusinessContactConfig {
  businessName: string;
  tagline: string;
  locations: string[];
  stateRegion: string;
  /**
   * Configurable WhatsApp number in international format without '+' (e.g. '91XXXXXXXXXX').
   * Intentionally left empty by default so no placeholder/fake phone number is fabricated.
   */
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  instagramHandle: string;
  facebookPage: string;
  heroImageSrc: string;
}

export const DEFAULT_BUSINESS_CONFIG: BusinessContactConfig = {
  businessName: 'ASH EVENTS',
  tagline: 'Beautiful Moments. Beautifully Decorated.',
  locations: ['Amravati', 'Yavatmal'],
  stateRegion: 'Maharashtra, India',
  whatsappNumber: '',
  contactPhone: '',
  contactEmail: '',
  instagramHandle: '',
  facebookPage: '',
  heroImageSrc: DEFAULT_HERO_IMAGE,
};

const CONFIG_STORAGE_KEY = 'ash_events_business_config_v1';

export function isSafeWebOrAssetUrl(raw: string, allowRelativeAssets = false): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  if (allowRelativeAssets && (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/'))) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function resolveInstagramUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed) || /[<>]/.test(trimmed)) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return isSafeWebOrAssetUrl(trimmed) ? trimmed : null;
  }
  if (/^(www\.)?instagram\.com\//i.test(trimmed)) {
    const withProto = `https://${trimmed.replace(/^\/+/, '')}`;
    return isSafeWebOrAssetUrl(withProto) ? withProto : null;
  }
  const cleanHandle = trimmed.replace(/^@+/, '');
  if (/^[a-zA-Z0-9._]{1,60}$/.test(cleanHandle)) {
    return `https://www.instagram.com/${cleanHandle}/`;
  }
  return null;
}

export function resolveFacebookUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed) || /[<>]/.test(trimmed)) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return isSafeWebOrAssetUrl(trimmed) ? trimmed : null;
  }
  if (/^(www\.)?(facebook\.com|fb\.com)\//i.test(trimmed)) {
    const withProto = `https://${trimmed.replace(/^\/+/, '')}`;
    return isSafeWebOrAssetUrl(withProto) ? withProto : null;
  }
  const cleanSlug = trimmed.replace(/^@+/, '');
  if (/^[a-zA-Z0-9.]{3,80}$/.test(cleanSlug)) {
    return `https://www.facebook.com/${cleanSlug}/`;
  }
  return null;
}

export function formatPhoneDisplay(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function buildTelHref(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `tel:+91${digits}`;
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return `tel:+${digits}`;
  }
  return null;
}

export function buildMailtoHref(rawEmail: string): string | null {
  const trimmed = rawEmail.trim();
  if (!trimmed || trimmed.length > 120) return null;
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(trimmed)) return null;
  return `mailto:${trimmed}`;
}

export function resolveHeroImageUrl(rawHero?: string): string {
  const trimmed = typeof rawHero === 'string' ? rawHero.trim() : '';
  if (trimmed && isSafeWebOrAssetUrl(trimmed, true)) {
    return trimmed;
  }
  return DEFAULT_HERO_IMAGE;
}

export function loadBusinessConfig(): BusinessContactConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_BUSINESS_CONFIG;
  }
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_BUSINESS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BusinessContactConfig>;
    return {
      ...DEFAULT_BUSINESS_CONFIG,
      whatsappNumber: typeof parsed.whatsappNumber === 'string' ? parsed.whatsappNumber : '',
      contactPhone: typeof parsed.contactPhone === 'string' ? parsed.contactPhone : '',
      contactEmail: typeof parsed.contactEmail === 'string' ? parsed.contactEmail : '',
      instagramHandle: typeof parsed.instagramHandle === 'string' ? parsed.instagramHandle : '',
      facebookPage: typeof parsed.facebookPage === 'string' ? parsed.facebookPage : '',
      heroImageSrc: resolveHeroImageUrl(parsed.heroImageSrc),
    };
  } catch {
    return DEFAULT_BUSINESS_CONFIG;
  }
}

export function saveBusinessConfig(partial: Partial<BusinessContactConfig>): BusinessContactConfig {
  const current = loadBusinessConfig();
  const next: BusinessContactConfig = {
    ...current,
    ...partial,
    heroImageSrc: resolveHeroImageUrl(
      partial.heroImageSrc !== undefined ? partial.heroImageSrc : current.heroImageSrc
    ),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  return next;
}
