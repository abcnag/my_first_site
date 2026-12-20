import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, CheckCircle2, Info, Lock, PackageCheck } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import { formatToman, generateCode, toPersianDigits } from '../utils/format';

const ORDER_STEPS = [
  'ثبت سفارش',
  'تأیید سفارش',
  'در حال آماده‌سازی',
  'آماده تحویل',
  'ارسال شده',
  'تحویل داده شده',
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingCost,
    totalAmount,
    appliedCoupon,
    clearCart,
    user,
    userProfile,
    signInWithGoogle,
    navigate,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('۱۰:۰۰ تا ۱۴:۰۰');
  const [deliveryMethod, setDeliveryMethod] = useState<'ارسال با پیک ویژه' | 'تحویل حضوری'>('ارسال با پیک ویژه');
  const [paymentMethod, setPaymentMethod] = useState<'پرداخت آزمایشی (دمو)' | 'پرداخت در محل (پس از تأیید)'>(
    'پرداخت در محل (پس از تأیید)',
  );
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.fullName) setCustomerName(userProfile.fullName);
      if (!phone && userProfile.phone) setPhone(userProfile.phone);
      if (!province && userProfile.province) setProvince(userProfile.province);
      if (!city && userProfile.city) setCity(userProfile.city);
      if (!address && userProfile.address) setAddress(userProfile.address);
      if (!postalCode && userProfile.postalCode) setPostalCode(userProfile.postalCode);
    }
  }, [userProfile]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return; // Prevent accidental double submissions
    setFormError('');

    if (!user || !user.emailVerified) {
      setFormError('برای ثبت امن سفارش و امکان پیگیری بعدی، ابتدا با حساب کاربری گوگل وارد شوید.');
      return;
    }

    if (cart.length === 0) {
      setFormError('سبد خرید شما خالی است.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanProvince = province.trim();
    const cleanCity = city.trim();
    const cleanAddress = address.trim();
    const cleanPostal = postalCode.trim();

    if (cleanName.length < 2) {
      setFormError('لطفاً نام و نام خانوادگی را کامل وارد کنید.');
      return;
    }
    if (!/^[0-9+\-\s]{7,20}$/.test(cleanPhone)) {
      setFormError('لطفاً شماره تلفن همراه معتبر وارد کنید.');
      return;
    }
    if (cleanProvince.length < 2 || cleanCity.length < 2 || cleanAddress.length < 5) {
      setFormError('لطفاً استان، شهر و نشانی دقیق تحویل را وارد کنید.');
      return;
    }
    if (!deliveryDate) {
      setFormError('لطفاً تاریخ تحویل را انتخاب کنید.');
      return;
    }

    setSubmitting(true);
    const orderCode = generateCode('MSM');
    const finalShipping = deliveryMethod === 'تحویل حضوری' ? 0 : shippingCost;
    const finalTotal = Math.max(0, subtotal - discountAmount + finalShipping);

    const payload: Order = {
      orderCode,
      userId: user.uid,
      customerName: cleanName.slice(0, 120),
      phone: cleanPhone.slice(0, 30),
      province: cleanProvince.slice(0, 80),
      city: cleanCity.slice(0, 80),
      address: cleanAddress.slice(0, 500),
      postalCode: cleanPostal.slice(0, 20),
      deliveryDate: deliveryDate.slice(0, 40),
      deliveryTime: deliveryTime.slice(0, 40),
      deliveryMethod,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'پرداخت آزمایشی (دمو)'
          ? 'حالت آزمایشی (بدون تراکنش بانکی واقعی)'
          : 'در انتظار پرداخت هنگام تحویل / تأیید',
      notes: notes.trim().slice(0, 800),
      items: cart.slice(0, 30).map((item) => ({
        productId: item.productId,
        name: item.name,
        unitPrice: item.unitPrice,
        unitLabel: item.unitLabel,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
      subtotal,
      discountCode: appliedCoupon ? appliedCoupon.code : '',
      discountAmount,
      shippingCost: finalShipping,
      totalAmount: finalTotal,
      status: 'ثبت سفارش',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'orders'), payload);
      setConfirmedOrder({ ...payload, id: ref.id });
      clearCart();
      showToast(`سفارش شما با کد ${orderCode} ثبت شد.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'orders');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-[#58745F]/25 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#514B40]/10 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#C8DEC9] flex items-center justify-center text-[#58745F]">
                <PackageCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#514B40]">
                  سفارش شما با موفقیت ثبت شد
                </h1>
                <p className="text-sm text-[#514B40]/75 mt-0.5">
                  سفارش در پایگاه داده ذخیره گردید و آماده بررسی و تأیید توسط فروشگاه است.
                </p>
              </div>
            </div>

            <div className="bg-[#C9DFF0]/60 px-5 py-3 rounded-2xl text-center">
              <p className="text-xs text-[#514B40]/75">کد پیگیری سفارش</p>
              <p className="text-lg font-bold text-[#514B40] tabular-nums tracking-wide">
                {confirmedOrder.orderCode}
              </p>
            </div>
          </div>

          {/* Payment Transparency Notice */}
          <div className="bg-[#F5EBDD] rounded-2xl p-4 flex items-start gap-2.5 text-xs text-[#514B40] border border-[#514B40]/10">
            <Info className="w-4 h-4 text-[#58745F] shrink-0 mt-0.5" />
            <span>
              وضعیت پرداخت: <strong>{confirmedOrder.paymentStatus}</strong>. پرداخت آنلاین شاپرکی پس از اتصال درگاه بانکی فعال خواهد شد.
            </span>
          </div>

          {/* Order Status Timeline */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#514B40]">وضعیت فعلی سفارش: {confirmedOrder.status}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {ORDER_STEPS.map((step, i) => (
                <div
                  key={step}
                  className={`p-2.5 rounded-xl text-center text-xs font-medium border ${
                    i === 0
                      ? 'bg-[#C8DEC9] border-[#58745F]/40 text-[#514B40] font-bold'
                      : 'bg-[#F5EBDD]/50 border-[#514B40]/10 text-[#514B40]/60'
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Receipt Summary */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-[#514B40]">اقلام سفارش</h3>
            <div className="divide-y divide-[#514B40]/10 border border-[#514B40]/10 rounded-2xl overflow-hidden">
              {confirmedOrder.items.map((item) => (
                <div key={item.productId} className="px-4 py-3 flex items-center justify-between text-sm bg-white">
                  <span>
                    {item.name} × {toPersianDigits(item.quantity)}
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatToman(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#F5EBDD]/60 rounded-2xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>جمع کل محصولات:</span>
                <span className="tabular-nums">{formatToman(confirmedOrder.subtotal)}</span>
              </div>
              {confirmedOrder.discountAmount ? (
                <div className="flex justify-between text-[#58745F]">
                  <span>تخفیف:</span>
                  <span className="tabular-nums">- {formatToman(confirmedOrder.discountAmount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span>هزینه ارسال:</span>
                <span className="tabular-nums">
                  {confirmedOrder.shippingCost === 0 ? 'رایگان' : formatToman(confirmedOrder.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-[#514B40]/10">
                <span>مبلغ نهایی سفارش:</span>
                <span className="tabular-nums">{formatToman(confirmedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/order-tracking')}
              className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] cursor-pointer"
            >
              پیگیری وضعیت سفارش
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-xl bg-[#C9DFF0] text-[#514B40] text-sm font-semibold hover:bg-[#b5d2ea] cursor-pointer"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">ثبت سفارش و مشخصات تحویل</h1>
        <p className="text-sm text-[#514B40]/75 mt-1">
          لطفاً مشخصات گیرنده، زمان تحویل و روش پرداخت را با دقت تکمیل فرمایید.
        </p>
      </div>

      {!user && (
        <div className="bg-[#C9DFF0]/60 rounded-2xl border border-[#514B40]/15 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#58745F] shrink-0 mt-0.5" />
            <div className="text-sm text-[#514B40]">
              <p className="font-bold">ورود امن مشتری برای ثبت و پیگیری سفارش</p>
              <p className="text-xs text-[#514B40]/80 mt-0.5">
                برای محافظت از اطلاعات تماس و نشانی شما و نمایش سابقه سفارش‌ها، ابتدا با حساب گوگل وارد شوید.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold hover:bg-[#496350] whitespace-nowrap cursor-pointer"
          >
            ورود سریع با گوگل
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmitOrder}
          className="lg:col-span-8 bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 space-y-6"
        >
          {formError && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center gap-2.5 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">نام و نام خانوادگی *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">شماره تلفن همراه *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09120000000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">استان *</label>
              <input
                type="text"
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="مثلاً تهران"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">شهر *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="مثلاً تهران"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">آدرس کامل پستی *</label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="خیابان، کوچه، پلاک، واحد"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">کد پستی</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="۱۰ رقم بدون خط تیره"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">روش تحویل *</label>
              <select
                value={deliveryMethod}
                onChange={(e) =>
                  setDeliveryMethod(e.target.value as 'ارسال با پیک ویژه' | 'تحویل حضوری')
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              >
                <option value="ارسال با پیک ویژه">ارسال با پیک ویژه به نشانی</option>
                <option value="تحویل حضوری">تحویل حضوری با هماهنگی</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">تاریخ تحویل *</label>
              <input
                type="date"
                required
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">بازه ساعت تحویل *</label>
              <select
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              >
                <option value="۱۰:۰۰ تا ۱۴:۰۰">۱۰:۰۰ تا ۱۴:۰۰</option>
                <option value="۱۴:۰۰ تا ۱۸:۰۰">۱۴:۰۰ تا ۱۸:۰۰</option>
                <option value="۱۸:۰۰ تا ۲۱:۰۰">۱۸:۰۰ تا ۲۱:۰۰</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#514B40] mb-2">روش پرداخت *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      value: 'پرداخت در محل (پس از تأیید)',
                      desc: 'تسویه هنگام تحویل سفارش یا پس از هماهنگی مدیر',
                    },
                    {
                      value: 'پرداخت آزمایشی (دمو)',
                      desc: 'شبیه‌سازی آزمایشی بدون اتصال واقعی به درگاه بانکی',
                    },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      paymentMethod === opt.value
                        ? 'bg-[#C8DEC9]/45 border-[#58745F]'
                        : 'bg-[#F5EBDD]/40 border-[#514B40]/15'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#514B40]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.value}
                        onChange={() => setPaymentMethod(opt.value)}
                        className="accent-[#58745F]"
                      />
                      <span>{opt.value}</span>
                    </div>
                    <p className="text-xs text-[#514B40]/75 mt-1 pr-5">{opt.desc}</p>
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-[#514B40]/70 mt-2">
                توجه: پرداخت آنلاین بانکی تنها پس از اتصال به درگاه پرداخت معتبر شاپرکی فعال می‌شود و در نسخه نمایشی پرداخت ساختگی به‌عنوان پرداخت واقعی اعلام نمی‌شود.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#514B40] mb-1.5">توضیحات تکمیلی</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="متن کارت هدیه، حساسیت غذایی یا هماهنگی ارسال..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm focus:outline-none focus:border-[#58745F]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full py-3.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'در حال ثبت نهایی سفارش...' : 'ثبت نهایی سفارش'}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#514B40]">مرور اقلام سفارش</h2>
          {cart.length === 0 ? (
            <p className="text-sm text-[#514B40]/70">سبد خرید خالی است.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.productId} className="flex justify-between text-xs text-[#514B40]">
                  <span>
                    {item.name} × {toPersianDigits(item.quantity)}
                  </span>
                  <span className="tabular-nums font-semibold">
                    {formatToman(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="border-t border-[#514B40]/10 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span>جمع کل:</span>
                  <span className="tabular-nums">{formatToman(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#58745F]">
                    <span>تخفیف:</span>
                    <span className="tabular-nums">- {formatToman(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>هزینه ارسال:</span>
                  <span className="tabular-nums">
                    {deliveryMethod === 'تحویل حضوری' || shippingCost === 0
                      ? 'رایگان'
                      : formatToman(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-[#514B40]/10">
                  <span>مبلغ نهایی:</span>
                  <span className="tabular-nums">
                    {formatToman(
                      deliveryMethod === 'تحویل حضوری'
                        ? Math.max(0, subtotal - discountAmount)
                        : totalAmount,
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
