import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  ImagePlus,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createAdminGalleryItem,
  createAdminService,
  createAdminSubcategory,
  deleteAdminEnquiry,
  deleteAdminGalleryItem,
  deleteAdminService,
  deleteAdminSubcategory,
  fetchAdminAuthStatus,
  fetchAdminEnquiries,
  loginAdminWithPassword,
  saveAdminBusinessConfig,
  setupFirstAdminPassword,
  updateAdminEnquiry,
  updateAdminService,
  updateAdminSubcategory,
  type AdminAuthStatus,
  type AdminEnquiryRecord,
  type BookingOverviewMetrics,
} from '../api/adminApi';
import type { BusinessContactConfig } from '../config/businessConfig';
import type {
  GalleryItem,
  ServiceCategory,
  ServiceId,
  SubcategoryItem,
} from '../data/servicesData';
import { buildWhatsAppUrl, type BookingStatus } from '../utils/enquiryLogic';
import { MediaFrame } from './ArtworkFallbacks';

interface AdminDashboardPageProps {
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  services: ServiceCategory[];
  gallery: GalleryItem[];
  businessConfig: BusinessContactConfig;
  onCatalogMutated: () => Promise<void>;
  onConfigUpdated: (nextConfig: BusinessContactConfig) => void;
  onBackToSite: () => void;
}

type AdminTab = 'enquiries' | 'services' | 'gallery' | 'settings';

const STATUS_OPTIONS: BookingStatus[] = [
  'PENDING',
  'CONTACTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
];

const STATUS_TEXT_CLASS: Record<BookingStatus, string> = {
  PENDING: 'text-[#9A5B13]',
  CONTACTED: 'text-[#1D4E89]',
  CONFIRMED: 'text-[#2E6F40]',
  COMPLETED: 'text-[#6B2748]',
  CANCELLED: 'text-[#9E2A3B]',
};

const COVER_IMAGE_PRESETS = [
  { label: 'Floral Mandap Setup', url: '/src/assets/images/hero_floral_mandap_1796799438053.jpg' },
  { label: 'Pastel Balloon Arch', url: '/src/assets/images/service_balloon_decor_1796799437009.jpg' },
  { label: 'Floral Stage & Drapes', url: '/src/assets/images/service_flower_stage_1796799437753.jpg' },
  { label: 'Bridal Mehndi Art', url: '/src/assets/images/service_mehndi_art_1796799438341.jpg' },
  { label: 'Bridal Makeup Look', url: '/src/assets/images/service_bridal_makeup_1796799440129.jpg' },
];

