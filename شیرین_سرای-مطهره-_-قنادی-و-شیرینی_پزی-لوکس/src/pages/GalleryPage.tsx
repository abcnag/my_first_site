import React, { useState } from 'react';
import { X } from 'lucide-react';
import { IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';

const GALLERY_ITEMS = [
  { id: 1, title: 'ویترین کیک و شیرینی‌های شیرین‌سرای مطهره', category: 'کیک‌ها', src: IMAGES.hero },
  { id: 2, title: 'کیک پسته و گل محمدی با خامه وانیلی', category: 'کیک‌ها', src: IMAGES.cakes },
  { id: 3, title: 'تیرامیسو، پاناکوتا زعفرانی و موس شکلات', category: 'دسرها', src: IMAGES.desserts },
  { id: 4, title: 'شیرینی ناپلئونی، لطیفه و نخودچی اصیل', category: 'شیرینی‌ها', src: IMAGES.pastries },
  { id: 5, title: 'کوکی شکلات چیپسی، ردولوت، کروسان و ترافل', category: 'کوکی و شکلات', src: IMAGES.cookies },
  { id: 6, title: 'باکس هدیه پاستیلی با روبان کرم', category: 'باکس‌های هدیه', src: IMAGES.giftBoxes },
];

export const GalleryPage: React.FC = () => {
  const { navigate } = useStore();
  const [filter, setFilter] = useState('همه');
  const [lightbox, setLightbox] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const tabs = ['همه', 'کیک‌ها', 'دسرها', 'شیرینی‌ها', 'کوکی و شکلات', 'باکس‌های هدیه'];
  const visible = filter === 'همه' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((g) => g.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">
            گالری تصاویر شیرین‌سرای مطهره
          </h1>
          <p className="text-sm text-[#514B40]/80">
            مجموعه تصاویر کیک‌ها، دسرهای لیوانی، شیرینی‌های تر و خشک، کوکی‌ها و باکس‌های هدیه پاستیلی
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/custom-cake')}
          className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] cursor-pointer whitespace-nowrap"
        >
          سفارش کیک مشابه
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              filter === tab
                ? 'bg-[#58745F] text-white'
                : 'bg-white text-[#514B40] border border-[#514B40]/10 hover:bg-[#C8DEC9]/40'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="group bg-white rounded-2xl border border-[#514B40]/10 overflow-hidden text-right transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#F5EBDD]">
              <img
                src={item.src}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4 space-y-1">
              <span className="text-xs text-[#58745F] font-semibold">{item.category}</span>
              <h2 className="text-sm font-bold text-[#514B40]">{item.title}</h2>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#514B40]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#514B40]/10">
              <p className="text-sm font-bold text-[#514B40]">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg hover:bg-[#F5EBDD] cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain bg-[#F5EBDD]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
