import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Instagram,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { db } from '../firebase';
import { FAQ_ITEMS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const ContactAndFaqPage: React.FC<{ initialTab?: 'contact' | 'faq' }> = ({
  initialTab = 'contact',
}) => {
  const { storeSettings, showToast } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (fullName.trim().length < 2 || phone.trim().length < 7 || message.trim().length < 5) {
      showToast('لطفاً نام، شماره تماس و متن پیام را کامل وارد کنید.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contactMessages'), {
        fullName: fullName.trim().slice(0, 120),
        phone: phone.trim().slice(0, 30),
        email: email.trim().slice(0, 160),
        subject: (subject.trim() || 'پیام مشتری').slice(0, 160),
        message: message.trim().slice(0, 1500),
        isRead: false,
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('پیام شما با موفقیت ارسال شد.', 'success');
    } catch {
      showToast('ارسال پیام با خطا مواجه شد. لطفاً دوباره تلاش کنید.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-7 sm:p-10 space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#514B40]">
          {initialTab === 'faq' ? 'پرسش‌های متداول و راهنمای خرید' : 'تماس با شیرین‌سرای مطهره'}
        </h1>
        <p className="text-sm text-[#514B40]/80">
          پاسخگویی به پرسش‌ها، هماهنگی سفارش‌های ویژه و دریافت پیشنهادهای ارزشمند شما
        </p>
      </div>

      {/* Contact Form & Store Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#514B40]">ارسال پیام مستقیم به فروشگاه</h2>
          {sent ? (
            <div className="bg-[#C8DEC9]/45 rounded-2xl p-6 flex items-start gap-3 text-sm text-[#514B40]">
              <CheckCircle2 className="w-6 h-6 text-[#58745F] shrink-0" />
              <div className="space-y-2">
                <p className="font-bold">پیام شما با موفقیت ثبت شد</p>
                <p className="text-xs text-[#514B40]/80">
                  پیام شما در پنل مدیریت ذخیره شد و همکاران ما در ساعات پاسخگویی با شما تماس می‌گیرند.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-semibold text-[#58745F] underline cursor-pointer"
                >
                  ارسال پیام جدید
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#514B40] mb-1.5">نام و نام خانوادگی *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#514B40] mb-1.5">ایمیل (اختیاری)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#514B40] mb-1.5">موضوع پیام *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="سؤال درباره سفارش، همکاری، پیشنهاد..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#514B40] mb-1.5">متن پیام *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'در حال ارسال...' : 'ارسال پیام'}
              </button>
            </form>
          )}
        </div>

        {/* Store Info & Map Notice */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#C8DEC9]/40 rounded-3xl border border-[#58745F]/20 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#514B40]">راه‌های ارتباطی فروشگاه</h2>
            <div className="space-y-3 text-sm text-[#514B40]">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#58745F] font-semibold">شماره تماس (قابل ویرایش در پنل مدیر):</p>
                  <p className="mt-0.5">{storeSettings.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#58745F] font-semibold">آدرس فروشگاه (قابل ویرایش در پنل مدیر):</p>
                  <p className="mt-0.5">{storeSettings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#58745F] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#58745F] font-semibold">ساعت پاسخگویی:</p>
                  <p className="mt-0.5">{storeSettings.workingHours}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {storeSettings.instagramHandle && (
                <a
                  href={`https://instagram.com/${storeSettings.instagramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-xs font-medium text-[#514B40] border border-[#514B40]/10"
                >
                  <Instagram className="w-4 h-4 text-[#58745F]" />
                  <span>{storeSettings.instagramHandle}</span>
                </a>
              )}
              {storeSettings.telegramHandle && (
                <a
                  href={`https://t.me/${storeSettings.telegramHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-xs font-medium text-[#514B40] border border-[#514B40]/10"
                >
                  <Send className="w-4 h-4 text-[#58745F]" />
                  <span>{storeSettings.telegramHandle}</span>
                </a>
              )}
            </div>
          </div>

          <div className="bg-[#C9DFF0]/45 rounded-3xl border border-[#514B40]/10 p-6 space-y-2">
            <h3 className="text-sm font-bold text-[#514B40]">نقشه موقعیت فروشگاه</h3>
            <p className="text-xs text-[#514B40]/80 leading-relaxed">{storeSettings.mapNote}</p>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="space-y-6" id="faq">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#514B40]">پرسش‌های متداول</h2>
          <p className="text-sm text-[#514B40]/75 mt-1">پاسخ به رایج‌ترین سؤالات درباره ثبت سفارش، ارسال و نگهداری</p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#514B40]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-right text-sm sm:text-base font-bold text-[#514B40] hover:bg-[#F5EBDD]/40 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#58745F] transition-transform shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm text-[#514B40]/85 leading-relaxed border-t border-[#514B40]/5">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
