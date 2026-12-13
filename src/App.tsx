import React, { useState, useEffect, useMemo } from 'react';
import { Lock } from 'lucide-react';
import { PageRoute, Product, CartItem, DeliveryRegion, UserAccount, Order } from './types';
import { PRODUCTS_DATA, getLocalizedProduct } from './data/productsData';
import { useLanguage, Language } from './context/LanguageContext';
import bgMissionImg from './assets/images/MissionIM.jpg';
import bgExportImg from './assets/images/EXPORT.jpg';
import bgPartnershipImg from './assets/images/PARTENARIA.jpg';
import bgContactImg from './assets/images/CONTACT.jpg';

// Instant browser preloading for all page headers
if (typeof window !== 'undefined') {
  [bgMissionImg, bgExportImg, bgPartnershipImg, bgContactImg].forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}
import { getRegionalPrice } from './utils/pricing';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeroRicin } from './components/HeroRicin';
import { AgriEnterpriseShowcase } from './components/AgriEnterpriseShowcase';
import { FeaturedProducts } from './components/FeaturedProducts';
import { HuileDeRicinPage } from './components/HuileDeRicinPage';
import { CatalogPage } from './components/CatalogPage';
import { AboutImpactPage } from './components/AboutImpactPage';
import { ExportB2BPage } from './components/ExportB2BPage';
import { PartnershipsPage } from './components/PartnershipsPage';
import { ContactPage } from './components/ContactPage';
import { MyAccountPage } from './components/MyAccountPage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartQuoteDrawer } from './components/CartQuoteDrawer';
import { AuthModal } from './components/AuthModal';
import { RegionSelectorModal } from './components/RegionSelectorModal';
import { BackToTopButton } from './components/BackToTopButton';

// Admin Components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminOrders } from './components/admin/AdminOrders';
import { AdminProducts } from './components/admin/AdminProducts';
import { AdminQuotes } from './components/admin/AdminQuotes';
import { AdminMessages } from './components/admin/AdminMessages';
import { AdminUsers } from './components/admin/AdminUsers';

const ROUTE_PATHS: Record<PageRoute, string> = {
  'home': '/',
  'produits': '/produits',
  'product-detail': '/produits',
  'a-propos': '/a-propos',
  'marches-export': '/marches-export',
  'partenariats': '/partenariats',
  'contact': '/contact',
  'mon-compte': '/mon-compte',
  'admin': '/admin',
};

