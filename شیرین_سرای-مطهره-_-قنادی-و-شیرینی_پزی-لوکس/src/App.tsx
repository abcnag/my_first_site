import React, { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomCakePage } from './pages/CustomCakePage';
import { AboutPage } from './pages/AboutPage';
import { OffersPage } from './pages/OffersPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactAndFaqPage } from './pages/ContactAndFaqPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { WishlistPage } from './pages/WishlistPage';
import { LegalPage } from './pages/LegalPage';

const AppShell: React.FC = () => {
  const { currentPath, categories, products } = useStore();
  const path = currentPath.split('?')[0];

  // Dynamic SEO Title & Meta Description per route
  useEffect(() => {
    let title = 'شیرین‌سرای مطهره | شیرینی لحظه‌های زیبای زندگی';
    let desc = 'فروشگاه اینترنتی شیرین‌سرای مطهره؛ عرضه کیک، دسر، شیرینی تر و خشک، کوکی، شکلات و سفارش کیک اختصاصی.';

    if (path === '/about') {
      title = 'معرفی ما | شیرین‌سرای مطهره';
      desc = 'آشنایی با خانم مطهره سادات نقوی و اصول کیفیت و تازگی در شیرین‌سرای مطهره.';
    } else if (path === '/shop') {
      title = 'فروشگاه کامل | شیرین‌سرای مطهره';
    } else if (path.startsWith('/category/')) {
      const slug = path.replace('/category/', '');
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        title = `${cat.name} | شیرین‌سرای مطهره`;
        desc = cat.description;
      }
    } else if (path.startsWith('/product/')) {
      const slug = decodeURIComponent(path.replace('/product/', ''));
      const prod = products.find((p) => p.slug === slug || p.id === slug);
      if (prod) {
        title = `${prod.name} | شیرین‌سرای مطهره`;
        desc = prod.shortDescription;
      }
    } else if (path === '/custom-cake') {
      title = 'سفارش کیک اختصاصی | شیرین‌سرای مطهره';
    } else if (path === '/offers') {
      title = 'تخفیف‌ها و کدهای ویژه | شیرین‌سرای مطهره';
    } else if (path === '/gallery') {
      title = 'گالری تصاویر | شیرین‌سرای مطهره';
    } else if (path === '/contact') {
      title = 'تماس با ما | شیرین‌سرای مطهره';
    } else if (path === '/faq') {
      title = 'پرسش‌های متداول | شیرین‌سرای مطهره';
    } else if (path === '/cart') {
      title = 'سبد خرید | شیرین‌سرای مطهره';
    } else if (path === '/checkout') {
      title = 'ثبت سفارش و ارسال | شیرین‌سرای مطهره';
    } else if (path === '/account' || path === '/order-tracking') {
      title = 'حساب کاربری و پیگیری سفارش | شیرین‌سرای مطهره';
    } else if (path === '/admin') {
      title = 'پنل مدیریت | شیرین‌سرای مطهره';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [path, categories, products]);

  const renderPage = () => {
    if (path === '/' || path === '') return <HomePage />;
    if (path === '/about') return <AboutPage />;
    if (path === '/shop') return <ShopPage />;
    if (path.startsWith('/category/')) {
      const slug = decodeURIComponent(path.replace('/category/', ''));
      return <ShopPage categorySlug={slug} />;
    }
    if (path.startsWith('/product/')) {
      const slug = decodeURIComponent(path.replace('/product/', ''));
      return <ProductDetailPage slug={slug} />;
    }
    if (path === '/custom-cake') return <CustomCakePage />;
    if (path === '/offers') return <OffersPage />;
    if (path === '/gallery') return <GalleryPage />;
    if (path === '/contact') return <ContactAndFaqPage initialTab="contact" />;
    if (path === '/faq') return <ContactAndFaqPage initialTab="faq" />;
    if (path === '/cart') return <CartPage />;
    if (path === '/checkout') return <CheckoutPage />;
    if (path === '/wishlist') return <WishlistPage />;
    if (path === '/account') return <AccountPage initialTab="orders" />;
    if (path === '/order-tracking') return <AccountPage initialTab="orders" />;
    if (path === '/admin') return <AdminPage />;
    if (path === '/terms') return <LegalPage mode="terms" />;
    if (path === '/privacy') return <LegalPage mode="privacy" />;
    return <HomePage />;
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F5EBDD] text-[#514B40]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
