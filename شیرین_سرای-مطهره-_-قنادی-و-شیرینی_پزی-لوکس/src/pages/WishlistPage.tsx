import React from 'react';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products, wishlistIds, navigate } = useStore();
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-7 sm:p-9 space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">لیست علاقه‌مندی‌ها</h1>
        <p className="text-sm text-[#514B40]/75">
          محصولاتی که برای خرید یا مقایسه بعدی نشانه‌گذاری کرده‌اید
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-12 text-center space-y-4">
          <Heart className="w-10 h-10 mx-auto text-[#58745F]" />
          <h2 className="text-xl font-bold text-[#514B40]">لیست علاقه‌مندی‌های شما خالی است</h2>
          <p className="text-sm text-[#514B40]/75">
            با کلیک روی آیکون قلب در کارت محصولات، شیرینی‌ها و کیک‌های محبوب خود را اینجا ذخیره کنید.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold cursor-pointer"
          >
            مشاهده فروشگاه
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