const ROUTE_SEO: Record<Language, Record<PageRoute, { title: string; description: string; noindex?: boolean }>> = {
  fr: {
    'home': {
      title: 'Panyen Lokal – Huile de Ricin & Agro-Industrie Haïti',
      description: 'Découvrez Panyen Lokal en Haïti : huile de ricin pure, Grand Tamar Cognac, La Cerisière Vin de Miel, chocolat pur cacao et export B2B.'
    },
    'produits': {
      title: 'Catalogue Produits Terroir – Panyen Lokal Haïti',
      description: 'Commandez nos produits d’Haïti : Huile de Ricin Pure, Grand Tamar Cognac 43%, La Cerisière Vin de Miel et Chocolat Artisanal pur cacao.'
    },
    'product-detail': {
      title: 'Détail Produit – Panyen Lokal Haïti',
      description: 'Spécifications, origines et formats détail ou export des produits agro-industriels Panyen Lokal.'
    },
    'a-propos': {
      title: 'À Propos & Impact Rural – Panyen Lokal Haïti',
      description: 'Plantation de 100 hectares et usine à Morne-à-Casse (Fort-Liberté), bureau à Caracol : création d’emplois et souveraineté agricole en Haïti.'
    },
    'marches-export': {
      title: 'Export B2B & Devis Pro – Panyen Lokal Haïti',
      description: 'Importez nos produits agro-industriels d’Haïti en gros : fûts d’huile de ricin, caisses export et logistique vers les États-Unis et l’international.'
    },
    'partenariats': {
      title: 'Partenariats & Coopératives – Panyen Lokal Haïti',
      description: 'Collaborez avec Panyen Lokal pour le développement agricole, l’apiculture, la transformation locale et l’exportation internationale.'
    },
    'contact': {
      title: 'Contact & Bureaux Haïti / USA – Panyen Lokal',
      description: 'Contactez Panyen Lokal à Caracol (Village EKAM, Haïti), Morne-à-Casse (Fort-Liberté) ou Lauderhill, Floride (USA).'
    },
    'mon-compte': {
      title: 'Mon Compte Client – Panyen Lokal',
      description: 'Consultez vos commandes et paramètres de livraison avec Panyen Lokal.',
      noindex: true
    },
    'admin': {
      title: 'Administration – Panyen Lokal',
      description: 'Portail de gestion interne Panyen Lokal.',
      noindex: true
    }
  },
  en: {
    'home': {
      title: 'Panyen Lokal – Pure Haitian Castor Oil & Agro-Industry',
      description: 'Discover Panyen Lokal from Haiti: Pure Haitian Castor Oil, Grand Tamar Cognac, La Cerisière Honey Wine, Pure Cocoa Chocolate & B2B Export.'
    },
    'produits': {
      title: 'Official Haitian Product Catalog – Panyen Lokal',
      description: 'Shop Haitian agro-industrial products: Pure Castor Oil, Grand Tamar Cognac 43%, La Cerisière Honey Wine, and Artisanal Cocoa Chocolate.'
    },
    'product-detail': {
      title: 'Product Details – Panyen Lokal Haiti',
      description: 'Specifications, origins, and retail or export wholesale formats of Panyen Lokal Haitian agro-industrial products.'
    },
    'a-propos': {
      title: 'Mission, Factory & Rural Impact – Panyen Lokal Haiti',
      description: '100-hectare plantation and industrial plant in Morne-à-Casse (Fort-Liberté) and office in Caracol: job creation and agricultural sovereignty in Haiti.'
    },
    'marches-export': {
      title: 'B2B Export & Wholesale Quotes – Panyen Lokal Haiti',
      description: 'Import Haitian agro-industrial products in bulk: 54-gallon castor oil drums, export cases, and freight logistics to the USA and worldwide.'
    },
    'partenariats': {
      title: 'Partnerships & Cooperatives – Panyen Lokal Haiti',
      description: 'Partner with Panyen Lokal on sustainable agricultural development, beekeeping, domestic processing, and global export.'
    },
    'contact': {
      title: 'Contact & Offices (Haiti / USA) – Panyen Lokal',
      description: 'Contact Panyen Lokal in Caracol (EKAM Village, Haiti), Morne-à-Casse (Fort-Liberté), or Lauderhill, Florida (USA).'
    },
    'mon-compte': {
      title: 'My Customer Account – Panyen Lokal',
      description: 'View your orders and shipping preferences with Panyen Lokal.',
      noindex: true
    },
    'admin': {
      title: 'Administration – Panyen Lokal',
      description: 'Panyen Lokal internal management portal.',
      noindex: true
    }
  }
};

function getInitialRouteFromUrl(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_PATHS) as [PageRoute, string][]).find(
    ([route, routePath]) => route !== 'product-detail' && routePath === path
  );
  return match ? match[0] : 'home';
}

