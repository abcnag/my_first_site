import React, { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Cake, CheckCircle2, Info, Lock, Upload } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/catalog';
import { formatToman, generateCode, toPersianDigits } from '../utils/format';

const COLOR_OPTIONS = [
  { label: 'کرم روشن و طلایی', swatch: '#F5EBDD' },
  { label: 'سبز پاستیلی و سفید', swatch: '#C8DEC9' },
  { label: 'آبی پاستیلی و نقره‌ای', swatch: '#C9DFF0' },
  { label: 'ترکیب کرم، سبز و آبی پاستیلی', swatch: '#D7E5DC' },
  { label: 'شکلاتی و فندقی کلاسیک', swatch: '#514B40' },
  { label: 'صورتی ملایم و رزگلد', swatch: '#F2D7DC' },
];

export const CustomCakePage: React.FC = () => {
  const { user, userProfile, signInWithGoogle, navigate, showToast } = useStore();

  const [cakeType, setCakeType] = useState('کیک تولد خامه‌ای');
  const [cakeFlavor, setCakeFlavor] = useState('وانیل و هل و گلاب');
  const [creamFlavor, setCreamFlavor] = useState('خامه وانیلی و فیلینگ موز و گردو');
  const [weightKg, setWeightKg] = useState<number>(2);
  const [tiers, setTiers] = useState<number>(1);
  const [colorPalette, setColorPalette] = useState(COLOR_OPTIONS[3].label);
  const [designStyle, setDesignStyle] = useState('مینیمال پاستیلی با گل خشک');
  const [inscription, setInscription] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('۱۴:۰۰ تا ۱۸:۰۰');
  const [notes, setNotes] = useState('');
  const [referenceImageName, setReferenceImageName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [customerName, setCustomerName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');

  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  const estimatedPrice = useMemo(() => {
    const basePerKg =
      cakeType.includes('فوندانت') || cakeType.includes('عروسی') ? 680000 : 540000;
    const tierExtra = tiers > 1 ? (tiers - 1) * 180000 : 0;
    return Math.round(weightKg * basePerKg + tierExtra);
  }, [cakeType, weightKg, tiers]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReferenceImageName(file.name.slice(0, 180));
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2 || cleanPhone.length < 7 || !deliveryDate) {
      showToast('لطفاً نام، شماره تماس و تاریخ تحویل را وارد کنید.', 'error');
      return;
    }

    setSubmitting(true);
    const requestCode = generateCode('CAKE');
    try {
      await addDoc(collection(db, 'customCakes'), {
        requestCode,
        userId: user.uid,
        customerName: cleanName.slice(0, 120),
        phone: cleanPhone.slice(0, 30),
        cakeType,
        cakeFlavor,
        creamFlavor,
        weightKg,
        tiers,
        colorPalette,
        designStyle,
        inscription: inscription.trim().slice(0, 160),
        deliveryDate,
        deliveryTime,
        notes: notes.trim().slice(0, 1000),
        referenceImageName,
        estimatedPrice,
        quotedPrice: 0,
        status: 'ثبت درخواست',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedCode(requestCode);
      showToast('درخواست کیک اختصاصی شما با موفقیت ثبت شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'customCakes');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-[#C9DFF0]/65 via-[#F5EBDD] to-[#C8DEC9]/65 rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#58745F]">
            <Cake className="w-4 h-4" />
            <span>طراحی اختصاصی شیرین‌سرای مطهره</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#514B40]">
            سفارش کیک اختصاصی
          </h1>
          <p className="text-sm sm:text-base text-[#514B40]/85 leading-relaxed max-w-2xl">
            برای تولد، نامزدی، عروسی یا مهمانی‌های ویژه خود کیک رؤیایی‌تان را با جزئیات کامل طراحی کنید. برآورد اولیه به‌صورت خودکار نمایش داده می‌شود و قیمت نهایی پس از بررسی طرح توسط خانم مطهره سادات نقوی اعلام خواهد شد.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src={IMAGES.cakes}
            alt="نمونه کیک اختصاصی شیرین‌سرای مطهره"
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/3] object-cover rounded-2xl border border-[#514B40]/10"
          />
        </div>
      </div>

      {submittedCode ? (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#58745F]/30 p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C8DEC9] flex items-center justify-center text-[#58745F]">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-display text-3xl font-bold text-[#514B40]">درخواست کیک اختصاصی ثبت شد</h2>
          <p className="text-sm text-[#514B40]/80 leading-relaxed">
            کد پیگیری درخواست شما:{' '}
            <strong className="text-[#58745F] tabular-nums">{submittedCode}</strong>
            <br />
            پس از بررسی جزئیات و تصویر نمونه، قیمت نهایی در حساب کاربری شما ثبت و جهت هماهنگی با شما تماس گرفته می‌شود.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold cursor-pointer"
            >
              مشاهده در حساب کاربری
            </button>
            <button
              type="button"
              onClick={() => setSubmittedCode('')}
              className="px-6 py-3 rounded-xl bg-[#C9DFF0] text-[#514B40] text-sm font-semibold cursor-pointer"
            >
              ثبت سفارش اختصاصی دیگر
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 space-y-6"
          >
            {!user && (
              <div className="bg-[#C9DFF0]/50 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#514B40]">
                  <Lock className="w-4 h-4 text-[#58745F]" />
                  <span>برای ثبت و پیگیری قیمت‌گذاری کیک اختصاصی، ابتدا وارد حساب کاربری شوید.</span>
                </div>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-4 py-2 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  ورود با گوگل
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">نوع کیک</label>
                <select
                  value={cakeType}
                  onChange={(e) => setCakeType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                >
                  <option value="کیک تولد خامه‌ای">کیک تولد خامه‌ای</option>
                  <option value="کیک فوندانت دکوراتیو">کیک فوندانت دکوراتیو</option>
                  <option value="کیک نامزدی و عقد">کیک نامزدی و عقد</option>
                  <option value="کیک عروسی چندطبقه">کیک عروسی چندطبقه</option>
                  <option value="چیزکیک یا کیک موس اختصاصی">چیزکیک یا کیک موس اختصاصی</option>
                  <option value="کیک رژیمی / بدون قند سفارشی">کیک رژیمی / بدون قند سفارشی</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">طعم کیک (اسفنج)</label>
                <select
                  value={cakeFlavor}
                  onChange={(e) => setCakeFlavor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                >
                  <option value="وانیل و هل و گلاب">وانیل و هل و گلاب</option>
                  <option value="شکلاتی غلیظ">شکلاتی غلیظ</option>
                  <option value="ردولوت مخملی">ردولوت مخملی</option>
                  <option value="پسته و زعفران">پسته و زعفران</option>
                  <option value="هویج و دارچین و گردو">هویج و دارچین و گردو</option>
                  <option value="نسکافه و قهوه">نسکافه و قهوه</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">طعم خامه و فیلینگ</label>
                <select
                  value={creamFlavor}
                  onChange={(e) => setCreamFlavor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                >
                  <option value="خامه وانیلی و فیلینگ موز و گردو">خامه وانیلی و فیلینگ موز و گردو</option>
                  <option value="خامه شکلاتی و گاناش فندق">خامه شکلاتی و گاناش فندق</option>
                  <option value="کرم پنیری ماسکارپونه و توت‌فرنگی">کرم پنیری ماسکارپونه و توت‌فرنگی</option>
                  <option value="خامه زعفرانی و پسته">خامه زعفرانی و پسته</option>
                  <option value="کرم کارامل و بادام پرک">کرم کارامل و بادام پرک</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#514B40] mb-1.5">وزن کیک (کیلوگرم)</label>
                  <select
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  >
                    {[1, 1.5, 2, 2.5, 3, 4, 5, 7, 10].map((w) => (
                      <option key={w} value={w}>
                        {toPersianDigits(w)} کیلوگرم
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#514B40] mb-1.5">تعداد طبقات</label>
                  <select
                    value={tiers}
                    onChange={(e) => setTiers(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  >
                    {[1, 2, 3, 4].map((t) => (
                      <option key={t} value={t}>
                        {toPersianDigits(t)} طبقه
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#514B40] mb-2">رنگ‌بندی کیک</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setColorPalette(c.label)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-right text-xs font-medium cursor-pointer transition-colors ${
                        colorPalette === c.label
                          ? 'bg-[#C8DEC9]/45 border-[#58745F] text-[#514B40] font-bold'
                          : 'bg-[#F5EBDD]/40 border-[#514B40]/15 text-[#514B40]/85'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-[#514B40]/20 shrink-0"
                        style={{ backgroundColor: c.swatch }}
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">طرح و مدل</label>
                <input
                  type="text"
                  required
                  value={designStyle}
                  onChange={(e) => setDesignStyle(e.target.value)}
                  placeholder="مثلاً مینیمال، گل طبیعی، کلاسیک..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">متن روی کیک</label>
                <input
                  type="text"
                  value={inscription}
                  onChange={(e) => setInscription(e.target.value)}
                  placeholder="مثلاً تولدت مبارک یا نام عزیز شما"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">تاریخ تحویل *</label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">ساعت تحویل</label>
                <select
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                >
                  <option value="۱۰:۰۰ تا ۱۴:۰۰">۱۰:۰۰ تا ۱۴:۰۰</option>
                  <option value="۱۴:۰۰ تا ۱۸:۰۰">۱۴:۰۰ تا ۱۸:۰۰</option>
                  <option value="۱۸:۰۰ تا ۲۱:۰۰">۱۸:۰۰ تا ۲۱:۰۰</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="نام مشتری"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">شماره تماس *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09120000000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">
                  آپلود تصویر نمونه دلخواه (اختیاری)
                </label>
                <label className="flex items-center justify-center gap-2.5 p-4 rounded-2xl border-2 border-dashed border-[#58745F]/35 bg-[#F5EBDD]/40 hover:bg-[#C8DEC9]/25 cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-[#58745F]" />
                  <span className="text-xs font-medium text-[#514B40]">
                    {referenceImageName ? `فایل انتخاب‌شده: ${referenceImageName}` : 'انتخاب تصویر مدل کیک از دستگاه شما'}
                  </span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="پیش‌نمایش تصویر نمونه کیک"
                    className="mt-3 w-40 h-32 object-cover rounded-xl border border-[#514B40]/15"
                  />
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">توضیحات اختصاصی</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="جزئیات بیشتر درباره تزئین، میزان شیرینی، یا حساسیت غذایی..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'در حال ثبت درخواست...' : 'ثبت درخواست کیک اختصاصی'}
            </button>
          </form>

          {/* Live Estimation Card */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-5 sticky top-24">
            <h2 className="text-lg font-bold text-[#514B40]">خلاصه طراحی و برآورد اولیه</h2>
            <div className="space-y-2.5 text-xs text-[#514B40]/85 bg-[#F5EBDD]/60 rounded-2xl p-4">
              <div className="flex justify-between">
                <span>نوع کیک:</span>
                <strong className="text-[#514B40]">{cakeType}</strong>
              </div>
              <div className="flex justify-between">
                <span>طعم اسفنج:</span>
                <strong className="text-[#514B40]">{cakeFlavor}</strong>
              </div>
              <div className="flex justify-between">
                <span>وزن و طبقات:</span>
                <strong className="text-[#514B40] tabular-nums">
                  {toPersianDigits(weightKg)} کیلوگرم · {toPersianDigits(tiers)} طبقه
                </strong>
              </div>
              <div className="flex justify-between">
                <span>رنگ‌بندی:</span>
                <strong className="text-[#514B40]">{colorPalette}</strong>
              </div>
            </div>

            <div className="bg-[#C8DEC9]/45 rounded-2xl p-4 space-y-1">
              <span className="text-xs text-[#58745F] font-semibold">برآورد تقریبی هزینه پایه:</span>
              <p className="text-2xl font-bold text-[#514B40] tabular-nums">{formatToman(estimatedPrice)}</p>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#514B40]/80 leading-relaxed bg-[#C9DFF0]/40 rounded-xl p-3.5">
              <Info className="w-4 h-4 text-[#58745F] shrink-0 mt-0.5" />
              <span>
                قیمت دقیق بر اساس جزئیات طرح و مواد اولیه انتخابی شما پس از بررسی توسط مدیر فروشگاه اعلام و در پنل کاربری نمایش داده می‌شود.
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
