import React, { useState } from 'react';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const BrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#C8DEC9" stroke="#58745F" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="17" fill="#F5EBDD" stroke="#C9DFF0" strokeWidth="1.5" />
    <path
      d="M24 12C26.5 16 30 18.5 34 19.5C30 21 26.5 23.5 24 28C21.5 23.5 18 21 14 19.5C18 18.5 21.5 16 24 12Z"
      fill="#58745F"
    />
    <path
      d="M17 31C19.5 29.5 21.8 29 24 29C26.2 29 28.5 29.5 31 31"
      stroke="#514B40"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="24" cy="34" r="1.5" fill="#58745F" />
  </svg>
);

export const Navbar: React.FC = () => {
  const {
    currentPath,
    navigate,
    categories,
    totalCartCount,
    setCartDrawerOpen,
    wishlistIds,
    user,
    isAdmin,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
    navigate(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    if (q) {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  const navLinkClass = (path: string) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      currentPath === path
        ? 'text-[#58745F] border-[#58745F]'
        : 'text-[#514B40] border-transparent hover:text-[#58745F] hover:border-[#C8DEC9]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F5EBDD]/95 backdrop-blur-md border-b border-[#514B40]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-6">
          {/* Right: Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#514B40] hover:bg-[#C8DEC9]/40 transition-colors cursor-pointer"
              aria-label="باز کردن منو"
            >
              <Menu className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="flex items-center gap-2.5 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#58745F] rounded-lg"
            >
              <BrandEmblem className="w-9 h-9 shrink-0" />
              <span className="font-display text-xl sm:text-2xl font-bold text-[#514B40] whitespace-nowrap shrink-0">
                شیرین‌سرای مطهره
              </span>
            </button>
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="منوی اصلی">
            <button type="button" onClick={() => handleNav('/')} className={`${navLinkClass('/')} cursor-pointer`}>
              خانه
            </button>
            <button type="button" onClick={() => handleNav('/about')} className={`${navLinkClass('/about')} cursor-pointer`}>
              معرفی ما
            </button>
            <button type="button" onClick={() => handleNav('/shop')} className={`${navLinkClass('/shop')} cursor-pointer`}>
              فروشگاه
            </button>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                className={`flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  currentPath.startsWith('/category/')
                    ? 'text-[#58745F] border-[#58745F]'
                    : 'text-[#514B40] border-transparent hover:text-[#58745F]'
                }`}
              >
                <span>دسته‌بندی‌ها</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {categoriesOpen && (
                <div className="absolute top-full right-0 pt-2 w-[540px] z-50">
                  <div className="bg-white rounded-2xl shadow-lg border border-[#514B40]/10 p-5 grid grid-cols-2 gap-2.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleNav(`/category/${cat.slug}`)}
                        className="flex items-center justify-between text-right px-3.5 py-2.5 rounded-xl hover:bg-[#C8DEC9]/35 transition-colors cursor-pointer group"
                      >
                        <span className="text-sm font-medium text-[#514B40] group-hover:text-[#58745F]">
                          {cat.name}
                        </span>
                        <span className="text-xs text-[#514B40]/55 tabular-nums">
                          {cat.subcategories.length} مدل
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNav('/custom-cake')}
              className={`${navLinkClass('/custom-cake')} cursor-pointer`}
            >
              کیک اختصاصی
            </button>
            <button type="button" onClick={() => handleNav('/offers')} className={`${navLinkClass('/offers')} cursor-pointer`}>
              تخفیف‌ها
            </button>
            <button type="button" onClick={() => handleNav('/contact')} className={`${navLinkClass('/contact')} cursor-pointer`}>
              تماس با ما
            </button>
          </nav>

          {/* Left: Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2.5 rounded-xl text-[#514B40] hover:bg-[#C9DFF0]/60 transition-colors cursor-pointer"
              aria-label="جست‌وجوی محصولات"
              title="جست‌وجو"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('/wishlist')}
              className="relative p-2.5 rounded-xl text-[#514B40] hover:bg-[#C9DFF0]/60 transition-colors cursor-pointer"
              aria-label="علاقه‌مندی‌ها"
              title="علاقه‌مندی‌ها"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8DEC9] text-[#514B40] text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C8DEC9] text-[#514B40] text-xs font-semibold hover:bg-[#b5d2b7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="پنل مدیریت"
              >
                <ShieldCheck className="w-4 h-4 text-[#58745F]" />
                <span>پنل مدیر</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNav('/account')}
              className="p-2.5 rounded-xl text-[#514B40] hover:bg-[#C9DFF0]/60 transition-colors cursor-pointer flex items-center gap-1.5"
              aria-label="حساب کاربری"
              title={user ? user.displayName || 'حساب کاربری' : 'ورود / حساب کاربری'}
            >
              <User className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#58745F] text-white hover:bg-[#496350] transition-colors cursor-pointer shrink-0"
              aria-label="سبد خرید"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">سبد خرید</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C9DFF0] text-[#514B40] text-xs font-bold flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className="pb-4 pt-1">
            <div className="flex items-center gap-2 bg-white rounded-xl border border-[#514B40]/15 px-3 py-2">
              <Search className="w-4 h-4 text-[#58745F] shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جست‌وجوی کیک شکلاتی، تیرامیسو، ناپلئونی، باکس هدیه..."
                className="w-full bg-transparent text-sm text-[#514B40] placeholder:text-[#514B40]/45 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#C9DFF0] text-[#514B40] text-xs font-semibold hover:bg-[#b5d2ea] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                جست‌وجو
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#514B40]/60 hover:text-[#514B40] cursor-pointer"
                aria-label="بستن جست‌وجو"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Slide-Over Menu Drawer (All 15 Requested Items) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#514B40]/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#F5EBDD] h-full overflow-y-auto p-6 shadow-xl flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#514B40]/10 pb-4">
              <div className="flex items-center gap-2">
                <BrandEmblem className="w-8 h-8" />
                <span className="font-display text-lg font-bold text-[#514B40]">شیرین‌سرای مطهره</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#514B40] hover:bg-[#C8DEC9]/50 cursor-pointer"
                aria-label="بستن منو"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              {[
                { label: 'خانه', path: '/' },
                { label: 'معرفی ما', path: '/about' },
                { label: 'فروشگاه کامل', path: '/shop' },
                { label: 'سفارش کیک اختصاصی', path: '/custom-cake' },
                { label: 'تخفیف‌ها و پیشنهادها', path: '/offers' },
                { label: 'گالری تصاویر', path: '/gallery' },
                { label: 'پیگیری سفارش', path: '/order-tracking' },
                { label: 'حساب کاربری', path: '/account' },
                { label: 'علاقه‌مندی‌ها', path: '/wishlist' },
                { label: 'پرسش‌های متداول', path: '/faq' },
                { label: 'تماس با ما', path: '/contact' },
              ].map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className="text-right px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#514B40] hover:bg-[#C8DEC9]/50 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="text-right px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[#C8DEC9] text-[#514B40] cursor-pointer"
                >
                  پنل مدیریت فروشگاه
                </button>
              )}
            </div>

            <div className="border-t border-[#514B40]/10 pt-4">
              <p className="text-xs font-semibold text-[#58745F] mb-2.5 px-2">دسته‌بندی محصولات</p>
              <div className="grid grid-cols-1 gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleNav(`/category/${cat.slug}`)}
                    className="text-right px-3 py-2 rounded-lg text-sm text-[#514B40]/90 hover:bg-[#C9DFF0]/50 transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
