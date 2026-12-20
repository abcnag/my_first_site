import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatToman, sanitizeImageUrl, toPersianDigits } from '../utils/format';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    subtotal,
    discountAmount,
    shippingCost,
    totalAmount,
    storeSettings,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, storeSettings.freeShippingThreshold - (subtotal - discountAmount));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#514B40]/40 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside
        className="relative w-full max-w-md bg-[#F5EBDD] h-full shadow-2xl flex flex-col border-r border-[#514B40]/10"
        aria-label="سبد خرید"
      >
        <div className="px-6 py-4 bg-white border-b border-[#514B40]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#58745F]" />
            <h2 className="text-lg font-bold text-[#514B40]">سبد خرید شما</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 rounded-lg text-[#514B40] hover:bg-[#C8DEC9]/40 cursor-pointer"
            aria-label="بستن سبد خرید"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-[#514B40]/10 space-y-4 mt-8">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#C8DEC9]/50 flex items-center justify-center text-[#58745F]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-[#514B40]">سبد خرید شما خالی است</p>
              <p className="text-sm text-[#514B40]/75 leading-relaxed">
                از میان کیک‌ها، دسرها و شیرینی‌های تازه شیرین‌سرای مطهره انتخاب کنید و لحظه‌های خود را شیرین‌تر بسازید.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-medium hover:bg-[#496350] transition-colors cursor-pointer"
              >
                مشاهده فروشگاه
              </button>
            </div>
          ) : (
            <>
              <div className="bg-[#C9DFF0]/55 rounded-xl px-4 py-3 text-xs text-[#514B40] border border-[#514B40]/10">
                {remainingForFreeShipping === 0
                  ? 'تبریک! ارسال سفارش شما به‌صورت رایگان انجام می‌شود.'
                  : `با افزودن ${formatToman(remainingForFreeShipping)} دیگر، ارسال سفارش شما رایگان می‌شود.`}
              </div>

              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="bg-white rounded-2xl p-3.5 border border-[#514B40]/10 flex gap-3.5 items-center"
                >
                  <img
                    src={sanitizeImageUrl(item.imageUrl, '/src/assets/images/category_cakes_collection_1797598837774.jpg')}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F5EBDD]"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h3 className="text-sm font-bold text-[#514B40] truncate">{item.name}</h3>
                    <p className="text-xs text-[#514B40]/70 tabular-nums">
                      {formatToman(item.unitPrice)} · {item.unitLabel}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 bg-[#F5EBDD] rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-[#514B40] hover:bg-[#C8DEC9] cursor-pointer"
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold tabular-nums">
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                          className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-[#514B40] hover:bg-[#C8DEC9] cursor-pointer"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1.5 text-red-700/75 hover:text-red-800 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="حذف محصول"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#514B40]/10 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#514B40]/80">
                <span>جمع کل محصولات:</span>
                <span className="tabular-nums font-medium">{formatToman(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#58745F]">
                  <span>تخفیف اعمال‌شده:</span>
                  <span className="tabular-nums font-medium">- {formatToman(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#514B40]/80">
                <span>هزینه ارسال:</span>
                <span className="tabular-nums font-medium">
                  {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#514B40] pt-2 border-t border-[#514B40]/10">
                <span>مبلغ نهایی:</span>
                <span className="tabular-nums">{formatToman(totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-3 px-4 rounded-xl bg-[#C9DFF0] text-[#514B40] text-sm font-semibold hover:bg-[#b5d2ea] transition-colors cursor-pointer"
              >
                سبد خرید
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 px-4 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
              >
                ثبت سفارش
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
