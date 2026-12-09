import 'dotenv/config';
import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  hashAdminPassword,
  isSafeMediaUrl,
  issueAdminSessionToken,
  verifyAdminSessionToken,
  verifyEnvPasscode,
  verifyStoredPassword,
} from './server/adminAuth.ts';
import {
  computeBookingMetrics,
  createUniqueServiceId,
  createUniqueSubcategoryId,
} from './server/adminCatalogService.ts';
import {
  createServerEnquiryRecord,
  filterServerEnquiries,
  isValidBookingStatus,
  validateServerEnquiryInput,
} from './server/enquiryService.ts';
import { readDatabase, writeDatabase, type ServerEnquiryRecord } from './server/store.ts';
import { filterGalleryAdvanced } from './src/utils/catalogLogic.ts';
import { sanitizeWhatsAppDigits } from './src/utils/enquiryLogic.ts';
import type { GalleryItem, ServiceCategory, ServiceId } from './src/data/servicesData.ts';

function toPublicEnquirySummary(record: ServerEnquiryRecord) {
  return {
    id: record.id,
    referenceCode: record.referenceCode,
    customerName: record.customerName,
    mainServiceId: record.mainServiceId,
    mainServiceName: record.mainServiceName,
    subcategoryName: record.subcategoryName,
    eventDate: record.eventDate,
    eventLocation: record.eventLocation,
    eventType: record.eventType,
    status: record.status,
    createdAtIso: record.createdAtIso,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Session signing key kept in server memory with optional process.env override
  const SESSION_SIGNING_KEY = process.env.SESSION_SECRET
    ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
    : crypto.randomBytes(32);

  app.use(express.json({ limit: '1mb' }));

  const getConfiguredEnvPasscode = () => (process.env.ADMIN_PASSCODE ?? '').trim();

  const extractBearerToken = (req: Request): string => {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string') return '';
    if (!authHeader.startsWith('Bearer ')) return '';
    return authHeader.slice(7).trim();
  };

  const requireAdminAuth = (req: Request, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    if (!verifyAdminSessionToken(token, SESSION_SIGNING_KEY)) {
      res.status(401).json({ message: 'Admin authentication required.' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ash-events-api' });
  });

  // --- Public Catalog & Enquiry Submission Routes ---
  app.get('/api/services', (_req, res) => {
    const db = readDatabase();
    res.json(db.services);
  });

  app.get('/api/gallery', (req, res) => {
    const db = readDatabase();
    const rawCategory = typeof req.query.category === 'string' ? req.query.category : 'all';
    const rawLocation = typeof req.query.location === 'string' ? req.query.location : 'all';
    const searchQuery = typeof req.query.search === 'string' ? req.query.search : '';

    const location =
      rawLocation === 'Amravati' || rawLocation === 'Yavatmal' ? rawLocation : 'all';
    const category = rawCategory === 'all' ? 'all' : (rawCategory as ServiceId);

    const filtered = filterGalleryAdvanced(db.gallery, {
      category,
      location,
      searchQuery,
    });
    res.json(filtered);
  });

  app.get('/api/config', (_req, res) => {
    const db = readDatabase();
    res.json(db.businessConfig);
  });

  app.get('/api/enquiries', (req, res) => {
    const db = readDatabase();
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const filtered = filterServerEnquiries(db.enquiries, { status, search });
    // Public endpoint returns non-PII summary receipts; full details & internal notes stay admin-only
    res.json(filtered.map(toPublicEnquirySummary));
  });

  app.post('/api/enquiries', (req, res) => {
    const db = readDatabase();
    const validation = validateServerEnquiryInput(req.body, db.services);

    if (!validation.valid) {
      res.status(400).json({
        message: 'Please correct the highlighted enquiry fields.',
        errors: validation.errors,
      });
      return;
    }

    const created = createServerEnquiryRecord(
      validation.sanitized,
      db.services,
      db.enquiries
    );

    db.enquiries.unshift(created);
    writeDatabase(db);

    res.status(201).json(toPublicEnquirySummary(created));
  });

  // --- Admin Authentication Routes ---
  app.get('/api/admin/auth/status', (req, res) => {
    const db = readDatabase();
    const envPasscodeConfigured = Boolean(getConfiguredEnvPasscode());
    const requiresSetup = !envPasscodeConfigured && !db.adminAuth;
    const token = extractBearerToken(req);
    const authenticated = verifyAdminSessionToken(token, SESSION_SIGNING_KEY);
    res.json({
      requiresSetup,
      envPasscodeConfigured,
      authenticated,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const db = readDatabase();
    if (getConfiguredEnvPasscode() || db.adminAuth) {
      res.status(409).json({
        message: 'Admin credentials are already configured. Please sign in instead.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        message: 'Please choose an admin password between 8 and 128 characters.',
      });
      return;
    }

    db.adminAuth = hashAdminPassword(password);
    writeDatabase(db);

    const session = issueAdminSessionToken(SESSION_SIGNING_KEY);
    res.status(201).json(session);
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const db = readDatabase();
    const envPasscode = getConfiguredEnvPasscode();
    if (!envPasscode && !db.adminAuth) {
      res.status(409).json({
        message: 'No admin password is set yet. Complete initial setup first.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const password = typeof body.password === 'string' ? body.password : '';

    // Configured environment passcode always takes precedence over stored claim hash
    const valid = envPasscode
      ? verifyEnvPasscode(password, envPasscode)
      : Boolean(db.adminAuth && verifyStoredPassword(password, db.adminAuth));

    if (!valid) {
      res.status(401).json({ message: 'Incorrect admin password.' });
      return;
    }

    const session = issueAdminSessionToken(SESSION_SIGNING_KEY);
    res.json(session);
  });

  // --- Protected Admin Enquiries & Overview Routes ---
  app.get('/api/admin/enquiries', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const enquiries = filterServerEnquiries(db.enquiries, { status, search });
    const metrics = computeBookingMetrics(db.enquiries);
    res.json({ enquiries, metrics });
  });

  app.patch('/api/enquiries/:id/status', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const { id } = req.params;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    if (!isValidBookingStatus(body.status)) {
      res.status(400).json({
        message: 'Invalid booking status. Allowed: PENDING, CONTACTED, CONFIRMED, COMPLETED, CANCELLED.',
      });
      return;
    }

    const idx = db.enquiries.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ message: 'Enquiry not found.' });
      return;
    }

    const updated: ServerEnquiryRecord = {
      ...db.enquiries[idx],
      status: body.status,
      adminNotes:
        typeof body.adminNotes === 'string'
          ? body.adminNotes.trim().slice(0, 2000)
          : db.enquiries[idx].adminNotes,
      internalQuoteNote:
        typeof body.internalQuoteNote === 'string'
          ? body.internalQuoteNote.trim().slice(0, 500)
          : db.enquiries[idx].internalQuoteNote,
      updatedAtIso: new Date().toISOString(),
    };

    db.enquiries[idx] = updated;
    writeDatabase(db);
    res.json(updated);
  });

  app.delete('/api/enquiries/:id', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const next = db.enquiries.filter((item) => item.id !== req.params.id);
    if (next.length === db.enquiries.length) {
      res.status(404).json({ message: 'Enquiry not found.' });
      return;
    }
    db.enquiries = next;
    writeDatabase(db);
    res.status(204).end();
  });

  // --- Protected Admin Service & Subcategory CRUD Routes ---
  app.post('/api/admin/services', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const shortTagline = typeof body.shortTagline === 'string' ? body.shortTagline.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const imageSrc = typeof body.imageSrc === 'string' ? body.imageSrc.trim() : '';

    if (name.length < 2 || name.length > 100 || shortTagline.length < 4 || description.length < 6) {
      res.status(400).json({
        message: 'Service name, tagline, and description are required.',
      });
      return;
    }
    if (!isSafeMediaUrl(imageSrc)) {
      res.status(400).json({ message: 'Invalid image URL protocol.' });
      return;
    }

    const nextNumber = String(db.services.length + 1).padStart(2, '0');
    const created: ServiceCategory = {
      id: createUniqueServiceId(name, db.services),
      editorialNumber: nextNumber,
      name,
      shortTagline,
      description,
      imageSrc: imageSrc || undefined,
      imageAlt: `${name} decoration showcase by ASH EVENTS`,
      accentSurface: db.services.length % 2 === 0 ? 'bg-[#FBF1EE]' : 'bg-[#F5EFF7]',
      subcategories: [],
    };

    db.services.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/services/:id', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const idx = db.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: 'Service not found.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const name = typeof body.name === 'string' ? body.name.trim() : db.services[idx].name;
    const shortTagline =
      typeof body.shortTagline === 'string'
        ? body.shortTagline.trim()
        : db.services[idx].shortTagline;
    const description =
      typeof body.description === 'string' ? body.description.trim() : db.services[idx].description;
    const imageSrc =
      typeof body.imageSrc === 'string'
        ? body.imageSrc.trim()
        : (db.services[idx].imageSrc ?? '');

    if (name.length < 2 || shortTagline.length < 4 || description.length < 6) {
      res.status(400).json({ message: 'Service name, tagline, and description are required.' });
      return;
    }
    if (!isSafeMediaUrl(imageSrc)) {
      res.status(400).json({ message: 'Invalid image URL protocol.' });
      return;
    }

    db.services[idx] = {
      ...db.services[idx],
      name,
      shortTagline,
      description,
      imageSrc: imageSrc || undefined,
      imageAlt: `${name} showcase by ASH EVENTS`,
    };
    writeDatabase(db);
    res.json(db.services[idx]);
  });

  app.delete('/api/admin/services/:id', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    if (db.services.length <= 1) {
      res.status(400).json({ message: 'At least one main service must remain in the catalog.' });
      return;
    }
    const next = db.services.filter((s) => s.id !== req.params.id);
    if (next.length === db.services.length) {
      res.status(404).json({ message: 'Service not found.' });
      return;
    }
    db.services = next.map((svc, idx) => ({
      ...svc,
      editorialNumber: String(idx + 1).padStart(2, '0'),
    }));
    writeDatabase(db);
    res.status(204).end();
  });

  app.post('/api/admin/services/:id/subcategories', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const svcIdx = db.services.findIndex((s) => s.id === req.params.id);
    if (svcIdx === -1) {
      res.status(404).json({ message: 'Main service not found.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const suitabilityNote =
      typeof body.suitabilityNote === 'string' && body.suitabilityNote.trim()
        ? body.suitabilityNote.trim()
        : 'Home & Banquet Venues';

    if (name.length < 2 || description.length < 4) {
      res.status(400).json({ message: 'Subcategory name and description are required.' });
      return;
    }

    const createdSub = {
      id: createUniqueSubcategoryId(name, db.services[svcIdx].subcategories),
      name,
      description,
      suitabilityNote,
    };

    db.services[svcIdx].subcategories.push(createdSub);
    writeDatabase(db);
    res.status(201).json(createdSub);
  });

  app.put('/api/admin/services/:id/subcategories/:subId', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const svc = db.services.find((s) => s.id === req.params.id);
    if (!svc) {
      res.status(404).json({ message: 'Main service not found.' });
      return;
    }

    const subIdx = svc.subcategories.findIndex((sub) => sub.id === req.params.subId);
    if (subIdx === -1) {
      res.status(404).json({ message: 'Subcategory not found.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const name = typeof body.name === 'string' ? body.name.trim() : svc.subcategories[subIdx].name;
    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : svc.subcategories[subIdx].description;
    const suitabilityNote =
      typeof body.suitabilityNote === 'string'
        ? body.suitabilityNote.trim()
        : svc.subcategories[subIdx].suitabilityNote;

    if (name.length < 2 || description.length < 4) {
      res.status(400).json({ message: 'Subcategory name and description are required.' });
      return;
    }

    svc.subcategories[subIdx] = {
      ...svc.subcategories[subIdx],
      name,
      description,
      suitabilityNote: suitabilityNote || 'Home & Venue Celebrations',
    };
    writeDatabase(db);
    res.json(svc.subcategories[subIdx]);
  });

  app.delete('/api/admin/services/:id/subcategories/:subId', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const svc = db.services.find((s) => s.id === req.params.id);
    if (!svc) {
      res.status(404).json({ message: 'Main service not found.' });
      return;
    }

    const nextSubs = svc.subcategories.filter((sub) => sub.id !== req.params.subId);
    if (nextSubs.length === svc.subcategories.length) {
      res.status(404).json({ message: 'Subcategory not found.' });
      return;
    }

    svc.subcategories = nextSubs;
    writeDatabase(db);
    res.status(204).end();
  });

  // --- Protected Admin Gallery & Business Config Routes ---
  app.post('/api/admin/gallery', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const categoryId = typeof body.categoryId === 'string' ? (body.categoryId.trim() as ServiceId) : '';
    const subcategoryName =
      typeof body.subcategoryName === 'string' ? body.subcategoryName.trim() : '';
    const location = body.location === 'Yavatmal' ? 'Yavatmal' : 'Amravati';
    const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
    const imageSrc = typeof body.imageSrc === 'string' ? body.imageSrc.trim() : '';

    const matchedService = db.services.find((s) => s.id === categoryId);
    if (!matchedService || title.length < 3 || !subcategoryName || caption.length < 5) {
      res.status(400).json({
        message: 'Title, service category, subcategory, and caption are required.',
      });
      return;
    }
    if (!isSafeMediaUrl(imageSrc)) {
      res.status(400).json({ message: 'Invalid image URL protocol.' });
      return;
    }

    const created: GalleryItem = {
      id: `gal-${Date.now()}`,
      title,
      categoryId: matchedService.id,
      categoryLabel: matchedService.name,
      subcategoryName,
      location,
      caption,
      imageSrc: imageSrc || matchedService.imageSrc,
      artworkVariant: matchedService.artworkVariant,
    };

    db.gallery.unshift(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.delete('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const next = db.gallery.filter((g) => g.id !== req.params.id);
    if (next.length === db.gallery.length) {
      res.status(404).json({ message: 'Gallery photo not found.' });
      return;
    }
    db.gallery = next;
    writeDatabase(db);
    res.status(204).end();
  });

  app.put('/api/admin/config', requireAdminAuth, (req, res) => {
    const db = readDatabase();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const rawPhone =
      typeof body.whatsappNumber === 'string'
        ? body.whatsappNumber.trim()
        : db.businessConfig.whatsappNumber;
    const cleanedPhone = rawPhone ? sanitizeWhatsAppDigits(rawPhone) : '';
    if (rawPhone && !cleanedPhone) {
      res.status(400).json({
        message: 'Please provide a valid WhatsApp phone number (10 to 15 digits) or leave blank.',
      });
      return;
    }

    const rawContactPhone =
      typeof body.contactPhone === 'string'
        ? body.contactPhone.trim()
        : db.businessConfig.contactPhone;
    const cleanedContactPhone = rawContactPhone ? sanitizeWhatsAppDigits(rawContactPhone) : '';
    if (rawContactPhone && !cleanedContactPhone) {
      res.status(400).json({
        message: 'Please provide a valid calling phone number (10 to 15 digits) or leave blank.',
      });
      return;
    }

    const rawEmail =
      typeof body.contactEmail === 'string'
        ? body.contactEmail.trim()
        : db.businessConfig.contactEmail;
    if (rawEmail && (rawEmail.length > 120 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(rawEmail))) {
      res.status(400).json({
        message: 'Please enter a valid contact email address or leave blank.',
      });
      return;
    }

    const rawInsta =
      typeof body.instagramHandle === 'string'
        ? body.instagramHandle.trim()
        : db.businessConfig.instagramHandle;
    const rawFb =
      typeof body.facebookPage === 'string'
        ? body.facebookPage.trim()
        : db.businessConfig.facebookPage;

    const isSafeSocialValue = (val: string) => {
      if (!val) return true;
      if (/^(javascript|data|vbscript):/i.test(val)) return false;
      if (/^https?:\/\//i.test(val)) return isSafeMediaUrl(val);
      return !/[<>]/.test(val);
    };

    if (!isSafeSocialValue(rawFb) || !isSafeSocialValue(rawInsta)) {
      res.status(400).json({ message: 'Social links must be clean handles or http/https URLs.' });
      return;
    }

    const rawHero =
      typeof body.heroImageSrc === 'string'
        ? body.heroImageSrc.trim()
        : db.businessConfig.heroImageSrc;
    if (rawHero && !isSafeMediaUrl(rawHero)) {
      res.status(400).json({ message: 'Hero image must be a valid local asset path or http/https URL.' });
      return;
    }

    db.businessConfig = {
      ...db.businessConfig,
      whatsappNumber: cleanedPhone,
      contactPhone: cleanedContactPhone,
      contactEmail: rawEmail,
      instagramHandle: rawInsta,
      facebookPage: rawFb,
      heroImageSrc: rawHero || '/src/assets/images/hero_floral_mandap_1796799438053.jpg',
    };

    writeDatabase(db);
    res.json(db.businessConfig);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ASH EVENTS server running on http://localhost:${PORT}`);
  });
}

startServer();
