import { useState } from 'react';
import { Facebook, Instagram, Menu, MessageCircle, X } from 'lucide-react';
import {
  DEFAULT_BUSINESS_CONFIG,
  resolveFacebookUrl,
  resolveInstagramUrl,
  type BusinessContactConfig,
} from '../config/businessConfig';

export type PageRoute = 'home' | 'services' | 'gallery' | 'about' | 'contact' | 'admin';

interface HeaderProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onEnquireClick: () => void;
  onWhatsAppClick: () => void;
  businessConfig?: BusinessContactConfig;
}

const NAV_ITEMS: Array<{ page: PageRoute; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'services', label: 'Services' },
  { page: 'gallery', label: 'Gallery' },
  { page: 'about', label: 'About' },
  { page: 'contact', label: 'Contact' },
];

export function Header({
  activePage,
  onNavigate,
  onEnquireClick,
  onWhatsAppClick,
  businessConfig = DEFAULT_BUSINESS_CONFIG,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const instaHref = resolveInstagramUrl(businessConfig.instagramHandle);
  const fbHref = resolveFacebookUrl(businessConfig.facebookPage);

  const handleSelectPage = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const socialIconClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5D5CF] bg-[#FFFDFB] text-[#523B46] transition-colors duration-150 hover:border-[#6B2748] hover:bg-[#FBF1EE] hover:text-[#6B2748] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]';

  const renderSocialIcons = (onAction?: () => void) => (
    <div className="flex items-center gap-1.5" aria-label="Social media links">
      {instaHref ? (
        <a
          href={instaHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="ASH EVENTS on Instagram"
          title="Instagram"
          onClick={onAction}
          className={socialIconClass}
        >
          <Instagram className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => {
            onAction?.();
            handleSelectPage('contact');
          }}
          aria-label="Instagram (set link in Admin Business Settings)"
          title="Instagram — configure link in Admin -> Business Settings"
          className={socialIconClass}
        >
          <Instagram className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {fbHref ? (
        <a
          href={fbHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="ASH EVENTS on Facebook"
          title="Facebook"
          onClick={onAction}
          className={socialIconClass}
        >
          <Facebook className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => {
            onAction?.();
            handleSelectPage('contact');
          }}
          aria-label="Facebook (set link in Admin Business Settings)"
          title="Facebook — configure link in Admin -> Business Settings"
          className={socialIconClass}
        >
          <Facebook className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          onAction?.();
          onWhatsAppClick();
        }}
        aria-label="WhatsApp Enquiry"
        title="WhatsApp Enquiry"
        className={socialIconClass}
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DCD8] bg-[#FAF7F4]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 lg:gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleSelectPage('home');
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#4A1C33] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B2748]"
        >
          ASH EVENTS
        </a>

        {/* Zone 2: 5 concise single-line text navigation links + social icons beside Contact */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.page;
              return (
                <a
                  key={item.page}
                  href={`#/${item.page === 'home' ? '' : item.page}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectPage(item.page);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm font-medium underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B2748] ${
                    isActive
                      ? 'text-[#6B2748] underline'
                      : 'text-[#523B46] hover:text-[#6B2748] hover:underline'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <span className="h-4 w-px bg-[#DFCECA]" aria-hidden="true" />

          {renderSocialIcons()}
        </div>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onEnquireClick}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-medium text-[#FFFDFB] transition-colors duration-150 hover:bg-[#531C37] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
          >
            Get a Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E8DCD8] text-[#4A1C33] lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-[#E8DCD8] bg-[#FFFDFB] px-4 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.page;
              return (
                <a
                  key={item.page}
                  href={`#/${item.page === 'home' ? '' : item.page}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectPage(item.page);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-md px-3 py-2.5 text-base font-medium ${
                    isActive
                      ? 'bg-[#FBF1EE] text-[#6B2748]'
                      : 'text-[#3D2833] hover:bg-[#FBF1EE]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <div className="mt-2 flex items-center justify-between border-t border-[#E8DCD8] pt-3 px-1">
              <span className="text-xs font-medium text-[#7A616D]">Connect with us</span>
              {renderSocialIcons(() => setMobileOpen(false))}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnquireClick();
              }}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-medium text-[#FFFDFB]"
            >
              Get a Quote
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
