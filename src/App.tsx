import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CompactHero } from './components/CompactHero';
import { ProductGallery } from './components/ProductGallery';
import { PackageSelector } from './components/PackageSelector';
import { ShadesSelector } from './components/ShadesSelector';
import { GiftSelector } from './components/GiftSelector';
import { OrderForm } from './components/OrderForm';
import { FeaturesAndBenefits } from './components/FeaturesAndBenefits';
import { ReviewsSection } from './components/ReviewsSection';
import { FloatingWidgets } from './components/FloatingWidgets';
import { ThankYouPage } from './components/ThankYouPage';
import { DashboardPage } from './components/DashboardPage';
import { Footer } from './components/Footer';
import { PACKAGES, SHADES, GIFTS } from './data/constants';
import { PackageOffer, Order, StoreSettings } from './types';
import { getLocalSettings, injectMetaPixel } from './utils/storage';

export default function App() {
  // Page routing state ('home' | 'thankyou' | 'dashboard')
  const [currentPage, setCurrentPage] = useState<'home' | 'thankyou' | 'dashboard'>('home');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Settings
  const [settings, setSettings] = useState<StoreSettings>(getLocalSettings());

  // Package & options state (Default: 2 pieces offer with free shipping - most popular)
  const defaultPackage = PACKAGES[1]; // 2 pieces
  const [selectedPackage, setSelectedPackage] = useState<PackageOffer>(defaultPackage);
  const [selectedShades, setSelectedShades] = useState<string[]>([
    SHADES[0].name,
    SHADES[1].name
  ]);
  const [selectedGift, setSelectedGift] = useState<string>(GIFTS[0].name);

  // Initialize Routing from URL (?page=thankyou or ?page=dashboard)
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get('page');
      if (pageParam === 'thankyou') {
        setCurrentPage('thankyou');
      } else if (pageParam === 'dashboard') {
        setCurrentPage('dashboard');
      } else {
        setCurrentPage('home');
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  // Initialize Meta Pixel
  useEffect(() => {
    const localSettings = getLocalSettings();
    setSettings(localSettings);
    if (localSettings.pixelId) {
      injectMetaPixel(localSettings.pixelId);
    }
  }, []);

  // Route Navigator helper
  const navigateTo = (page: 'home' | 'thankyou' | 'dashboard') => {
    setCurrentPage(page);
    const url = new URL(window.location.href);
    if (page === 'home') {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page);
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle package selection and adjust shades array length
  const handleSelectPackage = (pkg: PackageOffer) => {
    setSelectedPackage(pkg);
    const newCount = pkg.quantity;
    const current = [...selectedShades];

    if (newCount === 1) {
      setSelectedShades([current[0] || SHADES[0].name]);
    } else if (newCount === 2) {
      setSelectedShades([
        current[0] || SHADES[0].name,
        current[1] || SHADES[1].name
      ]);
    } else if (newCount === 3) {
      setSelectedShades([
        current[0] || SHADES[0].name,
        current[1] || SHADES[1].name,
        current[2] || SHADES[0].name
      ]);
    }
  };

  // Handle successful order creation
  const handleOrderSuccess = (order: Order) => {
    setConfirmedOrder(order);
    navigateTo('thankyou');
  };

  // Render Thank You View
  if (currentPage === 'thankyou') {
    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 font-['Cairo',sans-serif] flex flex-col justify-between">
        <Header settings={settings} onNavigateToDashboard={() => navigateTo('dashboard')} />
        <main className="grow">
          <ThankYouPage
            order={confirmedOrder}
            settings={settings}
            onReturnHome={() => navigateTo('home')}
          />
        </main>
        <Footer settings={settings} onNavigateToDashboard={() => navigateTo('dashboard')} />
      </div>
    );
  }

  // Render Dashboard View
  if (currentPage === 'dashboard') {
    return (
      <div className="min-h-screen bg-stone-100 text-stone-900 font-['Cairo',sans-serif]">
        <DashboardPage onBackToHome={() => navigateTo('home')} />
      </div>
    );
  }

  // Render Main Landing Page View
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-['Cairo',sans-serif] selection:bg-rose-500 selection:text-white flex flex-col justify-between">
      
      {/* Header */}
      <Header settings={settings} onNavigateToDashboard={() => navigateTo('dashboard')} />

      <main className="grow space-y-4 sm:space-y-6">
        
        {/* Compact Hero with Live Video & Pitch */}
        <CompactHero />

        {/* Core Commerce Viewport: Product Details, Options, & Checkout */}
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            
            {/* Left Column (Images & Product Benefits) on Desktop */}
            <div className="lg:col-span-6 space-y-4">
              <ProductGallery />
              <FeaturesAndBenefits />
            </div>

            {/* Right Column (Customization & Direct Order Form) */}
            <div className="lg:col-span-6 space-y-4">
              
              {/* Step 1: Package Offer */}
              <PackageSelector
                selectedQuantity={selectedPackage.quantity}
                onSelectPackage={handleSelectPackage}
              />

              {/* Step 2: Shades Picker */}
              <ShadesSelector
                quantity={selectedPackage.quantity}
                selectedShades={selectedShades}
                onChangeShades={setSelectedShades}
              />

              {/* Step 3: Free Gift Picker (Kohl or Eyeliner) */}
              <GiftSelector
                selectedGift={selectedGift}
                onSelectGift={setSelectedGift}
              />

              {/* Step 4: Frictionless Checkout Form */}
              <OrderForm
                quantity={selectedPackage.quantity}
                productPrice={selectedPackage.price}
                shippingCost={selectedPackage.shipping}
                selectedShades={selectedShades}
                selectedGift={selectedGift}
                onOrderSuccess={handleOrderSuccess}
              />

            </div>

          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <ReviewsSection />
        </div>

      </main>

      {/* Floating WhatsApp and Mobile Quick Order Bar */}
      <FloatingWidgets
        settings={settings}
        activePrice={selectedPackage.price + selectedPackage.shipping}
        activeQuantity={selectedPackage.quantity}
      />

      {/* Footer */}
      <Footer settings={settings} onNavigateToDashboard={() => navigateTo('dashboard')} />

    </div>
  );
}
