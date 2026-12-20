import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Cake,
  Heart,
  LogOut,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../context/StoreContext';
import { CustomCakeRequest, Order } from '../types';
import { ProductCard } from '../components/ProductCard';
import { formatTimestamp, formatToman, toPersianDigits } from '../utils/format';

const ORDER_STAGES = [
  'ثبت سفارش',
  'تأیید سفارش',
  'در حال آماده‌سازی',
  'آماده تحویل',
  'ارسال شده',
  'تحویل داده شده',
];

export const AccountPage: React.FC<{ initialTab?: 'profile' | 'orders' | 'custom' | 'wishlist' }> = ({
  initialTab = 'orders',
}) => {
  const {
    user,
    authReady,
    isAdmin,
    userProfile,
    signInWithGoogle,
    signOutUser,
    updateUserProfile,
    products,
    wishlistIds,
    navigate,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<'profile' | 'orders' | 'custom' | 'wishlist'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customCakes, setCustomCakes] = useState<CustomCakeRequest[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName || '');
      setPhone(userProfile.phone || '');
      setProvince(userProfile.province || '');
      setCity(userProfile.city || '');
      setAddress(userProfile.address || '');
      setPostalCode(userProfile.postalCode || '');
    }
  }, [userProfile]);

  const loadMyRecords = async () => {
    if (!authReady || !user) return;
    setLoadingData(true);
    try {
      const [ordSnap, cakeSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'customCakes'), where('userId', '==', user.uid), limit(50))),
      ]);
      const ordList: Order[] = [];
      ordSnap.forEach((d) => ordList.push({ ...(d.data() as Order), id: d.id }));
      setOrders(ordList);

      const cakeList: CustomCakeRequest[] = [];
      cakeSnap.forEach((d) => cakeList.push({ ...(d.data() as CustomCakeRequest), id: d.id }));
      setCustomCakes(cakeList);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authReady && user) {
      void loadMyRecords();
    }
  }, [authReady, user?.uid]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const savedAddresses =
        province && city && address
          ? [{ label: 'نشانی پیش‌فرض', province, city, address, postalCode }]
          : userProfile?.savedAddresses || [];
      await updateUserProfile({
        fullName,
        phone,
        province,
        city,
        address,
        postalCode,
        savedAddresses,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    if (!order.id || order.status !== 'ثبت سفارش') return;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'لغو شده',
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: 'لغو شده' } : o)),
      );
      showToast(`سفارش ${order.orderCode} لغو شد.`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const filteredOrders = orderSearch.trim()
    ? orders.filter((o) => o.orderCode.toLowerCase().includes(orderSearch.trim().toLowerCase()))
    : orders;

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#514B40]/75">
        در حال بررسی وضعیت حساب کاربری...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#C8DEC9]/60 flex items-center justify-center text-[#58745F]">
            <UserIcon className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#514B40]">حساب کاربری و پیگیری سفارش</h1>
          <p className="text-sm text-[#514B40]/80 leading-relaxed">
            برای مشاهده سفارش‌های قبلی، پیگیری وضعیت لحظه‌ای، ذخیره نشانی تحویل و مدیریت درخواست‌های کیک اختصاصی با حساب گوگل وارد شوید.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer"
          >
            ورود امن با حساب گوگل
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-[#514B40]">
            سلام، {userProfile?.fullName || user.displayName || 'مشتری عزیز'}
          </h1>
          <p className="text-xs sm:text-sm text-[#514B40]/75">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C8DEC9] text-[#514B40] text-xs font-bold cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#58745F]" />
              <span>ورود به پنل مدیریت</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5EBDD] text-[#514B40] text-xs font-semibold hover:bg-red-50 hover:text-red-800 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders', label: 'سفارش‌ها و پیگیری', icon: Package },
          { id: 'custom', label: 'کیک‌های اختصاصی من', icon: Cake },
          { id: 'profile', label: 'مشخصات و آدرس‌ها', icon: MapPin },
          { id: 'wishlist', label: 'علاقه‌مندی‌ها', icon: Heart },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#58745F] text-white'
                  : 'bg-white text-[#514B40] border border-[#514B40]/10 hover:bg-[#C8DEC9]/35'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Orders & Tracking Tab */}
      {tab === 'orders' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#514B40]/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#58745F] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="جست‌وجوی کد سفارش (مثلاً MSM-123456)..."
                className="w-full pr-10 pl-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadMyRecords()}
              className="px-4 py-2 rounded-xl bg-[#C9DFF0] text-[#514B40] text-xs font-semibold cursor-pointer"
            >
              به‌روزرسانی وضعیت سفارش‌ها
            </button>
          </div>

          {loadingData ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#514B40]/75">
              در حال دریافت سفارش‌ها...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#514B40]/10 p-10 text-center space-y-3">
              <p className="text-base font-bold text-[#514B40]">هنوز سفارشی ثبت نشده است</p>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer"
              >
                شروع خرید از فروشگاه
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const currentIdx = ORDER_STAGES.indexOf(order.status);
                const isCancelled = order.status === 'لغو شده';

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#514B40]/10 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-bold text-[#514B40] tabular-nums">
                            کد سفارش: {order.orderCode}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg ${
                              isCancelled
                                ? 'bg-red-50 text-red-700'
                                : 'bg-[#C8DEC9]/60 text-[#514B40]'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#514B40]/65">
                          ثبت‌شده در: {formatTimestamp(order.createdAt)} · تحویل: {order.deliveryDate} ({order.deliveryTime})
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-[#58745F] tabular-nums">
                          {formatToman(order.totalAmount)}
                        </span>
                        {order.status === 'ثبت سفارش' && (
                          <button
                            type="button"
                            onClick={() => void handleCancelOrder(order)}
                            className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                          >
                            لغو سفارش
                          </button>
                        )}
                      </div>
                    </div>

                    {!isCancelled && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        {ORDER_STAGES.map((stage, idx) => (
                          <div
                            key={stage}
                            className={`px-2.5 py-2 rounded-xl text-center text-xs font-medium border ${
                              idx <= currentIdx
                                ? 'bg-[#C8DEC9] border-[#58745F]/30 text-[#514B40] font-bold'
                                : 'bg-[#F5EBDD]/40 border-[#514B40]/10 text-[#514B40]/55'
                            }`}
                          >
                            {stage}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 text-xs text-[#514B40]/85">
                      {order.items.map((item, i) => (
                        <span key={i} className="bg-[#F5EBDD]/70 px-3 py-1.5 rounded-lg">
                          {item.name} × {toPersianDigits(item.quantity)}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Custom Cakes Tab */}
      {tab === 'custom' && (
        <div className="space-y-4">
          {customCakes.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#514B40]/10 p-10 text-center space-y-3">
              <p className="text-base font-bold text-[#514B40]">درخواست کیک اختصاصی ثبت نشده است</p>
              <button
                type="button"
                onClick={() => navigate('/custom-cake')}
                className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer"
              >
                ثبت سفارش کیک اختصاصی
              </button>
            </div>
          ) : (
            customCakes.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-sm text-[#514B40] tabular-nums">
                      {req.requestCode}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#C9DFF0]/70 text-xs font-semibold text-[#514B40]">
                      {req.status}
                    </span>
                  </div>
                  <span className="text-xs text-[#514B40]/70">
                    تحویل: {req.deliveryDate} ({req.deliveryTime})
                  </span>
                </div>

                <p className="text-sm text-[#514B40]">
                  {req.cakeType} · طعم {req.cakeFlavor} · {toPersianDigits(req.weightKg)} کیلوگرم ({toPersianDigits(req.tiers)} طبقه) · رنگ: {req.colorPalette}
                </p>

                <div className="flex flex-wrap gap-4 text-xs bg-[#F5EBDD]/60 rounded-xl p-3.5">
                  <span>
                    برآورد اولیه: <strong className="tabular-nums">{formatToman(req.estimatedPrice)}</strong>
                  </span>
                  <span>
                    قیمت نهایی اعلام‌شده توسط مدیر:{' '}
                    <strong className="text-[#58745F] tabular-nums">
                      {req.quotedPrice > 0 ? formatToman(req.quotedPrice) : 'در انتظار بررسی و قیمت‌گذاری'}
                    </strong>
                  </span>
                </div>
                {req.adminNote && (
                  <p className="text-xs text-[#58745F] bg-[#C8DEC9]/35 rounded-xl p-3">
                    یادداشت مدیر: {req.adminNote}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Profile & Addresses Tab */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 max-w-3xl space-y-5"
        >
          <h2 className="text-xl font-bold text-[#514B40]">ویرایش مشخصات و نشانی تحویل</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">نام و نام خانوادگی</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">شماره تلفن همراه</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">استان</label>
              <input
                type="text"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">شهر</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">آدرس کامل</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">کد پستی</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] cursor-pointer disabled:opacity-60"
          >
            {savingProfile ? 'در حال ذخیره...' : 'ذخیره تغییرات پروفایل'}
          </button>
        </form>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div>
          {wishlistedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#514B40]/10 p-10 text-center text-sm text-[#514B40]/75">
              محصولی در لیست علاقه‌مندی‌ها وجود ندارد.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