export default function App() {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [currentRoute, setCurrentRouteState] = useState<PageRoute>(getInitialRouteFromUrl);
  const [activeAdminTab, setActiveAdminTab] = useState<string>('dashboard');
  const [products, setProducts] = useState<Product[]>(PRODUCTS_DATA);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const setCurrentRoute = (route: PageRoute) => {
    setCurrentRouteState(route);
    if (typeof window !== 'undefined') {
      const targetPath = ROUTE_PATHS[route] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route }, '', targetPath);
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setCurrentRouteState(getInitialRouteFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update per-route document title, html lang, canonical URL, OpenGraph, and robots tag
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    document.documentElement.lang = language;
    const seoMap = ROUTE_SEO[language] || ROUTE_SEO.fr;
    const seo = seoMap[currentRoute] || seoMap.home;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    document.title = seo.title;

    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('name', 'description', seo.description);
    setMeta('name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [currentRoute, language]);

  // Fetch products from DB if available
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [quoteFormat, setQuoteFormat] = useState<string | undefined>(undefined);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  
  // Region & Destination state
  const [selectedRegion, setSelectedRegion] = useState<DeliveryRegion>(() => {
    try {
      const saved = localStorage.getItem('panyen_lokal_region_v2');
      return (saved as DeliveryRegion) || 'haiti';
    } catch {
      return 'haiti';
    }
  });

  const [regionModalOpen, setRegionModalOpen] = useState<boolean>(false);

  // Authentication & User Account state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('panyen_lokal_user_v2');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string>('');

  // Orders State with localStorage persistence
  const [userOrders, setUserOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('panyen_lokal_orders_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Cart state with localStorage persistence
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('panyen_lokal_cart_v3');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist Region
  useEffect(() => {
    try {
      localStorage.setItem('panyen_lokal_region_v2', selectedRegion);
    } catch {}
  }, [selectedRegion]);

  // Persist User
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('panyen_lokal_user_v2', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('panyen_lokal_user_v2');
      }
    } catch {}
  }, [currentUser]);

  // Persist Orders
  useEffect(() => {
    try {
      localStorage.setItem('panyen_lokal_orders_v2', JSON.stringify(userOrders));
    } catch {}
  }, [userOrders]);

  // Persist Cart
  useEffect(() => {
    try {
      localStorage.setItem('panyen_lokal_cart_v3', JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  // Smooth scroll to top when route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentRoute]);

  // Localize all products according to active language
  const localizedProducts = useMemo(
    () => products.map((p) => getLocalizedProduct(p, isEn)),
    [products, isEn]
  );

  const localizedSelectedProduct = useMemo(
    () => (selectedProduct ? getLocalizedProduct(selectedProduct, isEn) : null),
    [selectedProduct, isEn]
  );

  // Find flagship Ricin product
  const ricinProduct = localizedProducts.find((p) => p.id === 'huile-de-ricin') || localizedProducts[0];

  // Open Auth Modal with custom notice
  const handleOpenAuthModal = (notice?: string) => {
    setAuthNotice(notice || '');
    setAuthModalOpen(true);
  };

  // Cart Handlers
  const handleAddToCart = (product: Product, format: string, quantity: number = 1) => {
    const isExport = product.formatsExport?.includes(format) || false;
    const priceDetails = getRegionalPrice(product, format, selectedRegion);
    const itemId = `${product.id}-${format}-${selectedRegion}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === itemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            productTitle: product.title,
            productImage: product.image,
            category: product.category,
            selectedFormat: format,
            formatType: isExport ? 'export' : 'retail',
            quantity,
            unitPriceUSD: priceDetails.priceUSD,
            unitPriceLocal: priceDetails.priceLocal,
            currency: priceDetails.currency,
            destinationRegion: selectedRegion
          }
        ];
      }
    });

    setCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(id);
    } else {
      setCartItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
      );
    }
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Order created callback
  const handleOrderCreated = (newOrder: Order) => {
    setUserOrders((prev) => [newOrder, ...prev]);
  };

  // Request Quote Handler
  const handleRequestQuote = (product: Product, format?: string) => {
    setQuoteProduct(product);
    setQuoteFormat(format);
    setCurrentRoute('marches-export');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-[#1A1F1C] selection:bg-[#76BD43] selection:text-[#1C3022]">
      {/* Navigation Header with Region & Auth Integration */}
      <Navbar
        currentRoute={currentRoute}
        setCurrentRoute={setCurrentRoute}
        cartCount={totalCartCount}
        openCart={() => setCartOpen(true)}
        selectedRegion={selectedRegion}
        openRegionSelector={() => setRegionModalOpen(true)}
        currentUser={currentUser}
        openAuthModal={() => handleOpenAuthModal()}
      />

      {/* Main View Switcher */}
      <main className="flex-1">
        {currentRoute === 'home' && (
          <div>
            {/* Flagship Hero Ricin Section */}
            <HeroRicin
              ricinProduct={ricinProduct}
              onAddToCart={handleAddToCart}
              onRequestQuote={handleRequestQuote}
              setCurrentRoute={setCurrentRoute}
              onSelectProduct={setSelectedProduct}
              selectedRegion={selectedRegion}
            />

            {/* Official Product Catalog: 4 Flagship Products */}
            <FeaturedProducts
              products={localizedProducts}
              selectedRegion={selectedRegion}
              onAddToCart={handleAddToCart}
              onSelectProduct={setSelectedProduct}
              onRequestQuote={handleRequestQuote}
              setCurrentRoute={setCurrentRoute}
            />

            {/* Comprehensive Agricultural & Plantation Enterprise Showcase */}
            <AgriEnterpriseShowcase
              setCurrentRoute={setCurrentRoute}
              selectedRegion={selectedRegion}
              openRegionSelector={() => setRegionModalOpen(true)}
              currentUser={currentUser}
              openAuthModal={handleOpenAuthModal}
            />
          </div>
        )}

        {currentRoute === 'huile-de-ricin' && (
          <HuileDeRicinPage
            product={ricinProduct}
            onAddToCart={handleAddToCart}
            onRequestQuote={handleRequestQuote}
            setCurrentRoute={setCurrentRoute}
          />
        )}

        {currentRoute === 'produits' && (
          <CatalogPage
            products={localizedProducts}
            selectedRegion={selectedRegion}
            onAddToCart={handleAddToCart}
            onSelectProduct={setSelectedProduct}
            onRequestQuote={handleRequestQuote}
            setCurrentRoute={setCurrentRoute}
          />
        )}

        {currentRoute === 'a-propos' && (
          <AboutImpactPage setCurrentRoute={setCurrentRoute} />
        )}

        {currentRoute === 'marches-export' && (
          <ExportB2BPage
            products={localizedProducts}
            setCurrentRoute={setCurrentRoute}
            quoteProduct={quoteProduct ? getLocalizedProduct(quoteProduct, isEn) : null}
            quoteFormat={quoteFormat}
          />
        )}

        {currentRoute === 'partenariats' && (
          <PartnershipsPage setCurrentRoute={setCurrentRoute} />
        )}

        {currentRoute === 'contact' && (
          <ContactPage />
        )}

        {currentRoute === 'mon-compte' && (
          <MyAccountPage
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            orders={userOrders}
            setCurrentRoute={setCurrentRoute}
            selectedRegion={selectedRegion}
            openRegionSelector={() => setRegionModalOpen(true)}
            openAuthModal={() => handleOpenAuthModal()}
          />
        )}

        {currentRoute === 'admin' && currentUser?.role === 'admin' && (
          <AdminLayout
            setCurrentRoute={setCurrentRoute}
            activeTab={activeAdminTab}
            setActiveTab={setActiveAdminTab}
            currentUser={currentUser}
          >
            {activeAdminTab === 'dashboard' && <AdminDashboard currentUser={currentUser} onNavigateTab={setActiveAdminTab} />}
            {activeAdminTab === 'orders' && <AdminOrders currentUser={currentUser} />}
            {activeAdminTab === 'products' && <AdminProducts currentUser={currentUser} />}
            {activeAdminTab === 'quotes' && <AdminQuotes currentUser={currentUser} />}
            {activeAdminTab === 'messages' && <AdminMessages currentUser={currentUser} />}
            {activeAdminTab === 'users' && <AdminUsers currentUser={currentUser} />}
          </AdminLayout>
        )}

        {currentRoute === 'admin' && currentUser?.role !== 'admin' && (
          <div className="min-h-[65vh] bg-[#FDFBF7] flex items-center justify-center px-4 py-16">
            <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 shadow-sm p-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-[#2A4833] text-white flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-serif font-bold text-[#1F2937]">
                  {isEn ? 'Admin Portal — PANYEN LOKAL' : 'Portail Admin — PANYEN LOKAL'}
                </h1>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isEn
                    ? 'Sign in with your administrator account to access orders, products, B2B quotes, and contact messages.'
                    : 'Connectez-vous avec votre compte administrateur pour accéder aux commandes, produits, devis B2B et messages de contact.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleOpenAuthModal(
                      isEn
                        ? 'Sign in with your administrator credentials.'
                        : 'Connectez-vous avec vos identifiants administrateur.'
                    )
                  }
                  className="flex-1 py-3 px-5 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  {isEn ? 'Sign in as Admin' : 'Connexion Admin'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentRoute('home')}
                  className="py-3 px-5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 font-bold text-xs cursor-pointer transition-colors"
                >
                  {isEn ? 'Back to Home' : 'Retour à l\'accueil'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        setCurrentRoute={setCurrentRoute}
      />

      {/* Detailed Product View Modal */}
      <ProductDetailModal
        product={localizedSelectedProduct}
        selectedRegion={selectedRegion}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onRequestQuote={handleRequestQuote}
      />

      {/* Cart & Checkout Drawer with Account & Regional Pricing Checks */}
      <CartQuoteDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        setCurrentRoute={setCurrentRoute}
        selectedRegion={selectedRegion}
        onChangeRegion={setSelectedRegion}
        currentUser={currentUser}
        openAuthModal={handleOpenAuthModal}
        onOrderCreated={handleOrderCreated}
      />

      {/* User Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onUserAuthenticated={(user) => {
          setCurrentUser(user);
          setAuthModalOpen(false);
        }}
        selectedRegion={selectedRegion}
        initialNotice={authNotice}
      />

      {/* Regional Destination Selector Modal */}
      <RegionSelectorModal
        isOpen={regionModalOpen}
        onClose={() => setRegionModalOpen(false)}
        selectedRegion={selectedRegion}
        onSelectRegion={(region) => {
          setSelectedRegion(region);
          setRegionModalOpen(false);
        }}
      />

      {/* Floating Back to Top Button */}
      <BackToTopButton />
    </div>
  );
}
