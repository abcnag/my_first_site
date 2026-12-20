import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatToman, sanitizeImageUrl, toPersianDigits } from '../utils/format';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    subtotal,
    discountAmount,
    shippingCost,
    totalAmount,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    storeSettings,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#C8DEC9]/55 flex items-center justify-center text-[#58745F]">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#514B40]">سبد خرید شما خالی است</h1>
          <p className="text-sm text-[#514B40]/75 max-w-md mx-auto leading-relaxed">
            هنوز محصولی به سبد خرید اضافه نکرده‌اید. می‌توانید از بین کیک‌ها، دسرها، شیرینی‌های تازه و باکس‌های هدیه انتخاب کنید.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
            >
              مشاهده فروشگاه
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
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">سبد خرید</h1>
          <p className="text-sm text-[#514B40]/75 mt-1">
            بررسی اقلام انتخابی، اعمال کد تخفیف و محاسبه هزینه ارسال
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
        >
          خالی کردن سبد خرید
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items Table / Cards */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.productId}
              className="bg-white rounded-2xl border border-[#514B40]/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <img
                src={sanitizeImageUrl(item.imageUrl, '/src/assets/images/category_cakes_collection_1797598837774.jpg')}
                alt={item.name}
                referrerPolicy="no-referrer"
                onClick={() => navigate(`/product/${item.slug}`)}
                className="w-24 h-20 rounded-xl object-cover shrink-0 bg-[#F5EBDD] cursor-pointer"
              />

              <div className="flex-1 min-w-0 space-y-1">
                <h2
                  onClick={() => navigate(`/product/${item.slug}`)}
                  className="text-base font-bold text-[#514B40] hover:text-[#58745F] cursor-pointer"
                >
                  {item.name}
                </h2>
                <p className="text-xs text-[#514B40]/70 tabular-nums">
                  قیمت واحد: {formatToman(item.unitPrice)} ({item.unitLabel})
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1.5 bg-[#F5EBDD] rounded-xl p-1 border border-[#514B40]/10">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-[#C8DEC9] cursor-pointer"
                    aria-label="کاهش تعداد"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2.5 text-sm font-bold tabular-nums">
                    {toPersianDigits(item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-[#C8DEC9] cursor-pointer"
                    aria-label="افزایش تعداد"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-left min-w-[110px]">
                  <p className="text-sm font-bold text-[#514B40] tabular-nums">
                    {formatToman(item.unitPrice * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  className="p-2 rounded-lg text-red-700/80 hover:bg-red-50 cursor-pointer"
                  aria-label="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Coupon Box */}
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#514B40]">خلاصه سفارش</h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="block text-xs font-medium text-[#514B40]">کد تخفیف دارید؟</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-[#58745F] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="مثلاً MOTAHARE10"
                  className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-xs text-[#514B40] focus:outline-none focus:border-[#58745F]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#C9DFF0] text-[#514B40] text-xs font-semibold hover:bg-[#b5d2ea] transition-colors cursor-pointer"
              >
                اعمال کد
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs ${couponMsg.ok ? 'text-[#58745F]' : 'text-red-700'}`}>
                {couponMsg.text}
              </p>
            )}
            {appliedCoupon && (
              <div className="flex items-center justify-between bg-[#C8DEC9]/45 px-3 py-2 rounded-xl text-xs text-[#514B40]">
                <span>
                  کد فعال: <strong>{appliedCoupon.code}</strong> ({toPersianDigits(appliedCoupon.discountPercent)}٪)
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="p-1 hover:text-red-700 cursor-pointer"
                  aria-label="حذف کد تخفیف"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>

          <div className="space-y-2.5 pt-3 border-t border-[#514B40]/10 text-sm">
            <div className="flex justify-between text-[#514B40]/80">
              <span>جمع کل محصولات:</span>
              <span className="tabular-nums font-medium">{formatToman(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#58745F]">
                <span>تخفیف:</span>
                <span className="tabular-nums font-medium">- {formatToman(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#514B40]/80">
              <span>هزینه ارسال:</span>
              <span className="tabular-nums font-medium">
                {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
              </span>
            </div>
            <p className="text-[11px] text-[#514B40]/65">
              ارسال رایگان برای سفارش‌های بالای {formatToman(storeSettings.freeShippingThreshold)}
            </p>
            <div className="flex justify-between text-base font-bold text-[#514B40] pt-3 border-t border-[#514B40]/10">
              <span>مبلغ قابل پرداخت:</span>
              <span className="tabular-nums">{formatToman(totalAmount)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
          >
            ادامه و ثبت نهایی سفارش
          </button>
        </aside>
      </div>
    </div>
  );
};
