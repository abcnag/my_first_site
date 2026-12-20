import React, { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Star,
  ThermometerSnowflake,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { formatToman, sanitizeImageUrl, toPersianDigits } from '../utils/format';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    products,
    reviews,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    user,
    userProfile,
    signInWithGoogle,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
    [products, slug],
  );

  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#514B40]">محصول موردنظر یافت نشد</h1>
        <p className="text-sm text-[#514B40]/75">ممکن است این محصول حذف شده باشد یا نشانی آن تغییر کرده باشد.</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold cursor-pointer"
        >
          بازگشت به فروشگاه
        </button>
      </div>
    );
  }

  const activeImage = selectedImage || product.imageUrl;
  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price);
  const activePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  const productReviews = reviews.filter(
    (r) => (r.productId === product.id || r.productName === product.name) && (r.isApproved || r.userId === user?.uid),
  );

  const similarProducts = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 3);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }
    const cleanComment = reviewComment.trim();
    if (cleanComment.length < 3) {
      showToast('لطفاً نظر خود را با جزئیات بیشتری بنویسید.', 'error');
      return;
    }
    setReviewSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        authorName: (userProfile?.fullName || user.displayName || 'مشتری عزیز').slice(0, 100),
        productId: product.id.slice(0, 128),
        productName: product.name.slice(0, 160),
        rating: reviewRating,
        comment: cleanComment.slice(0, 800),
        isApproved: false,
        isSample: false,
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      setReviewSubmitted(true);
      showToast('نظر شما ثبت شد و پس از تأیید مدیر در صفحه محصول نمایش داده می‌شود.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#58745F]">
        <button type="button" onClick={() => navigate('/')} className="hover:underline cursor-pointer">
          خانه
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => navigate(`/category/${product.categorySlug}`)}
          className="hover:underline cursor-pointer"
        >
          {product.categoryName}
        </button>
        <span>/</span>
        <span className="font-semibold text-[#514B40]">{product.name}</span>
      </div>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Product Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="bg-white rounded-3xl border border-[#514B40]/10 overflow-hidden aspect-[4/3]">
            <img
              src={sanitizeImageUrl(activeImage, '/src/assets/images/category_cakes_collection_1797598837774.jpg')}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {product.galleryImages.length > 1 && (
            <div className="flex items-center gap-3">
              {product.galleryImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === img ? 'border-[#58745F]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={sanitizeImageUrl(img, product.imageUrl)}
                    alt={`${product.name} نمای ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Buy Controls */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#58745F] font-semibold">{product.categoryName}</span>
              <span
                className={`font-semibold px-2.5 py-1 rounded-lg ${
                  product.inStock && product.stock > 0
                    ? 'bg-[#C8DEC9]/60 text-[#514B40]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {product.inStock && product.stock > 0
                  ? `موجود (${toPersianDigits(product.stock)} عدد در کارگاه)`
                  : 'ناموجود'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">{product.name}</h1>

            <div className="flex items-center gap-3 text-xs text-[#514B40]/75">
              <span className="flex items-center gap-1 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <strong className="text-[#514B40]">{toPersianDigits(product.rating)}</strong>
                <span>({toPersianDigits(product.reviewCount)} دیدگاه)</span>
              </span>
              <span>·</span>
              <span>{product.weightOrCount}</span>
            </div>
          </div>

          <p className="text-sm text-[#514B40]/85 leading-relaxed">{product.description}</p>

          {/* Price Block */}
          <div className="bg-[#F5EBDD]/70 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#514B40]/70">قیمت ({product.unitLabel}):</span>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-bold text-[#514B40] tabular-nums">
                  {formatToman(activePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-[#514B40]/45 line-through tabular-nums">
                    {formatToman(product.price)}
                  </span>
                )}
              </div>
            </div>

            {hasDiscount && (
              <span className="px-3 py-1.5 rounded-xl bg-[#C9DFF0] text-[#514B40] text-xs font-bold tabular-nums">
                {toPersianDigits(discountPercent)}٪ تخفیف ویژه
              </span>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-[#F5EBDD] rounded-xl p-1.5 border border-[#514B40]/10">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#514B40] hover:bg-[#C8DEC9] cursor-pointer"
                aria-label="کاهش"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-bold tabular-nums">
                {toPersianDigits(quantity)} {product.unitType === 'kg' ? 'کیلوگرم' : 'عدد / بسته'}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#514B40] hover:bg-[#C8DEC9] cursor-pointer"
                aria-label="افزایش"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock || product.stock <= 0}
              onClick={() => addToCart(product, quantity)}
              className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>افزودن به سبد خرید</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleWishlist(product.id)}
              className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#C8DEC9] border-[#58745F] text-[#514B40]'
                  : 'bg-white border-[#514B40]/15 text-[#514B40] hover:bg-[#C9DFF0]/50'
              }`}
              aria-label="علاقه‌مندی"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current text-[#58745F]' : ''}`} />
            </button>
          </div>

          {/* Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#514B40]/10 text-xs">
            <div className="bg-[#C8DEC9]/25 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#58745F]">
                <Package className="w-4 h-4" />
                <span>مواد تشکیل‌دهنده</span>
              </div>
              <p className="text-[#514B40]/85 leading-relaxed">{product.ingredients}</p>
            </div>

            <div className="bg-[#C9DFF0]/30 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#58745F]">
                <ThermometerSnowflake className="w-4 h-4" />
                <span>شرایط نگهداری</span>
              </div>
              <p className="text-[#514B40]/85 leading-relaxed">{product.storageConditions}</p>
            </div>

            <div className="sm:col-span-2 bg-[#F5EBDD]/70 rounded-xl p-3.5 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 font-bold text-[#514B40]">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>اطلاعات آلرژی‌زا:</span>
              </div>
              <span className="text-[#514B40]/85">{product.allergens.join(' · ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#514B40]">نظرات مشتریان درباره این محصول</h2>
          {productReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#514B40]/10 p-6 text-sm text-[#514B40]/75">
              هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفری باشید که نظر خود را ثبت می‌کند.
            </div>
          ) : (
            <div className="space-y-3">
              {productReviews.map((rev, i) => (
                <div key={rev.id || i} className="bg-white rounded-2xl border border-[#514B40]/10 p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#514B40]">{rev.authorName}</span>
                    <div className="flex items-center gap-2">
                      {rev.isSample && (
                        <span className="text-[11px] bg-[#C8DEC9]/50 text-[#58745F] px-2 py-0.5 rounded">
                          نمونه آزمایشی
                        </span>
                      )}
                      {!rev.isApproved && (
                        <span className="text-[11px] bg-[#C9DFF0] text-[#514B40] px-2 py-0.5 rounded">
                          در انتظار تأیید مدیر
                        </span>
                      )}
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-[#514B40]/20'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[#514B40]/85 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#514B40]/10 p-6 space-y-4 h-fit">
          <h3 className="text-lg font-bold text-[#514B40]">ثبت دیدگاه جدید</h3>
          {reviewSubmitted ? (
            <div className="bg-[#C8DEC9]/45 rounded-xl p-4 flex items-start gap-2.5 text-sm text-[#514B40]">
              <CheckCircle2 className="w-5 h-5 text-[#58745F] shrink-0 mt-0.5" />
              <span>دیدگاه شما با موفقیت ثبت شد و پس از بررسی مدیر در سایت منتشر خواهد شد.</span>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#514B40] mb-1.5">امتیاز شما:</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`امتیاز ${star}`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= reviewRating ? 'fill-amber-400 text-amber-500' : 'text-[#514B40]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#514B40] mb-1.5">متن نظر شما:</label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="تجربه خود از طعم، تازگی و بسته‌بندی این محصول را بنویسید..."
                  className="w-full p-3 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm text-[#514B40] focus:outline-none focus:border-[#58745F]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer disabled:opacity-60"
              >
                {!user
                  ? 'ورود با حساب گوگل و ثبت نظر'
                  : reviewSubmitting
                  ? 'در حال ارسال...'
                  : 'ارسال دیدگاه'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#514B40]">محصولات مشابه</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
