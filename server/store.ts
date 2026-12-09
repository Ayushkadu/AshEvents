import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_BUSINESS_CONFIG,
  type BusinessContactConfig,
} from '../src/config/businessConfig.ts';
import {
  GALLERY_ITEMS,
  SERVICES_CATALOG,
  type GalleryItem,
  type ServiceCategory,
} from '../src/data/servicesData.ts';
import type { SubmittedEnquiry } from '../src/utils/enquiryLogic.ts';

export interface ServerEnquiryRecord extends SubmittedEnquiry {
  adminNotes?: string;
  internalQuoteNote?: string;
  updatedAtIso?: string;
}

export interface AdminAuthRecord {
  passwordHash: string;
  salt: string;
  claimedAtIso: string;
}

export interface AshEventsDatabase {
  services: ServiceCategory[];
  gallery: GalleryItem[];
  enquiries: ServerEnquiryRecord[];
  businessConfig: BusinessContactConfig;
  adminAuth: AdminAuthRecord | null;
}

const DEFAULT_DB_FILE = path.resolve(process.cwd(), 'server/data/ash-events-db.json');

function cloneSeedDatabase(): AshEventsDatabase {
  return {
    services: structuredClone(SERVICES_CATALOG),
    gallery: structuredClone(GALLERY_ITEMS),
    enquiries: [],
    businessConfig: structuredClone(DEFAULT_BUSINESS_CONFIG),
    adminAuth: null,
  };
}

export function readDatabase(dbFilePath: string = DEFAULT_DB_FILE): AshEventsDatabase {
  try {
    if (!fs.existsSync(dbFilePath)) {
      const seeded = cloneSeedDatabase();
      writeDatabase(seeded, dbFilePath);
      return seeded;
    }

    const raw = fs.readFileSync(dbFilePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AshEventsDatabase>;
    const seed = cloneSeedDatabase();

    const validAdminAuth =
      parsed.adminAuth &&
      typeof parsed.adminAuth.passwordHash === 'string' &&
      typeof parsed.adminAuth.salt === 'string'
        ? {
            passwordHash: parsed.adminAuth.passwordHash,
            salt: parsed.adminAuth.salt,
            claimedAtIso:
              typeof parsed.adminAuth.claimedAtIso === 'string'
                ? parsed.adminAuth.claimedAtIso
                : new Date().toISOString(),
          }
        : null;

    return {
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : seed.services,
      gallery:
        Array.isArray(parsed.gallery) && parsed.gallery.length > 0
          ? parsed.gallery
          : seed.gallery,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      businessConfig: {
        ...seed.businessConfig,
        ...(parsed.businessConfig ?? {}),
        whatsappNumber:
          typeof parsed.businessConfig?.whatsappNumber === 'string'
            ? parsed.businessConfig.whatsappNumber
            : '',
        contactPhone:
          typeof parsed.businessConfig?.contactPhone === 'string'
            ? parsed.businessConfig.contactPhone
            : '',
        contactEmail:
          typeof parsed.businessConfig?.contactEmail === 'string'
            ? parsed.businessConfig.contactEmail
            : '',
        instagramHandle:
          typeof parsed.businessConfig?.instagramHandle === 'string'
            ? parsed.businessConfig.instagramHandle
            : '',
        facebookPage:
          typeof parsed.businessConfig?.facebookPage === 'string'
            ? parsed.businessConfig.facebookPage
            : '',
        heroImageSrc:
          typeof parsed.businessConfig?.heroImageSrc === 'string' &&
          parsed.businessConfig.heroImageSrc.trim()
            ? parsed.businessConfig.heroImageSrc
            : seed.businessConfig.heroImageSrc,
      },
      adminAuth: validAdminAuth,
    };
  } catch {
    const fallback = cloneSeedDatabase();
    writeDatabase(fallback, dbFilePath);
    return fallback;
  }
}

export function writeDatabase(
  data: AshEventsDatabase,
  dbFilePath: string = DEFAULT_DB_FILE
): void {
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpFile = `${dbFilePath}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, dbFilePath);
}
