import React from 'react';
import { useStore } from '../context/StoreContext';

export const LegalPage: React.FC<{ mode: 'terms' | 'privacy' }> = ({ mode }) => {
  const { navigate } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 space-y-6">
        <h1 className="font-display text-3xl font-bold text-[#514B40]">
          {mode === 'terms' ? 'قوانین و مقررات خرید از شیرین‌سرای مطهره' : 'سیاست حفظ حریم خصوصی مشتریان'}
        </h1>

        {mode === 'terms' ? (
          <div className="space-y-4 text-sm text-[#514B40]/85 leading-loose">
            <p>
              ۱. تمامی محصولات شیرین‌سرای مطهره به‌صورت تازه و بر اساس سفارش مشتری آماده می‌شوند؛ بنابراین لطفاً در ثبت تاریخ، ساعت تحویل و نوع محصول دقت فرمایید.
            </p>
            <p>
              ۲. لغو سفارش از طریق حساب کاربری تا پیش از ورود سفارش به مرحله «تأیید سفارش» و «در حال آماده‌سازی» امکان‌پذیر است.
            </p>
            <p>
              ۳. برای سفارش‌های کیک اختصاصی، برآورد اولیه تقریبی است و قیمت نهایی پس از بررسی طرح و جزئیات توسط مدیر مجموعه اعلام می‌گردد.
            </p>
            <p>
              ۴. پرداخت آنلاین بانکی تنها پس از اتصال رسمی به درگاه بانکی معتبر فعال خواهد شد و پیش از آن روش‌های پرداخت در محل یا پرداخت آزمایشی دمو در دسترس است.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-[#514B40]/85 leading-loose">
            <p>
              ۱. اطلاعات شخصی مشتریان شامل نام، شماره تلفن، نشانی و کد پستی صرفاً برای پردازش سفارش‌ها، ارسال مرسولات و هماهنگی تحویل استفاده می‌شود.
            </p>
            <p>
              ۲. دسترسی به اطلاعات سفارش‌ها و پروفایل مشتری تنها برای خود کاربر احراز هویت‌شده و مدیر رسمی فروشگاه محفوظ است و در اختیار هیچ شخص ثالثی قرار نمی‌گیرد.
            </p>
            <p>
              ۳. سبد خرید به‌صورت محلی در مرورگر شما (LocalStorage) نگهداری می‌شود و سفارش‌های نهایی در پایگاه داده امن ثبت می‌شوند.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold cursor-pointer"
        >
          بازگشت به صفحه اصلی
        </button>
      </div>
    </div>
  );
};
