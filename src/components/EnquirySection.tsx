import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  DEFAULT_BUSINESS_CONFIG,
  buildMailtoHref,
  buildTelHref,
  formatPhoneDisplay,
  resolveFacebookUrl,
  resolveInstagramUrl,
  type BusinessContactConfig,
} from '../config/businessConfig';
import {
  EVENT_TYPES,
  SERVICES_CATALOG,
  type ServiceCategory,
  type ServiceId,
} from '../data/servicesData';
import {
  EnquiryApiValidationError,
  submitEnquiryToApi,
} from '../api/enquiriesApi';
import {
  createPendingEnquiry,
  formatWhatsAppEnquiryMessage,
  validateEnquiryForm,
  type EnquiryFormInput,
  type EnquiryValidationErrors,
  type SubmittedEnquiry,
} from '../utils/enquiryLogic';

interface EnquirySectionProps {
  services?: ServiceCategory[];
  preselectedServiceId: ServiceId | '';
  preselectedSubcategory: string;
  enquiries: SubmittedEnquiry[];
  onEnquirySubmitted: (enquiry: SubmittedEnquiry) => void;
  onOpenWhatsAppModal: (message: string) => void;
  configuredWhatsappNumber: string;
  businessConfig?: BusinessContactConfig;
}

const EMPTY_FORM: EnquiryFormInput = {
  customerName: '',
  mobileNumber: '',
  email: '',
  mainServiceId: 'flower-decoration',
  subcategoryName: 'Mandap Decoration',
  eventDate: '',
  eventLocation: 'Amravati',
  eventType: 'Wedding & Reception',
  description: '',
};

