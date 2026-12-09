import { useCallback, useEffect, useState } from 'react';
import { Header, type PageRoute } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { ServicesPage } from './components/ServicesPage';
import { WhyChooseSection } from './components/WhyChooseSection';
import { GallerySection } from './components/GallerySection';
import { GalleryPage } from './components/GalleryPage';
import { AboutSection } from './components/AboutSection';
import { EnquirySection } from './components/EnquirySection';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { WhatsAppModal } from './components/WhatsAppModal';
import { Footer } from './components/Footer';
import {
  fetchBusinessConfigFromApi,
  fetchEnquiriesFromApi,
} from './api/enquiriesApi';
import { fetchCatalogData } from './api/servicesApi';
import { loadBusinessConfig, saveBusinessConfig, type BusinessContactConfig } from './config/businessConfig';
import {
  GALLERY_ITEMS,
  SERVICES_CATALOG,
  type GalleryItem,
  type ServiceCategory,
  type ServiceId,
} from './data/servicesData';
import {
  formatWhatsAppEnquiryMessage,
  getServiceNameById,
  loadSavedEnquiries,
  saveEnquiries,
  type SubmittedEnquiry,
} from './utils/enquiryLogic';

function parseRouteFromHash(hash: string): PageRoute {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (cleaned === 'services') return 'services';
  if (cleaned === 'gallery') return 'gallery';
  if (cleaned === 'about') return 'about';
  if (cleaned === 'contact') return 'contact';
  if (cleaned === 'admin') return 'admin';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromHash(window.location.hash) : 'home'
  );
  // Admin session token stays strictly in React memory (never persisted in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [servicesCatalog, setServicesCatalog] = useState<ServiceCategory[]>(SERVICES_CATALOG);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [activeServiceFocusId, setActiveServiceFocusId] = useState<ServiceId>('flower-decoration');
  const [activeGalleryCategoryId, setActiveGalleryCategoryId] = useState<ServiceId | 'all'>('all');

  const [businessConfig, setBusinessConfig] = useState<BusinessContactConfig>(() =>
    loadBusinessConfig()
  );
  const [enquiries, setEnquiries] = useState<SubmittedEnquiry[]>(() => loadSavedEnquiries());
  const [preselectedServiceId, setPreselectedServiceId] = useState<ServiceId | ''>('flower-decoration');
  const [preselectedSubcategory, setPreselectedSubcategory] = useState<string>('Mandap Decoration');
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState(() =>
    formatWhatsAppEnquiryMessage({})
  );

  const refreshPublicState = useCallback(async () => {
    const [snapshot, remoteEnquiries, remoteConfig] = await Promise.all([
      fetchCatalogData(),
      fetchEnquiriesFromApi(),
      fetchBusinessConfigFromApi(),
    ]);
    setServicesCatalog(snapshot.services);
    setGalleryItems(snapshot.gallery);
    if (remoteEnquiries) {
      setEnquiries(remoteEnquiries);
      saveEnquiries(remoteEnquiries);
    }
    if (remoteConfig) {
      const merged = saveBusinessConfig(remoteConfig);
      setBusinessConfig(merged);
    }
  }, []);

  useEffect(() => {
    refreshPublicState();
  }, [refreshPublicState]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseRouteFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (
    page: PageRoute,
    focusedServiceId?: ServiceId,
    galleryCategory?: ServiceId | 'all'
  ) => {
    if (focusedServiceId) {
      setActiveServiceFocusId(focusedServiceId);
    }
    if (page === 'gallery') {
      setActiveGalleryCategoryId(galleryCategory ?? 'all');
    }
    setActivePage(page);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToEnquiry = () => {
    if (activePage === 'home') {
      const target = document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigateTo('contact');
  };

  const handleSelectForEnquiry = (serviceId: ServiceId, subcategoryName?: string) => {
    setPreselectedServiceId(serviceId);
    setPreselectedSubcategory(subcategoryName ?? '');
    if (activePage === 'home') {
      const target = document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigateTo('contact');
  };

  const handleSelectForWhatsApp = (serviceId: ServiceId, subcategoryName?: string) => {
    const matchedName =
      servicesCatalog.find((s) => s.id === serviceId)?.name ?? getServiceNameById(serviceId);
    const msg = formatWhatsAppEnquiryMessage({
      mainServiceName: matchedName,
      subcategoryName,
    });
    setWhatsappMessage(msg);
    setWhatsappModalOpen(true);
  };

  const handleOpenGeneralWhatsApp = (customMessage?: string) => {
    setWhatsappMessage(customMessage ?? formatWhatsAppEnquiryMessage({}));
    setWhatsappModalOpen(true);
  };

  const handleSaveLocalWhatsAppNumber = (nextNumber: string) => {
    const updated = saveBusinessConfig({ whatsappNumber: nextNumber });
    setBusinessConfig(updated);
  };

  const handleEnquirySubmitted = (enquiry: SubmittedEnquiry) => {
    setEnquiries((prev) => {
      const next = [enquiry, ...prev.filter((item) => item.id !== enquiry.id)];
      saveEnquiries(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] text-[#2D1E26] flex flex-col">
      <Header
        activePage={activePage}
        onNavigate={(page) => navigateTo(page)}
        onEnquireClick={navigateToEnquiry}
        onWhatsAppClick={() => handleOpenGeneralWhatsApp()}
        businessConfig={businessConfig}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection
              heroImageSrc={businessConfig.heroImageSrc}
              onEnquireClick={navigateToEnquiry}
              onWhatsAppClick={() => handleOpenGeneralWhatsApp()}
            />

            <ServicesSection
              services={servicesCatalog}
              onSelectForEnquiry={handleSelectForEnquiry}
              onSelectForWhatsApp={handleSelectForWhatsApp}
              onOpenServicesPage={(serviceId) => navigateTo('services', serviceId)}
              onExploreSubcategories={(serviceId) => navigateTo('gallery', serviceId, serviceId)}
            />

            <WhyChooseSection />

            <GallerySection
              services={servicesCatalog}
              gallery={galleryItems}
              onEnquireAboutLook={handleSelectForEnquiry}
              onOpenGalleryPage={() => navigateTo('gallery', undefined, 'all')}
            />

            <AboutSection onEnquireClick={navigateToEnquiry} />

            <EnquirySection
              services={servicesCatalog}
              preselectedServiceId={preselectedServiceId}
              preselectedSubcategory={preselectedSubcategory}
              enquiries={enquiries}
              onEnquirySubmitted={handleEnquirySubmitted}
              onOpenWhatsAppModal={(msg) => handleOpenGeneralWhatsApp(msg)}
              configuredWhatsappNumber={businessConfig.whatsappNumber}
              businessConfig={businessConfig}
            />
          </>
        )}

        {activePage === 'services' && (
          <ServicesPage
            services={servicesCatalog}
            gallery={galleryItems}
            initialServiceId={activeServiceFocusId}
            onSelectForEnquiry={handleSelectForEnquiry}
            onSelectForWhatsApp={handleSelectForWhatsApp}
          />
        )}

        {activePage === 'gallery' && (
          <GalleryPage
            services={servicesCatalog}
            gallery={galleryItems}
            initialCategoryId={activeGalleryCategoryId}
            onEnquireAboutLook={handleSelectForEnquiry}
          />
        )}

        {activePage === 'about' && (
          <>
            <AboutSection onEnquireClick={() => navigateTo('contact')} />
            <WhyChooseSection />
          </>
        )}

        {activePage === 'contact' && (
          <EnquirySection
            services={servicesCatalog}
            preselectedServiceId={preselectedServiceId}
            preselectedSubcategory={preselectedSubcategory}
            enquiries={enquiries}
            onEnquirySubmitted={handleEnquirySubmitted}
            onOpenWhatsAppModal={(msg) => handleOpenGeneralWhatsApp(msg)}
            configuredWhatsappNumber={businessConfig.whatsappNumber}
            businessConfig={businessConfig}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardPage
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            services={servicesCatalog}
            gallery={galleryItems}
            businessConfig={businessConfig}
            onCatalogMutated={refreshPublicState}
            onConfigUpdated={(nextCfg) => {
              const saved = saveBusinessConfig(nextCfg);
              setBusinessConfig(saved);
            }}
            onBackToSite={() => navigateTo('home')}
          />
        )}
      </main>

      <Footer
        config={businessConfig}
        onNavigate={(page) => navigateTo(page)}
        onWhatsAppClick={() => handleOpenGeneralWhatsApp()}
        onEnquireClick={() => navigateTo('contact')}
      />

      <WhatsAppModal
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        config={businessConfig}
        onSaveConfig={handleSaveLocalWhatsAppNumber}
        initialMessage={whatsappMessage}
      />
    </div>
  );
}
