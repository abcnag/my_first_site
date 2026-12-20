import React from 'react';
import { Award, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/catalog';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Owner Introduction Section */}
      <section className="bg-white rounded-3xl border border-[#514B40]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 bg-gradient-to-b from-[#F5EBDD]/70 via-[#C8DEC9]/25 to-[#C9DFF0]/25 space-y-6 flex flex-col justify-center">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#58745F]">معرفی صاحب مجموعه شیرین‌سرای مطهره</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#514B40]">
              مطهره سادات نقوی
            </h1>
          </div>

          <blockquote className="bg-white/90 rounded-2xl border border-[#58745F]/20 p-6 sm:p-7 space-y-3 text-sm sm:text-base text-[#514B40] leading-loose shadow-xs">
            <p className="font-bold text-[#58745F]">بنده مطهره سادات نقوی هستم.</p>
            <p>
              سلام عرض می‌کنم خدمت مشتری عزیز و گرامی. هر خریدی که دارید، در این قسمت بنویسید. با معرفی نام خود و آدرس، سفارش خود را برای ما ثبت کنید.
            </p>
            <p>امیدوارم از محصولات ما لذت ببرید و مورد پسندتان باشد.</p>
            <p className="font-semibold">
              از اینکه شیرین‌سرای مطهره را برای شیرین‌تر کردن لحظات زیبای خود انتخاب کرده‌اید، صمیمانه سپاسگزارم.
            </p>
          </blockquote>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
            >
              مشاهده و ثبت سفارش محصولات
            </button>
            <button
              type="button"
              onClick={() => navigate('/custom-cake')}
              className="px-6 py-3 rounded-xl bg-[#C9DFF0] text-[#514B40] text-sm font-semibold hover:bg-[#b5d2ea] transition-colors cursor-pointer"
            >
              سفارش کیک اختصاصی
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[440px]">
          <img
            src={IMAGES.giftBoxes}
            alt="محصولات دست‌ساز شیرین‌سرای مطهره"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:absolute lg:inset-0 object-cover"
          />
        </div>
      </section>

      {/* Values & Craftsmanship */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-3xl font-bold text-[#514B40]">اصول کار در شیرین‌سرای مطهره</h2>
          <p className="text-sm text-[#514B40]/75">
            تلاش ما ارائه محصولاتی تازه، پاکیزه و متناسب با سلیقه خانواده‌های ایرانی است.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Leaf,
              title: 'کیفیت مواد اولیه',
              text: 'استفاده از کره و خامه مرغوب، آرد باکیفیت، مغزهای تازه و طعم‌دهنده‌های طبیعی مانند زعفران و هل.',
              bg: 'bg-[#C8DEC9]/40',
            },
            {
              icon: Sparkles,
              title: 'تازگی پخت روز',
              text: 'محصولات تر، دسرها و کیک‌های سفارشی متناسب با زمان تحویل شما آماده می‌شوند تا حداکثر طراوت حفظ شود.',
              bg: 'bg-white',
            },
            {
              icon: HeartHandshake,
              title: 'توجه به سلیقه مشتری',
              text: 'امکان شخصی‌سازی میزان شیرینی، طعم فیلینگ، رنگ‌بندی و متن روی کیک برای مطابقت کامل با نظر شما.',
              bg: 'bg-[#C9DFF0]/45',
            },
            {
              icon: Award,
              title: 'دقت در تهیه و بسته‌بندی',
              text: 'رعایت کامل نظافت کارگاهی و بسته‌بندی مرتب با رنگ‌های ملایم و آراسته برای هدیه و میزبانی.',
              bg: 'bg-white',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`${item.bg} rounded-2xl border border-[#514B40]/10 p-6 space-y-3`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#F5EBDD] flex items-center justify-center text-[#58745F]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#514B40]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#514B40]/80 leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
