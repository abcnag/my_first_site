import React, { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { toPersianDigits } from '../utils/format';

interface ShopPageProps {
  categorySlug?: string;
}

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'newest' | 'best-seller' | 'discount';

export const ShopPage: React.FC<ShopPageProps> = ({ categorySlug }) => {
  const { products, categories, navigate } = useStore();

  const initialQuery = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }, [categorySlug]);

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('default');

  useEffect(() => {
    setSelectedSubcategory('all');
    const params = new URLSearchParams(window.location.search);
    setSearchTerm(params.get('q') || '');
  }, [categorySlug]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) || null,
    [categories, categorySlug],
  );

  const filteredProducts = useMemo(() => {
    let list = products;

    if (categorySlug) {
      list = list.filter((p) => p.categorySlug === categorySlug);
    }

    if (selectedSubcategory !== 'all') {
      list = list.filter(
        (p) => p.name === selectedSubcategory || p.subcategory === selectedSubcategory,
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.ingredients.toLowerCase().includes(q),
      );
    }

    const minVal = minPrice ? Number(minPrice) : null;
    const maxVal = maxPrice ? Number(maxPrice) : null;
    if (minVal !== null && Number.isFinite(minVal)) {
      list = list.filter((p) => (p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price) >= minVal);
    }
    if (maxVal !== null && Number.isFinite(maxVal)) {
      list = list.filter((p) => (p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price) <= maxVal);
    }

    if (onlyInStock) {
      list = list.filter((p) => p.inStock && p.stock > 0);
    }

    if (onlyDiscounted) {
      list = list.filter((p) => Boolean(p.discountPrice && p.discountPrice < p.price));
    }

    const getEffectivePrice = (p: (typeof products)[number]) =>
      p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case 'price-desc':
        sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case 'newest':
        sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
        break;
      case 'best-seller':
        sorted.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
        break;
      case 'discount':
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.discountPrice && b.discountPrice < b.price)) -
            Number(Boolean(a.discountPrice && a.discountPrice < a.price)),
        );
        break;
      default:
        break;
    }

    return sorted;
  }, [
    products,
    categorySlug,
    selectedSubcategory,
    searchTerm,
    minPrice,
    maxPrice,
    onlyInStock,
    onlyDiscounted,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSubcategory('all');
    setMinPrice('');
    setMaxPrice('');
    setOnlyInStock(false);
    setOnlyDiscounted(false);
    setSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Category Header */}
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#58745F]">
            <button type="button" onClick={() => navigate('/')} className="hover:underline cursor-pointer">
              خانه
            </button>
            <span>/</span>
            <button type="button" onClick={() => navigate('/shop')} className="hover:underline cursor-pointer">
              فروشگاه
            </button>
            {activeCategory && (
              <>
                <span>/</span>
                <span className="font-semibold text-[#514B40]">{activeCategory.name}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">
            {activeCategory ? activeCategory.name : 'فروشگاه کامل شیرین‌سرای مطهره'}
          </h1>
          <p className="text-sm text-[#514B40]/80 max-w-2xl">
            {activeCategory
              ? activeCategory.description
              : 'مجموعه کامل کیک‌ها، دسرها، شیرینی‌های تر و خشک، کوکی، کاپ‌کیک، دونات، شکلات، باکس‌های هدیه و شیرینی‌های سنتی.'}
          </p>
        </div>

        <div className="bg-[#C8DEC9]/45 rounded-2xl px-5 py-3.5 text-center shrink-0">
          <p className="text-xs text-[#58745F]">تعداد محصولات نمایشی</p>
          <p className="text-2xl font-bold text-[#514B40] tabular-nums mt-0.5">
            {toPersianDigits(filteredProducts.length)} مورد
          </p>
        </div>
      </div>

      {/* Category Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            !categorySlug
              ? 'bg-[#58745F] text-white'
              : 'bg-white text-[#514B40] border border-[#514B40]/10 hover:bg-[#C8DEC9]/40'
          }`}
        >
          همه دسته‌بندی‌ها
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => navigate(`/category/${cat.slug}`)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categorySlug === cat.slug
                ? 'bg-[#58745F] text-white'
                : 'bg-white text-[#514B40] border border-[#514B40]/10 hover:bg-[#C8DEC9]/40'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Subcategory Quick Chips when viewing a specific category */}
      {activeCategory && activeCategory.subcategories.length > 0 && (
        <div className="bg-[#C9DFF0]/35 rounded-2xl p-4 border border-[#514B40]/10 space-y-2.5">
          <p className="text-xs font-semibold text-[#58745F]">زیرمجموعه‌های {activeCategory.name}:</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedSubcategory === 'all'
                  ? 'bg-[#58745F] text-white'
                  : 'bg-white/90 text-[#514B40] hover:bg-[#C8DEC9]'
              }`}
            >
              همه مدل‌ها
            </button>
            {activeCategory.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedSubcategory === sub
                    ? 'bg-[#58745F] text-white'
                    : 'bg-white/90 text-[#514B40] hover:bg-[#C8DEC9]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search, Price Filter & Sort Bar */}
      <div className="bg-white rounded-2xl border border-[#514B40]/10 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#58745F] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جست‌وجو بر اساس نام یا مواد تشکیل‌دهنده..."
              className="w-full pr-10 pl-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F]"
            />
          </div>

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="حداقل قیمت (تومان)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F] tabular-nums"
          />

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="حداکثر قیمت (تومان)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F] tabular-nums"
          />

          <div className="relative">
            <SlidersHorizontal className="w-4 h-4 text-[#58745F] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="مرتب‌سازی محصولات"
              className="w-full pr-10 pl-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F]"
            >
              <option value="default">مرتب‌سازی پیش‌فرض</option>
              <option value="price-asc">ارزان‌ترین به گران‌ترین</option>
              <option value="price-desc">گران‌ترین به ارزان‌ترین</option>
              <option value="newest">جدیدترین محصولات</option>
              <option value="best-seller">پرفروش‌ترین محصولات</option>
              <option value="discount">دارای تخفیف ویژه</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#514B40]/10">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 accent-[#58745F] rounded"
              />
              <span>فقط کالاهای موجود</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyDiscounted}
                onChange={(e) => setOnlyDiscounted(e.target.checked)}
                className="w-4 h-4 accent-[#58745F] rounded"
              />
              <span>فقط محصولات تخفیف‌دار</span>
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#58745F] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>پاک کردن فیلترها</span>
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-12 text-center space-y-4">
          <Filter className="w-10 h-10 mx-auto text-[#58745F]" />
          <h2 className="text-xl font-bold text-[#514B40]">محصولی با این مشخصات یافت نشد</h2>
          <p className="text-sm text-[#514B40]/75">
            می‌توانید فیلتر قیمت یا جست‌وجو را تغییر دهید یا همه محصولات را مشاهده کنید.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-medium hover:bg-[#496350] transition-colors cursor-pointer"
          >
            نمایش همه محصولات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