export function AdminDashboardPage({
  adminToken,
  onAdminTokenChange,
  services,
  gallery,
  businessConfig,
  onCatalogMutated,
  onConfigUpdated,
  onBackToSite,
}: AdminDashboardPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [statusFeedback, setStatusFeedback] = useState<string>('');
  const [actionError, setActionError] = useState<string>('');

  // Enquiries state
  const [enquiries, setEnquiries] = useState<AdminEnquiryRecord[]>([]);
  const [metrics, setMetrics] = useState<BookingOverviewMetrics>({
    total: 0,
    pending: 0,
    contacted: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>('PENDING');
  const [editInternalQuote, setEditInternalQuote] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  // Services & Subcategories state
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>(
    services[0]?.id ?? 'balloon-decoration'
  );
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceTagline, setNewServiceTagline] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceImg, setNewServiceImg] = useState('');
  const [editingServiceId, setEditingServiceId] = useState<ServiceId | null>(null);

  const [newSubName, setNewSubName] = useState('');
  const [newSubSuitability, setNewSubSuitability] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [editingSubId, setEditingSubId] = useState<string | null>(null);

  // Gallery add state
  const [galTitle, setGalTitle] = useState('');
  const [galCategoryId, setGalCategoryId] = useState<ServiceId>(
    services[0]?.id ?? 'flower-decoration'
  );
  const [galSubcategoryName, setGalSubcategoryName] = useState(
    services[0]?.subcategories[0]?.name ?? ''
  );
  const [galLocation, setGalLocation] = useState<'Amravati' | 'Yavatmal'>('Amravati');
  const [galCaption, setGalCaption] = useState('');
  const [galImageSrc, setGalImageSrc] = useState(COVER_IMAGE_PRESETS[0].url);

  // Business settings state
  const [whatsappDraft, setWhatsappDraft] = useState(businessConfig.whatsappNumber);
  const [contactPhoneDraft, setContactPhoneDraft] = useState(businessConfig.contactPhone);
  const [contactEmailDraft, setContactEmailDraft] = useState(businessConfig.contactEmail);
  const [instaDraft, setInstaDraft] = useState(businessConfig.instagramHandle);
  const [fbDraft, setFbDraft] = useState(businessConfig.facebookPage);
  const [heroImageDraft, setHeroImageDraft] = useState(businessConfig.heroImageSrc);

  useEffect(() => {
    setWhatsappDraft(businessConfig.whatsappNumber);
    setContactPhoneDraft(businessConfig.contactPhone);
    setContactEmailDraft(businessConfig.contactEmail);
    setInstaDraft(businessConfig.instagramHandle);
    setFbDraft(businessConfig.facebookPage);
    setHeroImageDraft(businessConfig.heroImageSrc);
  }, [businessConfig]);

  useEffect(() => {
    let active = true;
    setAuthLoading(true);
    fetchAdminAuthStatus(adminToken)
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (adminToken && !status.authenticated) {
          onAdminTokenChange(null);
        }
      })
      .catch(() => {
        if (active) setAuthError('Could not connect to admin authentication service.');
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken, onAdminTokenChange]);

  const loadEnquiriesData = async (token: string) => {
    try {
      const data = await fetchAdminEnquiries(token, {
        status: statusFilter,
        search: enquirySearch,
      });
      setEnquiries(data.enquiries);
      setMetrics(data.metrics);
      if (data.enquiries.length > 0 && !selectedEnquiryId) {
        const first = data.enquiries[0];
        setSelectedEnquiryId(first.id);
        setEditStatus(first.status);
        setEditInternalQuote(first.internalQuoteNote ?? '');
        setEditAdminNotes(first.adminNotes ?? '');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to fetch enquiries.');
    }
  };

  useEffect(() => {
    if (!adminToken) return;
    loadEnquiriesData(adminToken);
  }, [adminToken, statusFilter, enquirySearch]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedEnquiryId) ?? null,
    [enquiries, selectedEnquiryId]
  );

  const activeManagedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  const flashSuccess = (msg: string) => {
    setActionError('');
    setStatusFeedback(msg);
    window.setTimeout(() => setStatusFeedback(''), 3500);
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const session = await setupFirstAdminPassword(passwordInput);
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAdminTokenChange(session.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput) {
      setAuthError('Enter your administrator password.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const session = await loginAdminWithPassword(passwordInput);
      setPasswordInput('');
      onAdminTokenChange(session.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSelectEnquiry = (record: AdminEnquiryRecord) => {
    setSelectedEnquiryId(record.id);
    setEditStatus(record.status);
    setEditInternalQuote(record.internalQuoteNote ?? '');
    setEditAdminNotes(record.adminNotes ?? '');
  };

  const handleSaveEnquiryUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !selectedEnquiry) return;
    setSavingEnquiry(true);
    setActionError('');
    try {
      const updated = await updateAdminEnquiry(adminToken, selectedEnquiry.id, {
        status: editStatus,
        internalQuoteNote: editInternalQuote,
        adminNotes: editAdminNotes,
      });
      setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      await loadEnquiriesData(adminToken);
      await onCatalogMutated();
      flashSuccess(`Updated ${updated.referenceCode} to ${updated.status}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save booking changes.');
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!adminToken) return;
    try {
      await deleteAdminEnquiry(adminToken, id);
      if (selectedEnquiryId === id) setSelectedEnquiryId(null);
      await loadEnquiriesData(adminToken);
      await onCatalogMutated();
      flashSuccess('Enquiry removed.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to remove enquiry.');
    }
  };

  const handleSaveServiceForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    try {
      if (editingServiceId) {
        await updateAdminService(adminToken, editingServiceId, {
          name: newServiceName,
          shortTagline: newServiceTagline,
          description: newServiceDesc,
          imageSrc: newServiceImg,
        });
        flashSuccess('Service updated.');
      } else {
        const created = await createAdminService(adminToken, {
          name: newServiceName,
          shortTagline: newServiceTagline,
          description: newServiceDesc,
          imageSrc: newServiceImg,
        });
        setSelectedServiceId(created.id);
        flashSuccess(`Added service "${created.name}".`);
      }
      setEditingServiceId(null);
      setNewServiceName('');
      setNewServiceTagline('');
      setNewServiceDesc('');
      setNewServiceImg('');
      await onCatalogMutated();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save service.');
    }
  };

  const handleDeleteService = async (serviceId: ServiceId) => {
    if (!adminToken) return;
    try {
      await deleteAdminService(adminToken, serviceId);
      await onCatalogMutated();
      flashSuccess('Service deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete service.');
    }
  };

  const handleSaveSubcategoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !activeManagedService) return;
    setActionError('');
    try {
      if (editingSubId) {
        await updateAdminSubcategory(adminToken, activeManagedService.id, editingSubId, {
          name: newSubName,
          suitabilityNote: newSubSuitability,
          description: newSubDesc,
        });
        flashSuccess('Subcategory updated.');
      } else {
        await createAdminSubcategory(adminToken, activeManagedService.id, {
          name: newSubName,
          suitabilityNote: newSubSuitability,
          description: newSubDesc,
        });
        flashSuccess('Subcategory added.');
      }
      setEditingSubId(null);
      setNewSubName('');
      setNewSubSuitability('');
      setNewSubDesc('');
      await onCatalogMutated();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save subcategory.');
    }
  };

  const handleDeleteSubcategory = async (serviceId: ServiceId, subId: string) => {
    if (!adminToken) return;
    try {
      await deleteAdminSubcategory(adminToken, serviceId, subId);
      await onCatalogMutated();
      flashSuccess('Subcategory deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete subcategory.');
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    try {
      await createAdminGalleryItem(adminToken, {
        title: galTitle,
        categoryId: galCategoryId,
        subcategoryName: galSubcategoryName,
        location: galLocation,
        caption: galCaption,
        imageSrc: galImageSrc,
      });
      setGalTitle('');
      setGalCaption('');
      await onCatalogMutated();
      flashSuccess('Gallery photo added.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not add gallery photo.');
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!adminToken) return;
    try {
      await deleteAdminGalleryItem(adminToken, id);
      await onCatalogMutated();
      flashSuccess('Gallery photo removed.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not remove photo.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    try {
      const updated = await saveAdminBusinessConfig(adminToken, {
        whatsappNumber: whatsappDraft,
        contactPhone: contactPhoneDraft,
        contactEmail: contactEmailDraft,
        instagramHandle: instaDraft,
        facebookPage: fbDraft,
        heroImageSrc: heroImageDraft,
      });
      onConfigUpdated(updated);
      flashSuccess('Business contact, socials, and hero banner settings updated.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save settings.');
    }
  };

  // --- Unauthenticated Login / First-Run Setup View ---
  if (!adminToken) {
    const isSetup = Boolean(authStatus?.requiresSetup);
    return (
      <div className="bg-[#FAF7F4] py-16 sm:py-24">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-[#E5D3CE] bg-[#FFFDFB] p-7 sm:p-8">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#8C4563]">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>ASH EVENTS · Business Owner Portal</span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-semibold text-[#2D1E26]">
              {authLoading
                ? 'Checking Portal Access'
                : isSetup
                ? 'Create Administrator Password'
                : 'Administrator Sign In'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-[#523B46]">
              {isSetup
                ? 'Set your initial owner password to protect customer enquiries, private quotations, and service management.'
                : 'Sign in to review pending enquiries, assign private quotations, update booking statuses, and manage services.'}
            </p>

            {authError && (
              <div
                className="mt-4 rounded-lg border border-[#E5B8BF] bg-[#FDF2F4] px-3.5 py-2.5 text-sm text-[#8F2435]"
                role="alert"
              >
                {authError}
              </div>
            )}

            {!authLoading && (
              <form
                onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
                className="mt-6 space-y-4"
              >
                <div>
                  <label htmlFor="admin-password" className="block text-sm font-medium text-[#3D2833]">
                    {isSetup ? 'New Administrator Password' : 'Administrator Password'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    minLength={isSetup ? 8 : 1}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={isSetup ? 'At least 8 characters' : 'Enter admin password'}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                </div>

                {isSetup && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-sm font-medium text-[#3D2833]"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="admin-password-confirm"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      placeholder="Re-enter password"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-semibold text-[#FFFDFB] transition-colors hover:bg-[#531C37] disabled:opacity-60"
                >
                  {submittingAuth
                    ? 'Verifying...'
                    : isSetup
                    ? 'Save Password & Enter Dashboard'
                    : 'Sign In to Dashboard'}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-[#EAE0DC] pt-4 text-center">
              <button
                type="button"
                onClick={onBackToSite}
                className="text-xs font-medium text-[#6B2748] underline-offset-4 hover:underline"
              >
                Return to ASH EVENTS Public Website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Admin Workspace ---
  return (
    <div className="bg-[#FAF7F4] py-8 sm:py-10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Top Bar Contract */}
        <div className="flex flex-col gap-4 border-b border-[#E8DCD8] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#8C4563]">
              ASH EVENTS / Admin Dashboard
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#2D1E26]">
              Studio Operations &amp; Booking Console
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-4 py-2 text-sm font-medium text-[#4A1C33] hover:bg-[#F5E7E3] whitespace-nowrap shrink-0"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => onAdminTokenChange(null)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-4 py-2 text-sm font-medium text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Overview KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-4">
            <p className="text-xs font-medium text-[#7A616D]">Total Enquiries</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#2D1E26] tabular-nums">
              {metrics.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-4">
            <p className="text-xs font-medium text-[#9A5B13]">Pending Bookings</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#9A5B13] tabular-nums">
              {metrics.pending}
            </p>
          </div>
          <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-4">
            <p className="text-xs font-medium text-[#2E6F40]">Confirmed Bookings</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#2E6F40] tabular-nums">
              {metrics.confirmed}
            </p>
          </div>
          <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-4">
            <p className="text-xs font-medium text-[#6B2748]">Completed Bookings</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#6B2748] tabular-nums">
              {metrics.completed}
            </p>
          </div>
        </div>

        {/* Admin Section Tabs */}
        <div
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E8DCD8] pb-4"
          role="tablist"
          aria-label="Admin sections"
        >
          {(
            [
              { id: 'enquiries', label: 'Enquiries & Bookings' },
              { id: 'services', label: 'Services & Subcategories' },
              { id: 'gallery', label: 'Gallery Manager' },
              { id: 'settings', label: 'Business Settings' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#6B2748] text-[#FFFDFB]'
                    : 'border border-[#E8DCD8] bg-[#FFFDFB] text-[#4A323D] hover:bg-[#F5E7E3]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {statusFeedback && (
          <div
            className="mt-4 flex items-center gap-2 rounded-lg border border-[#BBD3C1] bg-[#F3FAF5] px-4 py-2.5 text-sm font-medium text-[#1E4A2B]"
            role="status"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusFeedback}</span>
          </div>
        )}

        {actionError && (
          <div
            className="mt-4 rounded-lg border border-[#E5B8BF] bg-[#FDF2F4] px-4 py-2.5 text-sm font-medium text-[#8F2435]"
            role="alert"
          >
            {actionError}
          </div>
        )}

        {/* TAB 1: Enquiries & Bookings Management */}
        {activeTab === 'enquiries' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A616D]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search reference, customer, mobile, city..."
                    aria-label="Search customer enquiries"
                    className="min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] pr-3 pl-9 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter enquiries by booking status"
                  className="min-h-[40px] rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-8 text-center">
                  <p className="font-display text-xl font-semibold text-[#2D1E26]">
                    No enquiries match the current filter
                  </p>
                  <p className="mt-1 text-sm text-[#5E4753]">
                    New customer submissions from the Contact page automatically arrive here in Pending status.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#E8DCD8] bg-[#FFFDFB]">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E8DCD8] bg-[#FAF7F4] text-xs font-semibold text-[#5E4753]">
                        <th className="px-4 py-3">Ref &amp; Customer</th>
                        <th className="px-4 py-3">Service</th>
                        <th className="px-4 py-3">Date &amp; City</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0E6E3]">
                      {enquiries.map((item) => {
                        const isSelected = item.id === selectedEnquiryId;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => handleSelectEnquiry(item)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#FBF1EE]' : 'hover:bg-[#FAF7F4]'
                            }`}
                          >
                            <td className="px-4 py-3 align-top">
                              <p className="text-xs font-semibold text-[#4A1C33] tabular-nums">
                                {item.referenceCode}
                              </p>
                              <p className="font-medium text-[#2D1E26]">{item.customerName}</p>
                              <p className="text-xs text-[#7A616D] tabular-nums">
                                {item.mobileNumber}
                              </p>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <p className="font-medium text-[#2D1E26]">{item.mainServiceName}</p>
                              <p className="text-xs text-[#5E4753]">{item.subcategoryName}</p>
                            </td>
                            <td className="px-4 py-3 align-top tabular-nums">
                              <p className="text-[#2D1E26]">{item.eventDate}</p>
                              <p className="text-xs text-[#5E4753]">{item.eventLocation}</p>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <span
                                className={`text-xs font-semibold ${STATUS_TEXT_CLASS[item.status]}`}
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Enquiry Detail & Status Inspector */}
            <div className="lg:col-span-5">
              {selectedEnquiry ? (
                <div className="rounded-xl border border-[#E5D3CE] bg-[#FFFDFB] p-6">
                  <div className="flex items-start justify-between gap-3 border-b border-[#E8DCD8] pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#8C4563] tabular-nums">
                        {selectedEnquiry.referenceCode}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-semibold text-[#2D1E26]">
                        {selectedEnquiry.customerName}
                      </h2>
                      <p className="text-xs text-[#5E4753] tabular-nums">
                        {selectedEnquiry.mobileNumber}
                        {selectedEnquiry.email ? ` · ${selectedEnquiry.email}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                      aria-label={`Delete enquiry ${selectedEnquiry.referenceCode}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E8DCD8] text-[#9E2A3B] hover:bg-[#FDF2F4]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm text-[#3D2833]">
                    <p>
                      <strong>Service:</strong> {selectedEnquiry.mainServiceName} —{' '}
                      {selectedEnquiry.subcategoryName}
                    </p>
                    <p className="tabular-nums">
                      <strong>Event:</strong> {selectedEnquiry.eventType} on{' '}
                      {selectedEnquiry.eventDate} ({selectedEnquiry.eventLocation})
                    </p>
                    {selectedEnquiry.description && (
                      <p className="pt-1 text-xs leading-relaxed text-[#523B46]">
                        <strong>Customer Notes:</strong> {selectedEnquiry.description}
                      </p>
                    )}
                  </div>

                  {/* Direct WhatsApp Reply to Customer */}
                  {(() => {
                    const replyMsg = [
                      `Namaste ${selectedEnquiry.customerName},`,
                      `Regarding your ASH EVENTS enquiry (${selectedEnquiry.referenceCode}) for ${selectedEnquiry.mainServiceName} — ${selectedEnquiry.subcategoryName} on ${selectedEnquiry.eventDate} (${selectedEnquiry.eventLocation}).`,
                      editInternalQuote.trim()
                        ? `Customised Quotation: ${editInternalQuote.trim()}`
                        : 'We have reviewed your requirements and would love to discuss your customised quotation.',
                    ].join('\n');
                    const customerWaUrl = buildWhatsAppUrl(selectedEnquiry.mobileNumber, replyMsg);
                    if (!customerWaUrl) return null;
                    return (
                      <div className="mt-4">
                        <a
                          href={customerWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-[#2E6F40] bg-[#F3FAF5] px-4 py-2 text-sm font-semibold text-[#1E4A2B] hover:bg-[#E7F5EB]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Contact Customer on WhatsApp</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    );
                  })()}

                  <form
                    onSubmit={handleSaveEnquiryUpdate}
                    className="mt-5 space-y-4 border-t border-[#E8DCD8] pt-4"
                  >
                    <div>
                      <label
                        htmlFor="admin-booking-status"
                        className="block text-xs font-semibold text-[#3D2833]"
                      >
                        Booking Status
                      </label>
                      <select
                        id="admin-booking-status"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-internal-quote"
                        className="block text-xs font-semibold text-[#3D2833]"
                      >
                        Internal Quotation / Package Note (Private to Admin)
                      </label>
                      <input
                        id="admin-internal-quote"
                        type="text"
                        value={editInternalQuote}
                        onChange={(e) => setEditInternalQuote(e.target.value)}
                        placeholder="e.g. Custom pastel mandap quote discussed"
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-followup-notes"
                        className="block text-xs font-semibold text-[#3D2833]"
                      >
                        Follow-up Notes
                      </label>
                      <textarea
                        id="admin-followup-notes"
                        rows={3}
                        value={editAdminNotes}
                        onChange={(e) => setEditAdminNotes(e.target.value)}
                        placeholder="Venue call summary, floral colour preferences, timing notes..."
                        className="mt-1 w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] p-3 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingEnquiry}
                      className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#6B2748] px-4 py-2 text-sm font-semibold text-[#FFFDFB] hover:bg-[#531C37] disabled:opacity-60"
                    >
                      {savingEnquiry ? 'Saving...' : 'Save Booking Status & Notes'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-8 text-center text-sm text-[#5E4753]">
                  Select any enquiry row to review details, update status, or send a custom WhatsApp quotation.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Services & Subcategories CRUD */}
        {activeTab === 'services' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-5">
                <h2 className="font-display text-2xl font-semibold text-[#2D1E26]">
                  {editingServiceId ? 'Edit Main Service' : 'Add Main Service'}
                </h2>
                <form onSubmit={handleSaveServiceForm} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="svc-name" className="block text-xs font-medium text-[#3D2833]">
                      Service Name
                    </label>
                    <input
                      id="svc-name"
                      type="text"
                      required
                      value={newServiceName}
                      onChange={(e) => setNewServiceName(e.target.value)}
                      placeholder="e.g. Haldi & Sangeet Decor"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm text-[#2D1E26]"
                    />
                  </div>
                  <div>
                    <label htmlFor="svc-tagline" className="block text-xs font-medium text-[#3D2833]">
                      Short Tagline
                    </label>
                    <input
                      id="svc-tagline"
                      type="text"
                      required
                      value={newServiceTagline}
                      onChange={(e) => setNewServiceTagline(e.target.value)}
                      placeholder="Marigold canopies & pastel seating"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm text-[#2D1E26]"
                    />
                  </div>
                  <div>
                    <label htmlFor="svc-desc" className="block text-xs font-medium text-[#3D2833]">
                      Description
                    </label>
                    <textarea
                      id="svc-desc"
                      rows={3}
                      required
                      value={newServiceDesc}
                      onChange={(e) => setNewServiceDesc(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] p-3 text-sm text-[#2D1E26]"
                    />
                  </div>
                  <div>
                    <label htmlFor="svc-img" className="block text-xs font-medium text-[#3D2833]">
                      Cover Image Path or URL (Optional)
                    </label>
                    <input
                      id="svc-img"
                      type="text"
                      value={newServiceImg}
                      onChange={(e) => setNewServiceImg(e.target.value)}
                      placeholder="/src/assets/images/service_flower_stage_1796799437753.jpg"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm text-[#2D1E26]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-4 py-2 text-sm font-semibold text-[#FFFDFB]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{editingServiceId ? 'Update Service' : 'Add Service'}</span>
                    </button>
                    {editingServiceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(null);
                          setNewServiceName('');
                          setNewServiceTagline('');
                          setNewServiceDesc('');
                          setNewServiceImg('');
                        }}
                        className="min-h-[40px] rounded-md border border-[#D8C4C0] px-3 text-xs font-medium text-[#4A1C33]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-5">
                <h3 className="font-display text-xl font-semibold text-[#2D1E26]">
                  Main Services ({services.length})
                </h3>
                <ul className="mt-3 divide-y divide-[#F0E6E3]">
                  {services.map((svc) => {
                    const isSelected = svc.id === activeManagedService?.id;
                    return (
                      <li
                        key={svc.id}
                        className={`flex items-center justify-between gap-2 py-2.5 ${
                          isSelected ? 'text-[#6B2748] font-semibold' : 'text-[#2D1E26]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedServiceId(svc.id)}
                          className="flex-1 text-left text-sm"
                        >
                          {svc.editorialNumber}. {svc.name}{' '}
                          <span className="text-xs font-normal text-[#7A616D] tabular-nums">
                            ({svc.subcategories.length})
                          </span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(svc.id);
                              setNewServiceName(svc.name);
                              setNewServiceTagline(svc.shortTagline);
                              setNewServiceDesc(svc.description);
                              setNewServiceImg(svc.imageSrc ?? '');
                            }}
                            aria-label={`Edit ${svc.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E8DCD8] text-[#4A1C33] hover:bg-[#FAF7F4]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {services.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc.id)}
                              aria-label={`Delete ${svc.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E8DCD8] text-[#9E2A3B] hover:bg-[#FDF2F4]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Subcategories Editor for Selected Service */}
            <div className="lg:col-span-7 space-y-5">
              {activeManagedService && (
                <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-6">
                  <div className="border-b border-[#E8DCD8] pb-4">
                    <p className="text-xs font-semibold text-[#8C4563]">
                      Subcategories Manager
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold text-[#2D1E26]">
                      {activeManagedService.name} Options ({activeManagedService.subcategories.length})
                    </h2>
                  </div>

                  <form
                    onSubmit={handleSaveSubcategoryForm}
                    className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E8DCD8] bg-[#FAF7F4] p-4 sm:grid-cols-2"
                  >
                    <div>
                      <label htmlFor="sub-name" className="block text-xs font-medium text-[#3D2833]">
                        Subcategory Name
                      </label>
                      <input
                        id="sub-name"
                        type="text"
                        required
                        value={newSubName}
                        onChange={(e) => setNewSubName(e.target.value)}
                        placeholder="e.g. Haldi Flower Backdrop"
                        className="mt-1 min-h-[38px] w-full rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sub-suitability"
                        className="block text-xs font-medium text-[#3D2833]"
                      >
                        Venue Suitability Note
                      </label>
                      <input
                        id="sub-suitability"
                        type="text"
                        value={newSubSuitability}
                        onChange={(e) => setNewSubSuitability(e.target.value)}
                        placeholder="e.g. Home Courtyard & Lawn"
                        className="mt-1 min-h-[38px] w-full rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="sub-desc" className="block text-xs font-medium text-[#3D2833]">
                        Description
                      </label>
                      <input
                        id="sub-desc"
                        type="text"
                        required
                        value={newSubDesc}
                        onChange={(e) => setNewSubDesc(e.target.value)}
                        placeholder="Fresh marigold and rose floral arrangement..."
                        className="mt-1 min-h-[38px] w-full rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-sm"
                      />
                    </div>
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-4 py-2 text-xs font-semibold text-[#FFFDFB]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{editingSubId ? 'Save Subcategory' : 'Add Subcategory'}</span>
                      </button>
                      {editingSubId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSubId(null);
                            setNewSubName('');
                            setNewSubSuitability('');
                            setNewSubDesc('');
                          }}
                          className="min-h-[38px] rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-xs font-medium text-[#4A1C33]"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <ul className="mt-5 divide-y divide-[#F0E6E3]">
                    {activeManagedService.subcategories.map((sub: SubcategoryItem) => (
                      <li key={sub.id} className="flex items-start justify-between gap-4 py-3">
                        <div>
                          <p className="text-sm font-semibold text-[#2D1E26]">{sub.name}</p>
                          <p className="text-xs text-[#8C4563]">{sub.suitabilityNote}</p>
                          <p className="mt-0.5 text-xs text-[#523B46]">{sub.description}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubId(sub.id);
                              setNewSubName(sub.name);
                              setNewSubSuitability(sub.suitabilityNote);
                              setNewSubDesc(sub.description);
                            }}
                            aria-label={`Edit ${sub.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E8DCD8] text-[#4A1C33] hover:bg-[#FAF7F4]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubcategory(activeManagedService.id, sub.id)}
                            aria-label={`Delete ${sub.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E8DCD8] text-[#9E2A3B] hover:bg-[#FDF2F4]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Gallery Manager */}
        {activeTab === 'gallery' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-5">
                <h2 className="font-display text-2xl font-semibold text-[#2D1E26]">
                  Add Gallery Photograph
                </h2>
                <form onSubmit={handleAddGalleryItem} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="gal-title" className="block text-xs font-medium text-[#3D2833]">
                      Setup Title
                    </label>
                    <input
                      id="gal-title"
                      type="text"
                      required
                      value={galTitle}
                      onChange={(e) => setGalTitle(e.target.value)}
                      placeholder="e.g. Marigold Haldi Courtyard"
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gal-cat" className="block text-xs font-medium text-[#3D2833]">
                      Service Category
                    </label>
                    <select
                      id="gal-cat"
                      value={galCategoryId}
                      onChange={(e) => {
                        const nextId = e.target.value as ServiceId;
                        setGalCategoryId(nextId);
                        const svc = services.find((s) => s.id === nextId);
                        setGalSubcategoryName(svc?.subcategories[0]?.name ?? '');
                      }}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="gal-sub" className="block text-xs font-medium text-[#3D2833]">
                      Subcategory Label
                    </label>
                    <input
                      id="gal-sub"
                      type="text"
                      required
                      value={galSubcategoryName}
                      onChange={(e) => setGalSubcategoryName(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gal-loc" className="block text-xs font-medium text-[#3D2833]">
                      City Location
                    </label>
                    <select
                      id="gal-loc"
                      value={galLocation}
                      onChange={(e) => setGalLocation(e.target.value as 'Amravati' | 'Yavatmal')}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                    >
                      <option value="Amravati">Amravati</option>
                      <option value="Yavatmal">Yavatmal</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="gal-img" className="block text-xs font-medium text-[#3D2833]">
                      Image Asset Path or HTTPS URL
                    </label>
                    <input
                      id="gal-img"
                      type="text"
                      value={galImageSrc}
                      onChange={(e) => setGalImageSrc(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="gal-caption" className="block text-xs font-medium text-[#3D2833]">
                      Caption
                    </label>
                    <textarea
                      id="gal-caption"
                      rows={3}
                      required
                      value={galCaption}
                      onChange={(e) => setGalCaption(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] p-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#6B2748] px-4 py-2 text-sm font-semibold text-[#FFFDFB]"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Gallery</span>
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-[#E8DCD8] bg-[#FFFDFB]"
                  >
                    <div className="aspect-[16/10] overflow-hidden border-b border-[#E8DCD8]">
                      <MediaFrame
                        imageSrc={item.imageSrc}
                        artworkVariant={item.artworkVariant}
                        alt={item.title}
                        fallbackTitle={item.title}
                        imgClassName={item.imgFocalClass ?? ''}
                      />
                    </div>
                    <div className="flex flex-1 items-start justify-between gap-3 p-4">
                      <div>
                        <p className="text-xs text-[#8C4563]">
                          {item.categoryLabel} · {item.location}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#2D1E26]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#5E4753]">{item.subcategoryName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#E8DCD8] text-[#9E2A3B] hover:bg-[#FDF2F4]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Business Contact Settings */}
        {activeTab === 'settings' && (
          <div className="mt-6 max-w-2xl rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-6 sm:p-7">
            <h2 className="font-display text-2xl font-semibold text-[#2D1E26]">
              Contact, Social Media &amp; Home Banner Settings
            </h2>
            <p className="mt-1 text-sm text-[#5E4753]">
              Update your calling number, WhatsApp number, email, Instagram, Facebook, and Home screen hero background image. Saved settings immediately appear in the Contact section and Footer.
            </p>

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cfg-contact-phone" className="block text-xs font-semibold text-[#3D2833]">
                    Calling Phone Number
                  </label>
                  <input
                    id="cfg-contact-phone"
                    type="tel"
                    value={contactPhoneDraft}
                    onChange={(e) => setContactPhoneDraft(e.target.value)}
                    placeholder="e.g. 98XXXXXXXX or +91 98XXXXXXXX"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="cfg-whatsapp" className="block text-xs font-semibold text-[#3D2833]">
                    WhatsApp Number (10 digits or 91XXXXXXXXXX)
                  </label>
                  <input
                    id="cfg-whatsapp"
                    type="tel"
                    value={whatsappDraft}
                    onChange={(e) => setWhatsappDraft(e.target.value)}
                    placeholder="Leave blank or enter 91XXXXXXXXXX"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cfg-contact-email" className="block text-xs font-semibold text-[#3D2833]">
                  Business Email Address
                </label>
                <input
                  id="cfg-contact-email"
                  type="email"
                  value={contactEmailDraft}
                  onChange={(e) => setContactEmailDraft(e.target.value)}
                  placeholder="e.g. hello@ashevents.in"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cfg-instagram" className="block text-xs font-semibold text-[#3D2833]">
                    Instagram Handle or URL
                  </label>
                  <input
                    id="cfg-instagram"
                    type="text"
                    value={instaDraft}
                    onChange={(e) => setInstaDraft(e.target.value)}
                    placeholder="@ash_events_amravati or https://instagram.com/..."
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cfg-facebook" className="block text-xs font-semibold text-[#3D2833]">
                    Facebook Page URL or Handle
                  </label>
                  <input
                    id="cfg-facebook"
                    type="text"
                    value={fbDraft}
                    onChange={(e) => setFbDraft(e.target.value)}
                    placeholder="https://facebook.com/yourpage or page slug"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-[#E8DCD8] pt-5">
                <label htmlFor="cfg-hero-image" className="block text-xs font-semibold text-[#3D2833]">
                  Home Screen Hero Background Image (Asset Path or HTTPS URL)
                </label>
                <input
                  id="cfg-hero-image"
                  type="text"
                  value={heroImageDraft}
                  onChange={(e) => setHeroImageDraft(e.target.value)}
                  placeholder="/src/assets/images/hero_floral_mandap_1796799438053.jpg"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] px-3 text-sm"
                />

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COVER_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setHeroImageDraft(preset.url)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        heroImageDraft === preset.url
                          ? 'border-[#6B2748] bg-[#6B2748] text-[#FFFDFB]'
                          : 'border-[#DCCBC6] bg-[#FAF7F4] text-[#4A1C33] hover:bg-[#F3E1DA]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3 overflow-hidden rounded-lg border border-[#E8DCD8] bg-[#FAF7F4]">
                  <div className="aspect-[21/9] w-full overflow-hidden">
                    <MediaFrame
                      imageSrc={heroImageDraft}
                      artworkVariant="special-occasions"
                      alt="Home hero banner preview"
                      fallbackTitle="Home Hero Preview"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#6B2748] px-5 py-2 text-sm font-semibold text-[#FFFDFB] hover:bg-[#531C37]"
              >
                Save Business Settings
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
