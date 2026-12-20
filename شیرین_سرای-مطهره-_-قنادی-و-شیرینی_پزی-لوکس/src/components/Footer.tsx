import React from 'react';
import { Phone, MapPin, Clock, Instagram, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandEmblem } from './Navbar';

export const Footer: React.FC = () => {
  const { navigate, categories, storeSettings } = useStore();

  return (
    <footer className="bg-[#C8DEC9]/45 border-t border-[#58745F]/20 text-[#514B40] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandEmblem className="w-10 h-10" />
              <div>
                <p className="font-display text-xl font-bold text-[#514B40]">شیرین‌سرای مطهره</p>
                <p className="text-xs text-[#58745F]">مدیریت: مطهره سادات نقوی</p>
              </div>
            </div>
            <p className="text-sm text-[#514B40]/85 leading-relaxed">
              تولید و عرضه انواع کیک‌های خانگی و مجلسی، دسرهای مدرن، شیرینی‌های تر و خشک، کوکی و باکس‌های هدیه با مواد اولیه تازه و دقت در ذائقه شما.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {storeSettings.instagramHandle && (
                <a
                  href={`https://instagram.com/${storeSettings.instagramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 border border-[#514B40]/10 text-xs font-medium hover:bg-[#C9DFF0] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#58745F]" />
                  <span>اینستاگرام</span>
                </a>
              )}
              {storeSettings.telegramHandle && (
                <a
                  href={`https://t.me/${storeSettings.telegramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 border border-[#514B40]/10 text-xs font-medium hover:bg-[#C9DFF0] transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-[#58745F]" />
                  <span>تلگرام</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-bold text-[#514B40] mb-4">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'صفحه اصلی', path: '/' },
                { label: 'معرفی ما', path: '/about' },
                { label: 'فروشگاه کامل', path: '/shop' },
                { label: 'سفارش کیک اختصاصی', path: '/custom-cake' },
                { label: 'تخفیف‌ها و کدهای ویژه', path: '/offers' },
                { label: 'گالری تصاویر', path: '/gallery' },
                { label: 'پیگیری سفارش', path: '/order-tracking' },
                { label: 'پرسش‌های متداول', path: '/faq' },
                { label: 'تماس با ما', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="text-[#514B40]/85 hover:text-[#58745F] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="text-base font-bold text-[#514B40] mb-4">دسته‌بندی محصولات</h3>
            <ul className="grid grid-cols-1 gap-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/category/${cat.slug}`)}
                    className="text-[#514B40]/85 hover:text-[#58745F] transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Policies */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#514B40] mb-4">اطلاعات تماس و قوانین</h3>
            <div className="space-y-3 text-sm text-[#514B40]/85">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <span>{storeSettings.phone}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <span>{storeSettings.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <span>{storeSettings.workingHours}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#514B40]/10 flex flex-col gap-2 text-xs">
              <button
                type="button"
                onClick={() => navigate('/terms')}
                className="text-right text-[#514B40]/80 hover:text-[#58745F] cursor-pointer"
              >
                قوانین و مقررات خرید و ثبت سفارش
              </button>
              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="text-right text-[#514B40]/80 hover:text-[#58745F] cursor-pointer"
              >
                سیاست حفظ حریم خصوصی مشتریان
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="text-right text-[#58745F] hover:underline cursor-pointer pt-1"
              >
                ورود به پنل مدیریت فروشگاه
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#514B40]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#514B40]/75">
          <p>تمامی حقوق مادی و معنوی این وب‌سایت متعلق به مجموعه «شیرین‌سرای مطهره» (مطهره سادات نقوی) است.</p>
          <p>طراحی‌شده با طیف کرم، سبز پاستیلی و آبی پاستیلی</p>
        </div>
      </div>
    </footer>
  );
};
