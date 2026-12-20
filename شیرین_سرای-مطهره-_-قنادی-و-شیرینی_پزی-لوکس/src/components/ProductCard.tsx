import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatToman, sanitizeImageUrl, toPersianDigits } from '../utils/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, wishlistIds, toggleWishlist } = useStore();
  const [imgError, setImgError] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price);
  const activePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  return (
    <article className="bg-white rounded-2xl border border-[#514B40]/10 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Media Slot (65% visual dominance, 4:3 uniform aspect) */}
      <div className="relative aspect-[4/3] bg-[#F5EBDD]/60 overflow-hidden">
        {!imgError ? (
          <img
            src={sanitizeImageUrl(product.imageUrl, '/src/assets/images/category_cakes_collection_1797598837774.jpg')}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            onClick={() => navigate(`/product/${product.slug}`)}
            className="w-full h-full object-cover cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div
            onClick={() => navigate(`/product/${product.slug}`)}
            className="w-full h-full bg-gradient-to-br from-[#F5EBDD] via-[#C8DEC9]/40 to-[#C9DFF0]/40 flex flex-col items-center justify-center p-4 text-center cursor-pointer"
          >
            <span className="font-display text-lg font-bold text-[#514B40]">{product.name}</span>
            <span className="text-xs text-[#58745F] mt-1">{product.categoryName}</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void toggleWishlist(product.id);
          }}
          className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-[#58745F] text-white'
              : 'bg-white/90 text-[#514B40] hover:bg-[#C9DFF0]'
          }`}
          aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {hasDiscount && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#C9DFF0] text-[#514B40] text-xs font-bold tabular-nums">
            {toPersianDigits(discountPercent)}٪ تخفیف
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#58745F]">
            <span>{product.categoryName}</span>
            <span className="flex items-center gap-1 text-[#514B40]/80 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{toPersianDigits(product.rating)}</span>
            </span>
          </div>

          <h3
            onClick={() => navigate(`/product/${product.slug}`)}
            className="text-base font-bold text-[#514B40] hover:text-[#58745F] transition-colors cursor-pointer line-clamp-1"
          >
            {product.name}
          </h3>

          <p className="text-xs text-[#514B40]/75 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-[#514B40]/10 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-base font-bold text-[#514B40] tabular-nums">
                  {formatToman(activePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-[#514B40]/45 line-through tabular-nums">
                    {formatToman(product.price)}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#514B40]/65">{product.unitLabel}</span>
            </div>

            <span
              className={`text-xs font-medium ${
                product.inStock && product.stock > 0 ? 'text-[#58745F]' : 'text-red-700'
              }`}
            >
              {product.inStock && product.stock > 0 ? 'موجود' : 'ناموجود'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!product.inStock || product.stock <= 0}
              onClick={() => addToCart(product, 1)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                product.inStock && product.stock > 0
                  ? 'bg-[#58745F] text-white hover:bg-[#496350]'
                  : 'bg-[#514B40]/10 text-[#514B40]/45 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.inStock && product.stock > 0 ? 'افزودن به سبد' : 'اتمام موجودی'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/product/${product.slug}`)}
              className="py-2.5 px-3 rounded-xl bg-[#C9DFF0]/70 text-[#514B40] text-xs font-medium hover:bg-[#C9DFF0] transition-colors cursor-pointer whitespace-nowrap"
            >
              جزئیات
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
