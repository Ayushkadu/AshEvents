import {
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  buildMailtoHref,
  buildTelHref,
  formatPhoneDisplay,
  resolveFacebookUrl,
  resolveInstagramUrl,
  type BusinessContactConfig,
} from '../config/businessConfig';
import type { PageRoute } from './Header';

interface FooterProps {
  config: BusinessContactConfig;
  onNavigate: (page: PageRoute) => void;
  onWhatsAppClick: () => void;
  onEnquireClick: () => void;
}

export function Footer({ config, onNavigate, onWhatsAppClick, onEnquireClick }: FooterProps) {
  const telHref = buildTelHref(config.contactPhone);
  const mailtoHref = buildMailtoHref(config.contactEmail);
  const instaHref = resolveInstagramUrl(config.instagramHandle);
  const fbHref = resolveFacebookUrl(config.facebookPage);

  return (
    <footer className="bg-[#2D1E26] text-[#F5ECE8]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#4A323F] pb-10 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-[#FFFDFB]">
              ASH EVENTS
            </p>
            <p className="mt-2 text-sm text-[#DECBD3]">
              Beautiful Moments. Beautifully Decorated.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#C9B3BD]">
              Serving Amravati &amp; Yavatmal, Maharashtra · Enquiry for Price &amp; Customised Quotations
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#EBD5DF]">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-[#DECBD3]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#FFFDFB] hover:underline underline-offset-4"
                >
                  Services &amp; Subcategories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-[#FFFDFB] hover:underline underline-offset-4"
                >
                  Event Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FFFDFB] hover:underline underline-offset-4"
                >
                  About ASH EVENTS
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#FFFDFB] hover:underline underline-offset-4"
                >
                  Contact &amp; Enquiry
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#EBD5DF]">Connect &amp; Portal</p>
            <div className="mt-3 flex flex-col items-start gap-2.5 text-sm">
              <button
                type="button"
                onClick={onEnquireClick}
                className="text-[#DECBD3] underline-offset-4 hover:text-[#FFFDFB] hover:underline"
              >
                Submit Online Enquiry Form
              </button>
              <button
                type="button"
                onClick={onWhatsAppClick}
                className="inline-flex items-center gap-2 text-[#DECBD3] underline-offset-4 hover:text-[#FFFDFB] hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </button>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 text-[#DECBD3] underline-offset-4 hover:text-[#FFFDFB] hover:underline tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{formatPhoneDisplay(config.contactPhone)}</span>
                </a>
              )}
              {mailtoHref && (
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 text-[#DECBD3] underline-offset-4 hover:text-[#FFFDFB] hover:underline break-all"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{config.contactEmail}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-2 text-[#DECBD3] underline-offset-4 hover:text-[#FFFDFB] hover:underline"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Login</span>
              </button>

              {(config.instagramHandle || config.facebookPage) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {config.instagramHandle &&
                    (instaHref ? (
                      <a
                        href={instaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-[#5B3D4D] bg-[#3B2632] px-2.5 py-1.5 text-xs font-medium text-[#F5ECE8] hover:border-[#8C6479] hover:text-[#FFFDFB]"
                      >
                        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Instagram</span>
                        <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#C9B3BD]">
                        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{config.instagramHandle}</span>
                      </span>
                    ))}

                  {config.facebookPage &&
                    (fbHref ? (
                      <a
                        href={fbHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-[#5B3D4D] bg-[#3B2632] px-2.5 py-1.5 text-xs font-medium text-[#F5ECE8] hover:border-[#8C6479] hover:text-[#FFFDFB]"
                      >
                        <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Facebook</span>
                        <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#C9B3BD]">
                        <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{config.facebookPage}</span>
                      </span>
                    ))}
                </div>
              )}

              <p className="text-xs text-[#C9B3BD]">
                Amravati &amp; Yavatmal, Maharashtra, India
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-[#C9B3BD] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ASH EVENTS. All rights reserved.</p>
          <p>Event Planning · Floral &amp; Balloon Decor · Rangoli · Mehndi · Bridal Makeup</p>
        </div>
      </div>
    </footer>
  );
}