export function EnquirySection({
  services = SERVICES_CATALOG,
  preselectedServiceId,
  preselectedSubcategory,
  enquiries,
  onEnquirySubmitted,
  onOpenWhatsAppModal,
  configuredWhatsappNumber,
  businessConfig = DEFAULT_BUSINESS_CONFIG,
}: EnquirySectionProps) {
  const [form, setForm] = useState<EnquiryFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latestReceipt, setLatestReceipt] = useState<SubmittedEnquiry | null>(null);

  const getSubcategories = (serviceId: ServiceId | '') => {
    if (!serviceId) return [];
    return services.find((s) => s.id === serviceId)?.subcategories ?? [];
  };

  const getServiceLabel = (serviceId: ServiceId | '') => {
    if (!serviceId) return '';
    return services.find((s) => s.id === serviceId)?.name ?? '';
  };

  useEffect(() => {
    if (!preselectedServiceId) return;
    const subs = getSubcategories(preselectedServiceId);
    const chosenSub =
      preselectedSubcategory && subs.some((s) => s.name === preselectedSubcategory)
        ? preselectedSubcategory
        : subs[0]?.name ?? '';
    setForm((prev) => ({
      ...prev,
      mainServiceId: preselectedServiceId,
      subcategoryName: chosenSub,
    }));
    setErrors((prev) => ({ ...prev, mainServiceId: undefined, subcategoryName: undefined }));
  }, [preselectedServiceId, preselectedSubcategory, services]);

  const subcategories = getSubcategories(form.mainServiceId);
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleServiceChange = (nextServiceId: ServiceId | '') => {
    const nextSubs = getSubcategories(nextServiceId);
    setForm((prev) => ({
      ...prev,
      mainServiceId: nextServiceId,
      subcategoryName: nextSubs[0]?.name ?? '',
    }));
    setErrors((prev) => ({ ...prev, mainServiceId: undefined, subcategoryName: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateEnquiryForm(form, todayIso);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      let created: SubmittedEnquiry;
      try {
        created = await submitEnquiryToApi(form);
      } catch (err) {
        if (err instanceof EnquiryApiValidationError) {
          setErrors(err.fieldErrors);
          setSubmitError(err.message);
          return;
        }
        // Offline / static fallback preserves exact PENDING invariant cleanly
        created = createPendingEnquiry(form, enquiries.length);
      }

      onEnquirySubmitted(created);
      setLatestReceipt(created);
      setErrors({});
      setForm((prev) => ({
        ...prev,
        customerName: '',
        mobileNumber: '',
        email: '',
        description: '',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenWhatsAppWithForm = () => {
    const msg = formatWhatsAppEnquiryMessage({
      customerName: form.customerName,
      mainServiceName: getServiceLabel(form.mainServiceId),
      subcategoryName: form.subcategoryName,
      eventDate: form.eventDate,
      eventLocation: form.eventLocation,
      eventType: form.eventType,
      description: form.description,
    });
    onOpenWhatsAppModal(msg);
  };

  return (
    <section id="contact" className="border-b border-[#E8DCD8] bg-[#FFFDFB] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Enquiry Guidance & WhatsApp Contact */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
                Enquiry &amp; Customised Quote
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2D1E26] text-balance">
                Share Your Event Details for a Personalised Quotation
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#523B46]">
                Submitting an enquiry logs your request with <strong>Pending</strong> status. Our planner reviews availability and contacts you directly to discuss custom floral palettes, themes, and pricing.
              </p>
            </div>

            <div className="rounded-xl border border-[#E8DCD8] bg-[#FAF7F4] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold text-[#2D1E26]">
                  Direct WhatsApp &amp; Contact
                </h3>
                <div className="flex items-center gap-1.5 shrink-0" aria-label="Contact and social shortcuts">
                  {resolveInstagramUrl(businessConfig.instagramHandle) ? (
                    <a
                      href={resolveInstagramUrl(businessConfig.instagramHandle)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCCBC6] bg-[#FFFDFB] text-[#6B2748] transition-colors hover:bg-[#F3E1DA]"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      title="Instagram — set handle in Admin -> Business Settings"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E8DCD8] bg-[#FFFDFB] text-[#9A818D]"
                      aria-label="Instagram not configured yet"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  {resolveFacebookUrl(businessConfig.facebookPage) ? (
                    <a
                      href={resolveFacebookUrl(businessConfig.facebookPage)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      title="Facebook"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCCBC6] bg-[#FFFDFB] text-[#6B2748] transition-colors hover:bg-[#F3E1DA]"
                    >
                      <Facebook className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      title="Facebook — set link in Admin -> Business Settings"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E8DCD8] bg-[#FFFDFB] text-[#9A818D]"
                      aria-label="Facebook not configured yet"
                    >
                      <Facebook className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenWhatsAppWithForm}
                    aria-label="WhatsApp Enquiry"
                    title="WhatsApp Enquiry"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCCBC6] bg-[#FFFDFB] text-[#6B2748] transition-colors hover:bg-[#F3E1DA]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#523B46]">
                Prefer discussing moodboards or venue measurements directly? Reach ASH EVENTS by WhatsApp, call, email, or our social channels.
              </p>

              {(businessConfig.contactPhone || businessConfig.contactEmail) && (
                <div className="space-y-2 border-t border-[#E8DCD8] pt-3">
                  {businessConfig.contactPhone && buildTelHref(businessConfig.contactPhone) && (
                    <a
                      href={buildTelHref(businessConfig.contactPhone)!}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#4A1C33] hover:text-[#6B2748] hover:underline underline-offset-4 tabular-nums"
                    >
                      <Phone className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                      <span>{formatPhoneDisplay(businessConfig.contactPhone)}</span>
                    </a>
                  )}
                  {businessConfig.contactEmail && buildMailtoHref(businessConfig.contactEmail) && (
                    <a
                      href={buildMailtoHref(businessConfig.contactEmail)!}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#4A1C33] hover:text-[#6B2748] hover:underline underline-offset-4 break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#8C4563]" aria-hidden="true" />
                      <span>{businessConfig.contactEmail}</span>
                    </a>
                  )}
                </div>
              )}

              <p className="text-xs text-[#7A616D] tabular-nums">
                {configuredWhatsappNumber
                  ? `WhatsApp Destination: ${formatPhoneDisplay(configuredWhatsappNumber)}`
                  : 'WhatsApp Number: Configurable via Admin Settings or WhatsApp Enquiry'}
              </p>
              <button
                type="button"
                onClick={handleOpenWhatsAppWithForm}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#6B2748] bg-[#FFFDFB] px-5 py-2.5 text-sm font-semibold text-[#6B2748] transition-colors duration-150 hover:bg-[#FBF1EE] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Open WhatsApp Enquiry</span>
              </button>

              {(businessConfig.instagramHandle || businessConfig.facebookPage) && (
                <div className="flex flex-wrap gap-2.5 border-t border-[#E8DCD8] pt-3">
                  {businessConfig.instagramHandle &&
                    (resolveInstagramUrl(businessConfig.instagramHandle) ? (
                      <a
                        href={resolveInstagramUrl(businessConfig.instagramHandle)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#DCCBC6] bg-[#FFFDFB] px-3.5 py-2 text-xs font-semibold text-[#4A1C33] transition-colors hover:bg-[#F3E1DA]"
                      >
                        <Instagram className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                        <span>Instagram</span>
                        <ExternalLink className="h-3 w-3 text-[#7A616D]" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#E8DCD8] bg-[#FFFDFB] px-3.5 py-2 text-xs text-[#523B46]">
                        <Instagram className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                        <span>{businessConfig.instagramHandle}</span>
                      </span>
                    ))}

                  {businessConfig.facebookPage &&
                    (resolveFacebookUrl(businessConfig.facebookPage) ? (
                      <a
                        href={resolveFacebookUrl(businessConfig.facebookPage)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#DCCBC6] bg-[#FFFDFB] px-3.5 py-2 text-xs font-semibold text-[#4A1C33] transition-colors hover:bg-[#F3E1DA]"
                      >
                        <Facebook className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                        <span>Facebook</span>
                        <ExternalLink className="h-3 w-3 text-[#7A616D]" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#E8DCD8] bg-[#FFFDFB] px-3.5 py-2 text-xs text-[#523B46]">
                        <Facebook className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                        <span>{businessConfig.facebookPage}</span>
                      </span>
                    ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E8DCD8] bg-[#FBF3F0] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#4A1C33]">
                <MapPin className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                <span>Serving Regions</span>
              </div>
              <p className="text-sm text-[#523B46]">
                Amravati &amp; Yavatmal, Maharashtra, India
              </p>
              <div className="flex items-center gap-2 text-sm text-[#523B46]">
                <Clock className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                <span>Booking Confirmation: Admin Review Required (Never Auto-Confirmed)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E5D3CE] bg-[#FAF7F4] p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#2D1E26]">
                Event Enquiry Form
              </h3>
              <p className="mt-1 text-sm text-[#5E4753]">
                All enquiries start in Pending status until reviewed and confirmed by ASH EVENTS.
              </p>

              {submitError && (
                <div
                  className="mt-5 rounded-xl border border-[#E5B8BF] bg-[#FDF2F4] p-4 text-sm text-[#8F2435]"
                  role="alert"
                >
                  {submitError}
                </div>
              )}

              {latestReceipt && (
                <div
                  className="mt-5 rounded-xl border border-[#BBD3C1] bg-[#F3FAF5] p-4"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2E6F40]" aria-hidden="true" />
                    <div className="flex-1 text-sm">
                      <p className="font-semibold text-[#1E4A2B]">
                        Enquiry Received · Reference {latestReceipt.referenceCode}
                      </p>
                      <p className="mt-1 text-[#2E5B3B]">
                        Thank you, {latestReceipt.customerName}. Your request for{' '}
                        <strong>
                          {latestReceipt.mainServiceName} — {latestReceipt.subcategoryName}
                        </strong>{' '}
                        on {latestReceipt.eventDate} ({latestReceipt.eventLocation}) is saved with{' '}
                        <strong>Status: {latestReceipt.status}</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Customer Name */}
                <div>
                  <label htmlFor="enquiry-name" className="block text-sm font-medium text-[#3D2833]">
                    Customer Name <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="customerName"
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, customerName: e.target.value }));
                      setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }}
                    placeholder="Your full name"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.customerName}</p>
                  )}
                </div>

                {/* Mobile Number */}
                <div>
                  <label htmlFor="enquiry-mobile" className="block text-sm font-medium text-[#3D2833]">
                    Mobile Number <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <input
                    id="enquiry-mobile"
                    name="mobileNumber"
                    type="tel"
                    required
                    value={form.mobileNumber}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, mobileNumber: e.target.value }));
                      setErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                    }}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] tabular-nums focus:border-[#6B2748] focus:outline-none"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.mobileNumber}</p>
                  )}
                </div>

                {/* Email (Optional) */}
                <div>
                  <label htmlFor="enquiry-email" className="block text-sm font-medium text-[#3D2833]">
                    Email Address <span className="text-xs font-normal text-[#7A616D]">(Optional)</span>
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.email}</p>
                  )}
                </div>

                {/* Event Date */}
                <div>
                  <label htmlFor="enquiry-date" className="block text-sm font-medium text-[#3D2833]">
                    Event Date <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="enquiry-date"
                      name="eventDate"
                      type="date"
                      required
                      min={todayIso}
                      value={form.eventDate}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, eventDate: e.target.value }));
                        setErrors((prev) => ({ ...prev, eventDate: undefined }));
                      }}
                      className="min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] tabular-nums focus:border-[#6B2748] focus:outline-none"
                    />
                  </div>
                  {errors.eventDate && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.eventDate}</p>
                  )}
                </div>

                {/* Select Main Service */}
                <div>
                  <label htmlFor="enquiry-service" className="block text-sm font-medium text-[#3D2833]">
                    Select Main Service <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <select
                    id="enquiry-service"
                    name="mainServiceId"
                    required
                    value={form.mainServiceId}
                    onChange={(e) => handleServiceChange(e.target.value as ServiceId | '')}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  >
                    <option value="">Choose a service</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                  {errors.mainServiceId && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.mainServiceId}</p>
                  )}
                </div>

                {/* Select Subcategory */}
                <div>
                  <label htmlFor="enquiry-subcategory" className="block text-sm font-medium text-[#3D2833]">
                    Select Subcategory <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <select
                    id="enquiry-subcategory"
                    name="subcategoryName"
                    required
                    value={form.subcategoryName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, subcategoryName: e.target.value }));
                      setErrors((prev) => ({ ...prev, subcategoryName: undefined }));
                    }}
                    disabled={!form.mainServiceId}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none disabled:opacity-60"
                  >
                    {subcategories.length === 0 ? (
                      <option value="">Select a main service first</option>
                    ) : (
                      subcategories.map((sub) => (
                        <option key={sub.id} value={sub.name}>
                          {sub.name}
                        </option>
                      ))
                    )}
                  </select>
                  {errors.subcategoryName && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.subcategoryName}</p>
                  )}
                </div>

                {/* Event Location */}
                <div>
                  <label htmlFor="enquiry-location" className="block text-sm font-medium text-[#3D2833]">
                    Event Location <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <input
                    id="enquiry-location"
                    name="eventLocation"
                    type="text"
                    required
                    list="location-suggestions"
                    value={form.eventLocation}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, eventLocation: e.target.value }));
                      setErrors((prev) => ({ ...prev, eventLocation: undefined }));
                    }}
                    placeholder="Amravati, Yavatmal, or venue area"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                  <datalist id="location-suggestions">
                    <option value="Amravati" />
                    <option value="Yavatmal" />
                  </datalist>
                  {errors.eventLocation && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.eventLocation}</p>
                  )}
                </div>

                {/* Event Type */}
                <div>
                  <label htmlFor="enquiry-type" className="block text-sm font-medium text-[#3D2833]">
                    Event Type <span className="text-[#9E2A3B]">*</span>
                  </label>
                  <select
                    id="enquiry-type"
                    name="eventType"
                    required
                    value={form.eventType}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, eventType: e.target.value }));
                      setErrors((prev) => ({ ...prev, eventType: undefined }));
                    }}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] px-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.eventType && (
                    <p className="mt-1 text-xs font-medium text-[#9E2A3B]">{errors.eventType}</p>
                  )}
                </div>

                {/* Event Description / Requirements */}
                <div className="sm:col-span-2">
                  <label htmlFor="enquiry-description" className="block text-sm font-medium text-[#3D2833]">
                    Event Description / Requirements
                  </label>
                  <textarea
                    id="enquiry-description"
                    name="description"
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Share your preferred colour theme (e.g., blush pink, peach, lavender), venue size, timing, or custom requests..."
                    className="mt-1.5 w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] p-3.5 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
                  <p className="text-xs text-[#7A616D]">
                    Enquiry for Price · Customised quotation shared after review
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#6B2748] px-6 py-3 text-sm font-semibold text-[#FFFDFB] transition-colors duration-150 hover:bg-[#531C37] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Persisted Submitted Enquiries Tracker */}
            {enquiries.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#E8DCD8] bg-[#FAF7F4] p-6">
                <div className="flex items-center justify-between gap-2 border-b border-[#E8DCD8] pb-3">
                  <h4 className="font-display text-xl font-semibold text-[#2D1E26]">
                    Your Submitted Enquiries
                  </h4>
                  <span className="text-xs font-medium text-[#7A616D] tabular-nums">
                    {enquiries.length} {enquiries.length === 1 ? 'record' : 'records'}
                  </span>
                </div>
                <ul className="mt-4 space-y-3">
                  {enquiries.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A616D] tabular-nums">
                          <span className="font-semibold text-[#4A1C33]">{item.referenceCode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.eventDate}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.eventLocation}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#2D1E26]">
                          {item.mainServiceName} — {item.subcategoryName}
                        </p>
                        <p className="text-xs text-[#5E4753]">
                          {item.customerName} · {item.eventType}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#8A5A19]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Status: {item.status}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
