import React, { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, Cake, CheckCircle2, Gift, Sparkles, Star } from 'lucide-react';
import { db } from '../firebase';
import { IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { formatToman, sanitizeImageUrl, toPersianDigits } from '../utils/format';

type ShowcaseTab = 'best' | 'new' | 'today' | 'discounted' | 'boxes';

export const HomePage: React.FC = () => {
  const { navigate, categories, products, offers, reviews, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('best');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [newsletterDone, setNewsletterDone] = useState(false);

  const tabProducts = useMemo(() => {
    switch (activeTab) {
      case 'best':
        return products.filter((p) => p.isBestSeller).slice(0, 6);
      case 'new':
        return products.filter((p) => p.isNew).slice(0, 6);
      case 'today':
        return products.filter((p) => p.isFeatured).slice(0, 6);
      case 'discounted':
        return products.filter((p) => p.discountPrice && p.discountPrice < p.price).slice(0, 6);
      case 'boxes':
        return products.filter((p) => p.categorySlug === 'gift-boxes').slice(0, 6);
    }
  }, [activeTab, products]);

  const featuredOffer = offers.find((o) => o.isActive) || offers[0];
  const visibleReviews = reviews.filter((r) => r.isApproved).slice(0, 4);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !email.includes('@') || email.length < 5) {
      showToast('لطفاً یک نشانی ایمیل معتبر وارد کنید.', 'error');
      return;
    }
    setNewsletterBusy(true);
    try {
      await addDoc(collection(db, 'newsletterSubscribers'), {
        email: email.slice(0, 160),
        createdAt: serverTimestamp(),
      });
      setNewsletterDone(true);
      setNewsletterEmail('');
      showToast('عضویت شما در خبرنامه شیرین‌سرای مطهره ثبت شد.', 'success');
    } catch {
      showToast('ثبت ایمیل با خطا مواجه شد. لطفاً دوباره تلاش کنید.', 'error');
    } finally {
      setNewsletterBusy(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-8">
      {/* 1. Hero Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="bg-white rounded-3xl border border-[#514B40]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-gradient-to-b from-[#F5EBDD]/60 to-[#C8DEC9]/30 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#58745F] tracking-wide">
                قنادی و شیرینی‌پزی دست‌ساز · مدیریت مطهره سادات نقوی
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#514B40] leading-tight">
                شیرین‌سرای مطهره
              </h1>
              <p className="text-lg sm:text-xl font-semibold text-[#58745F]">
                شیرینی لحظه‌های زیبای زندگی
              </p>
              <p className="text-sm sm:text-base text-[#514B40]/85 leading-relaxed">
                با طعمی دلنشین، خاطراتی شیرین بسازید. انواع کیک‌های تازه، دسرهای مجلسی، شیرینی‌های اصیل ایرانی و باکس‌های هدیه با مواد اولیه ممتاز و تزئین ظریف.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer whitespace-nowrap"
              >
                مشاهده محصولات
              </button>
              <button
                type="button"
                onClick={() => navigate('/custom-cake')}
                className="px-6 py-3 rounded-xl bg-[#C9DFF0] text-[#514B40] text-sm font-semibold hover:bg-[#b5d2ea] transition-colors cursor-pointer whitespace-nowrap"
              >
                سفارش کیک اختصاصی
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[470px] bg-[#F5EBDD]">
            <img
              src={IMAGES.hero}
              alt="شیرین‌سرای مطهره — ویترین کیک، شیرینی و دسرهای لوکس"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Product Categories (All 10 Requested Categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#514B40]">دسته‌بندی محصولات</h2>
            <p className="text-sm text-[#514B40]/75 mt-1">
              انتخاب از میان ۱۰ گروه تخصصی کیک، دسر، شیرینی سنتی و باکس‌های هدیه
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#58745F] hover:underline cursor-pointer"
          >
            <span>مشاهده همه محصولات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/category/${cat.slug}`)}
              className={`group text-right rounded-2xl border border-[#514B40]/10 overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                idx % 2 === 0 ? 'bg-white' : 'bg-[#C8DEC9]/30'
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F5EBDD]">
                <img
                  src={sanitizeImageUrl(cat.imageUrl, IMAGES.cakes)}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-3.5 space-y-1">
                <h3 className="text-sm font-bold text-[#514B40] group-hover:text-[#58745F] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#514B40]/65 tabular-nums">
                  {toPersianDigits(cat.subcategories.length)} محصول متنوع
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Curated Collections: Best Sellers, Newest, Today's Special, Discounts, Occasion Boxes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#514B40]/10 pb-5">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#514B40]">ویترین منتخب شیرین‌سرای مطهره</h2>
            <p className="text-sm text-[#514B40]/75 mt-1">
              پرفروش‌ترین‌ها، تازه‌های کارگاه، پیشنهاد امروز، تخفیف‌دارها و باکس‌های مناسبتی
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#C8DEC9]/35 p-1.5 rounded-xl border border-[#514B40]/10">
            {[
              { id: 'best', label: 'پرفروش‌ترین‌ها' },
              { id: 'new', label: 'جدیدترین محصولات' },
              { id: 'today', label: 'پیشنهاد ویژه امروز' },
              { id: 'discounted', label: 'محصولات تخفیف‌دار' },
              { id: 'boxes', label: 'باکس‌های مناسبتی' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as ShowcaseTab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#58745F] shadow-xs'
                    : 'text-[#514B40]/80 hover:text-[#514B40]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tabProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {featuredOffer && (
          <div className="bg-[#C9DFF0]/55 rounded-2xl border border-[#514B40]/10 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#58745F]">
                <Gift className="w-4 h-4" />
                <span>{featuredOffer.badgeText}</span>
                <span>·</span>
                <span>{featuredOffer.validUntil}</span>
              </div>
              <h3 className="text-xl font-bold text-[#514B40]">{featuredOffer.title}</h3>
              <p className="text-sm text-[#514B40]/80">{featuredOffer.description}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-white px-4 py-2.5 rounded-xl border border-[#514B40]/15 text-sm font-bold text-[#58745F] tracking-wider">
                {featuredOffer.code}
              </div>
              <button
                type="button"
                onClick={() => navigate('/offers')}
                className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer whitespace-nowrap"
              >
                همه تخفیف‌ها
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. About Summary & Custom Cake Studio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#C8DEC9]/45 rounded-3xl border border-[#58745F]/20 p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span className="text-xs font-semibold text-[#58745F]">معرفی کوتاه شیرین‌سرای مطهره</span>
            <h2 className="font-display text-3xl font-bold text-[#514B40]">
              با مهر و ظرافت، میزبان لحظه‌های شما
            </h2>
            <p className="text-sm text-[#514B40]/85 leading-relaxed">
              «بنده مطهره سادات نقوی هستم. سلام عرض می‌کنم خدمت مشتری عزیز و گرامی. از اینکه شیرین‌سرای مطهره را برای شیرین‌تر کردن لحظه‌های زیبای خود انتخاب کرده‌اید، صمیمانه سپاسگزارم.»
            </p>
            <p className="text-sm text-[#514B40]/80 leading-relaxed">
              تمرکز ما بر تازگی پخت روز، انتخاب مواد اولیه سالم و توجه دقیق به سلیقه و ذائقه هر خانواده است.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="px-5 py-2.5 rounded-xl bg-white text-[#514B40] text-sm font-semibold border border-[#514B40]/15 hover:bg-[#F5EBDD] transition-colors cursor-pointer"
            >
              مطالعه معرفی کامل مجموعه
            </button>
          </div>
        </div>

        <div className="bg-[#C9DFF0]/55 rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#58745F]">
              <Cake className="w-4 h-4" />
              <span>طراحی کاملاً سفارشی</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#514B40]">
              سفارش کیک اختصاصی مراسم شما
            </h2>
            <p className="text-sm text-[#514B40]/85 leading-relaxed">
              نوع کیک، طعم اسفنج و خامه، وزن، تعداد طبقات، رنگ‌بندی دلخواه و متن روی کیک را انتخاب کنید و تصویر نمونه بفرستید تا دقیقاً مطابق خواسته شما آماده شود.
            </p>
            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center text-xs text-[#514B40]">
              <div className="bg-white/75 rounded-xl p-2.5">انتخاب طعم و فیلینگ</div>
              <div className="bg-white/75 rounded-xl p-2.5">رنگ‌بندی پاستیلی دلخواه</div>
              <div className="bg-white/75 rounded-xl p-2.5">ثبت تصویر نمونه</div>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => navigate('/custom-cake')}
              className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
            >
              طراحی و ثبت کیک اختصاصی
            </button>
          </div>
        </div>
      </section>

      {/* 5. Reviews & Gallery & Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Customer Reviews */}
        <div className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#514B40]">دیدگاه مشتریان</h2>
              <p className="text-xs text-[#514B40]/70 mt-1">
                نظرات ثبت‌شده پس از تأیید مدیر منتشر می‌شوند · دیدگاه‌های اولیه با برچسب نمونه مشخص شده‌اند
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleReviews.map((rev, i) => (
              <div
                key={rev.id || i}
                className="bg-white rounded-2xl border border-[#514B40]/10 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${idx < rev.rating ? 'fill-amber-400' : 'text-[#514B40]/20'}`}
                        />
                      ))}
                    </div>
                    {rev.isSample && (
                      <span className="text-[11px] font-medium text-[#58745F] bg-[#C8DEC9]/45 px-2 py-0.5 rounded-md">
                        نمونه آزمایشی
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#514B40]/85 leading-relaxed">{rev.comment}</p>
                </div>
                <div className="pt-3 border-t border-[#514B40]/10 text-xs">
                  <p className="font-bold text-[#514B40]">{rev.authorName}</p>
                  <p className="text-[#58745F] mt-0.5">محصول: {rev.productName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gallery Strip */}
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#514B40]">گالری شیرین‌سرای مطهره</h2>
              <p className="text-sm text-[#514B40]/75 mt-1">نمایی از کیک‌ها، دسرها، شیرینی‌های تازه و باکس‌های هدیه</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/gallery')}
              className="text-sm font-semibold text-[#58745F] hover:underline cursor-pointer"
            >
              مشاهده گالری کامل
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { src: IMAGES.hero, title: 'ویترین شیرینی و کیک' },
              { src: IMAGES.cakes, title: 'کیک پسته و گل محمدی' },
              { src: IMAGES.desserts, title: 'دسرهای لیوانی مجلسی' },
              { src: IMAGES.pastries, title: 'شیرینی تر و خشک' },
              { src: IMAGES.cookies, title: 'کوکی، کروسان و ترافل' },
              { src: IMAGES.giftBoxes, title: 'باکس هدیه پاستیلی' },
            ].map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => navigate('/gallery')}
                className="group relative aspect-square rounded-2xl overflow-hidden border border-[#514B40]/10 cursor-pointer"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#58745F]">
              <Sparkles className="w-4 h-4" />
              <span>خبرنامه شیرین‌سرای مطهره</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#514B40]">
              از تخفیف‌ها و محصولات تازه باخبر شوید
            </h2>
            <p className="text-sm text-[#514B40]/75">
              با عضویت در خبرنامه، کدهای تخفیف مناسبتی و زمان بازشدن سفارش‌های عید و یلدا را دریافت کنید.
            </p>
          </div>

          {newsletterDone ? (
            <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C8DEC9]/60 text-[#514B40] text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 text-[#58745F]" />
              <span>عضویت شما با موفقیت ثبت شد.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 min-w-[300px]">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="ایمیل خود را وارد کنید (example@mail.com)"
                className="flex-1 sm:w-72 px-4 py-3 rounded-xl bg-[#F5EBDD]/60 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F]"
              />
              <button
                type="submit"
                disabled={newsletterBusy}
                className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {newsletterBusy ? 'در حال ثبت...' : 'عضویت در خبرنامه'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
