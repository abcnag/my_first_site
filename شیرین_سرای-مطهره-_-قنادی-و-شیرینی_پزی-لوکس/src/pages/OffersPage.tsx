import React from 'react';
import { Check, Copy, Gift, Percent } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { formatToman, toPersianDigits } from '../utils/format';

export const OffersPage: React.FC = () => {
  const { offers, products, navigate, showToast } = useStore();
  const [copiedCode, setCopiedCode] = React.useState<string>('');

  const discountedProducts = products.filter(
    (p) => p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price,
  );

  const handleCopy = (code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`کد تخفیف ${code} کپی شد.`, 'success');
    window.setTimeout(() => setCopiedCode(''), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      <div className="bg-gradient-to-l from-[#C8DEC9]/60 via-[#F5EBDD] to-[#C9DFF0]/60 rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#58745F]">
          <Percent className="w-4 h-4" />
          <span>جشنواره‌ها و کدهای تخفیف شیرین‌سرای مطهره</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">
          تخفیف‌ها و پیشنهادهای ویژه
        </h1>
        <p className="text-sm text-[#514B40]/85 max-w-2xl">
          از تخفیف‌های روزانه، پیشنهادهای هفته، پکیج‌های اقتصادی، تخفیف خرید عمده و باکس‌های ترکیبی بهره‌مند شوید و کدهای تخفیف را در سبد خرید اعمال کنید.
        </p>
      </div>

      {/* Coupons Grid */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#514B40]">کدهای تخفیف فعال</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers
            .filter((o) => o.isActive)
            .map((offer, idx) => (
              <div
                key={offer.id}
                className={`rounded-3xl border border-[#514B40]/10 p-6 flex flex-col justify-between gap-5 ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-[#C9DFF0]/35'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#58745F]">{offer.badgeText}</span>
                    <span className="text-[#514B40]/70">اعتبار: {offer.validUntil}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#514B40]">{offer.title}</h3>
                  <p className="text-sm text-[#514B40]/80 leading-relaxed">{offer.description}</p>
                  <p className="text-xs text-[#514B40]/70 bg-[#F5EBDD]/70 rounded-xl p-3">
                    شرایط استفاده: {offer.conditions} (حداقل خرید: {formatToman(offer.minOrderAmount)})
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#514B40]/10">
                  <div className="flex items-center gap-2">
                    <span className="px-4 py-2 rounded-xl bg-[#C8DEC9]/60 text-[#514B40] text-sm font-bold tracking-wider">
                      {offer.code}
                    </span>
                    <span className="text-xs font-bold text-[#58745F] tabular-nums">
                      {toPersianDigits(offer.discountPercent)}٪ تخفیف
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(offer.code)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#58745F] text-white text-xs font-semibold hover:bg-[#496350] cursor-pointer"
                  >
                    {copiedCode === offer.code ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی کد</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Special Promotional Categories */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'باکس‌های اقتصادی و عصرانه',
            desc: 'پک‌های ترکیبی اقتصادی برای دورهمی‌های دوستانه و پذیرایی روزانه با قیمت مقرون‌به‌صرفه.',
            cta: 'مشاهده باکس‌ها',
            path: '/category/gift-boxes',
          },
          {
            title: 'پیشنهادهای مناسبتی و اعیاد',
            desc: 'شیرینی‌های اصیل نوروزی، یلدا و رمضان با بسته‌بندی ویژه و تخفیف پیش‌سفارش.',
            cta: 'مشاهده مناسبتی‌ها',
            path: '/category/traditional-seasonal',
          },
          {
            title: 'تخفیف سفارش‌های خاص و عمده',
            desc: 'برای مراسم، همایش‌ها و سفارش‌های کیک چندطبقه از تخفیف ویژه حجم سفارش برخوردار شوید.',
            cta: 'سفارش کیک اختصاصی',
            path: '/custom-cake',
          },
        ].map((box) => (
          <div
            key={box.title}
            className="bg-[#C8DEC9]/35 rounded-2xl border border-[#58745F]/20 p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <Gift className="w-6 h-6 text-[#58745F]" />
              <h3 className="text-base font-bold text-[#514B40]">{box.title}</h3>
              <p className="text-xs sm:text-sm text-[#514B40]/80 leading-relaxed">{box.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(box.path)}
              className="self-start px-4 py-2 rounded-xl bg-white text-[#514B40] text-xs font-semibold border border-[#514B40]/15 hover:bg-[#C9DFF0] transition-colors cursor-pointer"
            >
              {box.cta}
            </button>
          </div>
        ))}
      </section>

      {/* Discounted Products Grid */}
      {discountedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#514B40]">محصولات دارای تخفیف ویژه</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {discountedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
