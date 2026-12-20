import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  Cake,
  Check,
  Edit3,
  FolderKanban,
  Mail,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from '../firebase';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/catalog';
import {
  Category,
  ContactMessage,
  CustomCakeRequest,
  CustomCakeStatus,
  Offer,
  Order,
  OrderStatus,
  Product,
  Review,
  StoreSettings,
  UserProfile,
} from '../types';
import { formatTimestamp, formatToman, toPersianDigits } from '../utils/format';

type AdminTab =
  | 'analytics'
  | 'products'
  | 'categories'
  | 'orders'
  | 'custom-cakes'
  | 'offers'
  | 'reviews'
  | 'messages-settings';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'ثبت سفارش',
  'تأیید سفارش',
  'در حال آماده‌سازی',
  'آماده تحویل',
  'ارسال شده',
  'تحویل داده شده',
  'لغو شده',
];

const ALL_CUSTOM_CAKE_STATUSES: CustomCakeStatus[] = [
  'ثبت درخواست',
  'در حال بررسی قیمت',
  'قیمت‌گذاری شده',
  'تأیید و در حال آماده‌سازی',
  'آماده تحویل',
  'تحویل داده شده',
  'لغو شده',
];

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    products,
    categories,
    offers,
    storeSettings,
    refreshPublicCatalog,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allCustomCakes, setAllCustomCakes] = useState<CustomCakeRequest[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allMessages, setAllMessages] = useState<ContactMessage[]>([]);
  const [subscribersCount, setSubscribersCount] = useState<number>(0);

  // Product Editor state
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Category Editor state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Offer Form state
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferCode, setNewOfferCode] = useState('');
  const [newOfferPercent, setNewOfferPercent] = useState(10);
  const [newOfferMin, setNewOfferMin] = useState(300000);
  const [newOfferValid, setNewOfferValid] = useState('تا پایان ماه جاری');

  // Store Settings Form
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [ordSnap, cakeSnap, revSnap, usrSnap, msgSnap, subSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(100))),
        getDocs(query(collection(db, 'customCakes'), limit(100))),
        getDocs(query(collection(db, 'reviews'), limit(100))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'contactMessages'), limit(100))),
        getDocs(query(collection(db, 'newsletterSubscribers'), limit(200))),
      ]);

      const oList: Order[] = [];
      ordSnap.forEach((d) => oList.push({ ...(d.data() as Order), id: d.id }));
      setAllOrders(oList);

      const cList: CustomCakeRequest[] = [];
      cakeSnap.forEach((d) => cList.push({ ...(d.data() as CustomCakeRequest), id: d.id }));
      setAllCustomCakes(cList);

      const rList: Review[] = [];
      revSnap.forEach((d) => rList.push({ ...(d.data() as Review), id: d.id }));
      setAllReviews(rList);

      const uList: UserProfile[] = [];
      usrSnap.forEach((d) => uList.push(d.data() as UserProfile));
      setAllUsers(uList);

      const mList: ContactMessage[] = [];
      msgSnap.forEach((d) => mList.push({ ...(d.data() as ContactMessage), id: d.id }));
      setAllMessages(mList);

      setSubscribersCount(subSnap.size);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin-dashboard');
    } finally {
      setLoadingAdmin(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin]);

  // Analytics Calculations
  const salesStats = useMemo(() => {
    const validOrders = allOrders.filter((o) => o.status !== 'لغو شده');
    const totalRevenue = validOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

    const now = new Date();
    const todayOrders = validOrders.filter((o) => {
      try {
        const dt =
          o.createdAt && typeof o.createdAt === 'object' && 'toDate' in o.createdAt
            ? (o.createdAt as { toDate: () => Date }).toDate()
            : null;
        if (!dt) return false;
        return (
          dt.getFullYear() === now.getFullYear() &&
          dt.getMonth() === now.getMonth() &&
          dt.getDate() === now.getDate()
        );
      } catch {
        return false;
      }
    });

    const monthOrders = validOrders.filter((o) => {
      try {
        const dt =
          o.createdAt && typeof o.createdAt === 'object' && 'toDate' in o.createdAt
            ? (o.createdAt as { toDate: () => Date }).toDate()
            : null;
        if (!dt) return false;
        return dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth();
      } catch {
        return false;
      }
    });

    return {
      totalOrders: allOrders.length,
      validOrdersCount: validOrders.length,
      totalRevenue,
      dailyRevenue: todayOrders.reduce((s, o) => s + (o.totalAmount || 0), 0),
      dailyCount: todayOrders.length,
      monthlyRevenue: monthOrders.reduce((s, o) => s + (o.totalAmount || 0), 0),
      monthlyCount: monthOrders.length,
      pendingCustomCakes: allCustomCakes.filter((c) => c.status === 'ثبت درخواست').length,
      pendingReviews: allReviews.filter((r) => !r.isApproved).length,
    };
  }, [allOrders, allCustomCakes, allReviews]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q),
    );
  }, [products, productSearch]);

  // Handlers
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanId = editingProduct.id.replace(/[^a-zA-Z0-9_-]/g, '-') || `prod-${Date.now()}`;
    const cat = categories.find((c) => c.slug === editingProduct.categorySlug) || categories[0];

    const docPayload = {
      id: cleanId,
      name: editingProduct.name.trim().slice(0, 160),
      slug: cleanId.slice(0, 160),
      categorySlug: cat.slug,
      categoryName: cat.name,
      subcategory: (editingProduct.subcategory || editingProduct.name).slice(0, 120),
      shortDescription: editingProduct.shortDescription.trim().slice(0, 300),
      description: editingProduct.description.trim().slice(0, 2000),
      price: Math.max(0, Number(editingProduct.price) || 0),
      discountPrice: Math.max(0, Number(editingProduct.discountPrice) || 0),
      unitType: editingProduct.unitType,
      unitLabel: editingProduct.unitLabel.trim().slice(0, 60) || 'هر عدد',
      weightOrCount: (editingProduct.weightOrCount || '۱ واحد').slice(0, 80),
      stock: Math.max(0, Number(editingProduct.stock) || 0),
      inStock: Boolean(editingProduct.inStock && Number(editingProduct.stock) > 0),
      isBestSeller: Boolean(editingProduct.isBestSeller),
      isNew: Boolean(editingProduct.isNew),
      isFeatured: Boolean(editingProduct.isFeatured),
      isDeleted: false,
      rating: editingProduct.rating || 5,
      reviewCount: editingProduct.reviewCount || 0,
      ingredients: editingProduct.ingredients.slice(0, 600),
      storageConditions: editingProduct.storageConditions.slice(0, 400),
      allergens: editingProduct.allergens.slice(0, 10),
      imageUrl: (editingProduct.imageUrl || IMAGES.cakes).slice(0, 500),
      galleryImages: (editingProduct.galleryImages.length ? editingProduct.galleryImages : [IMAGES.cakes]).slice(0, 5),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'products', cleanId), docPayload);
      await refreshPublicCatalog();
      setEditingProduct(null);
      setIsNewProduct(false);
      showToast('محصول با موفقیت در پایگاه داده ذخیره شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${cleanId}`);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    try {
      await setDoc(doc(db, 'products', prod.id), {
        ...prod,
        isDeleted: true,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      showToast(`محصول «${prod.name}» حذف شد.`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${prod.id}`);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    try {
      await setDoc(doc(db, 'categories', editingCategory.id), {
        id: editingCategory.id,
        slug: editingCategory.slug,
        name: editingCategory.name.slice(0, 120),
        description: editingCategory.description.slice(0, 500),
        imageUrl: editingCategory.imageUrl.slice(0, 500),
        subcategories: editingCategory.subcategories.slice(0, 30),
        sortOrder: editingCategory.sortOrder,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      setEditingCategory(null);
      showToast('دسته‌بندی با موفقیت به‌روزرسانی شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${editingCategory.id}`);
    }
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    if (!order.id) return;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setAllOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
      showToast(`وضعیت سفارش ${order.orderCode} به «${nextStatus}» تغییر یافت.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleUpdateCustomCake = async (
    req: CustomCakeRequest,
    quotedPrice: number,
    status: CustomCakeStatus,
    adminNote: string,
  ) => {
    if (!req.id) return;
    try {
      await updateDoc(doc(db, 'customCakes', req.id), {
        quotedPrice: Math.max(0, quotedPrice),
        status,
        adminNote: adminNote.slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      setAllCustomCakes((prev) =>
        prev.map((c) => (c.id === req.id ? { ...c, quotedPrice, status, adminNote } : c)),
      );
      showToast(`درخواست ${req.requestCode} به‌روزرسانی شد.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `customCakes/${req.id}`);
    }
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `offer-${Date.now()}`;
    const code = newOfferCode.trim().toUpperCase();
    if (!newOfferTitle.trim() || code.length < 2) {
      showToast('عنوان و کد تخفیف را وارد کنید.', 'error');
      return;
    }
    try {
      await setDoc(doc(db, 'offers', id), {
        id,
        title: newOfferTitle.trim().slice(0, 160),
        description: `کد تخفیف ${newOfferPercent} درصدی ویژه مشتریان شیرین‌سرای مطهره`,
        code: code.slice(0, 40),
        discountPercent: Math.min(90, Math.max(1, Number(newOfferPercent))),
        minOrderAmount: Math.max(0, Number(newOfferMin)),
        validUntil: newOfferValid.slice(0, 60),
        conditions: `قابل اعمال روی سبدهای بالای ${formatToman(newOfferMin)}`,
        isActive: true,
        badgeText: 'پیشنهاد مدیر',
        updatedAt: serverTimestamp(),
      });
      setNewOfferTitle('');
      setNewOfferCode('');
      await refreshPublicCatalog();
      showToast('تخفیف جدید با موفقیت ایجاد شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `offers/${id}`);
    }
  };

  const handleToggleOffer = async (offer: Offer) => {
    try {
      await setDoc(doc(db, 'offers', offer.id), {
        ...offer,
        isActive: !offer.isActive,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      showToast('وضعیت کد تخفیف تغییر کرد.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `offers/${offer.id}`);
    }
  };

  const handleDeleteOffer = async (offerId: string) => {
    try {
      await deleteDoc(doc(db, 'offers', offerId));
      await refreshPublicCatalog();
      showToast('کد تخفیف حذف شد.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `offers/${offerId}`);
    }
  };

  const handleReviewAction = async (rev: Review, approve: boolean) => {
    if (!rev.id) return;
    try {
      await updateDoc(doc(db, 'reviews', rev.id), { isApproved: approve });
      setAllReviews((prev) => prev.map((r) => (r.id === rev.id ? { ...r, isApproved: approve } : r)));
      await refreshPublicCatalog();
      showToast(approve ? 'نظر تأیید و منتشر شد.' : 'انتشار نظر متوقف شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
    }
  };

  const handleDeleteReview = async (revId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', revId));
      setAllReviews((prev) => prev.filter((r) => r.id !== revId));
      await refreshPublicCatalog();
      showToast('نظر حذف شد.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${revId}`);
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'storeSettings', 'main'), {
        ...settingsDraft,
        shippingFee: Math.max(0, Number(settingsDraft.shippingFee) || 0),
        freeShippingThreshold: Math.max(0, Number(settingsDraft.freeShippingThreshold) || 0),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      showToast('تنظیمات فروشگاه و اطلاعات تماس ذخیره شد.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeSettings/main');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#514B40]/75">
        در حال بررسی دسترسی مدیریت...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#514B40]/10 p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#C9DFF0]/60 flex items-center justify-center text-[#58745F]">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#514B40]">پنل مدیریت شیرین‌سرای مطهره</h1>
          <p className="text-sm text-[#514B40]/80 leading-relaxed">
            {user
              ? `حساب فعلی شما (${user.email}) مجوز مدیریت ندارد. برای ورود به پنل مدیریت، با حساب ایمیل مدیر رسمی فروشگاه (${PRIMARY_ADMIN_EMAIL}) وارد شوید.`
              : 'این بخش مخصوص صاحب فروشگاه و مدیر مجموعه است. لطفاً با حساب گوگل مدیر وارد شوید.'}
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 rounded-xl bg-[#58745F] text-white text-sm font-semibold hover:bg-[#496350] cursor-pointer"
          >
            ورود مدیر با حساب گوگل
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Admin Header */}
      <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#C8DEC9] flex items-center justify-center text-[#58745F]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#514B40]">
              پنل مدیریت اختصاصی شیرین‌سرای مطهره
            </h1>
            <p className="text-xs text-[#58745F]">مدیر فعال: {user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadAdminData()}
          className="px-4 py-2.5 rounded-xl bg-[#C9DFF0] text-[#514B40] text-xs font-semibold hover:bg-[#b5d2ea] cursor-pointer"
        >
          {loadingAdmin ? 'در حال بارگذاری...' : 'به‌روزرسانی داده‌ها'}
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'analytics', label: 'آمار و گزارش فروش', icon: BarChart3 },
          { id: 'products', label: 'محصولات و قیمت‌ها', icon: Package },
          { id: 'categories', label: 'دسته‌بندی‌ها', icon: FolderKanban },
          { id: 'orders', label: 'مدیریت سفارش‌ها', icon: ShieldCheck },
          { id: 'custom-cakes', label: 'کیک‌های اختصاصی', icon: Cake },
          { id: 'offers', label: 'مدیریت تخفیف‌ها', icon: Tag },
          { id: 'reviews', label: 'مدیریت نظرات', icon: MessageSquare },
          { id: 'messages-settings', label: 'مشتریان، پیام‌ها و تنظیمات', icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as AdminTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#58745F] text-white'
                  : 'bg-white text-[#514B40] border border-[#514B40]/10 hover:bg-[#C8DEC9]/35'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'فروش کل تاییدشده', value: formatToman(salesStats.totalRevenue), sub: `${toPersianDigits(salesStats.validOrdersCount)} سفارش فعال` },
              { label: 'فروش امروز', value: formatToman(salesStats.dailyRevenue), sub: `${toPersianDigits(salesStats.dailyCount)} سفارش امروز` },
              { label: 'فروش این ماه', value: formatToman(salesStats.monthlyRevenue), sub: `${toPersianDigits(salesStats.monthlyCount)} سفارش ماه جاری` },
              { label: 'سفارش کیک اختصاصی جدید', value: `${toPersianDigits(salesStats.pendingCustomCakes)} درخواست`, sub: `${toPersianDigits(salesStats.pendingReviews)} نظر در انتظار تأیید` },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white rounded-2xl border border-[#514B40]/10 p-5 space-y-1.5">
                <p className="text-xs font-semibold text-[#58745F]">{kpi.label}</p>
                <p className="text-2xl font-bold text-[#514B40] tabular-nums">{kpi.value}</p>
                <p className="text-xs text-[#514B40]/65 tabular-nums">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#514B40]">وضعیت کلی سفارش‌های فروشگاه</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {ALL_ORDER_STATUSES.map((st) => {
                const count = allOrders.filter((o) => o.status === st).length;
                return (
                  <div key={st} className="bg-[#F5EBDD]/70 rounded-xl p-3.5 text-center space-y-1">
                    <p className="text-xs text-[#514B40]/75">{st}</p>
                    <p className="text-xl font-bold text-[#514B40] tabular-nums">{toPersianDigits(count)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. Products Management Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#514B40]/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="جست‌وجوی نام محصول یا دسته‌بندی..."
              className="flex-1 max-w-md px-4 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                setIsNewProduct(true);
                setEditingProduct({
                  id: `custom-prod-${Date.now()}`,
                  name: '',
                  slug: '',
                  categorySlug: categories[0].slug,
                  categoryName: categories[0].name,
                  subcategory: '',
                  shortDescription: '',
                  description: '',
                  price: 350000,
                  discountPrice: 0,
                  unitType: 'kg',
                  unitLabel: 'هر کیلوگرم',
                  weightOrCount: '۱ کیلوگرم',
                  stock: 10,
                  inStock: true,
                  rating: 5,
                  reviewCount: 0,
                  ingredients: 'مواد اولیه تازه کارگاهی',
                  storageConditions: 'در جای خنک و خشک یا یخچال نگهداری شود.',
                  allergens: ['گلوتن', 'لبنیات'],
                  imageUrl: IMAGES.cakes,
                  galleryImages: [IMAGES.cakes],
                });
              }}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold hover:bg-[#496350] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن محصول جدید</span>
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white rounded-3xl border border-[#58745F]/35 p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-[#514B40]">
                {isNewProduct ? 'افزودن محصول جدید' : `ویرایش محصول: ${editingProduct.name}`}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">نام محصول *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">دسته‌بندی *</label>
                  <select
                    value={editingProduct.categorySlug}
                    onChange={(e) => setEditingProduct({ ...editingProduct, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">قیمت اصلی (تومان) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">قیمت با تخفیف (۰ = بدون تخفیف)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.discountPrice || 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, discountPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">موجودی عددی</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.stock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(e.target.value),
                        inStock: Number(e.target.value) > 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">واحد فروش (مثلاً هر کیلوگرم / بسته)</label>
                  <input
                    type="text"
                    value={editingProduct.unitLabel}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unitLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold mb-1">آدرس تصویر محصول</label>
                  <select
                    value={editingProduct.imageUrl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        imageUrl: e.target.value,
                        galleryImages: [e.target.value],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  >
                    <option value={IMAGES.cakes}>تصویر استودیویی کیک پسته و گل محمدی</option>
                    <option value={IMAGES.desserts}>تصویر استودیویی دسرهای لیوانی</option>
                    <option value={IMAGES.pastries}>تصویر استودیویی شیرینی تر و خشک ایرانی</option>
                    <option value={IMAGES.cookies}>تصویر استودیویی کوکی، کروسان و ترافل</option>
                    <option value={IMAGES.giftBoxes}>تصویر استودیویی باکس هدیه پاستیلی</option>
                    <option value={IMAGES.hero}>تصویر ویترین کامل قنادی</option>
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold mb-1">توضیح کوتاه</label>
                  <input
                    type="text"
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer"
                >
                  ذخیره تغییرات
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#F5EBDD] text-[#514B40] text-xs font-semibold cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-3xl border border-[#514B40]/10 overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead className="bg-[#C8DEC9]/35 text-[#514B40]">
                <tr>
                  <th className="p-3.5">نام محصول</th>
                  <th className="p-3.5">دسته‌بندی</th>
                  <th className="p-3.5">قیمت (تومان)</th>
                  <th className="p-3.5">تخفیف</th>
                  <th className="p-3.5">موجودی</th>
                  <th className="p-3.5">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#514B40]/10">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F5EBDD]/30">
                    <td className="p-3.5 font-semibold text-[#514B40]">{p.name}</td>
                    <td className="p-3.5 text-[#58745F]">{p.categoryName}</td>
                    <td className="p-3.5 tabular-nums">{formatToman(p.price)}</td>
                    <td className="p-3.5 tabular-nums">
                      {p.discountPrice && p.discountPrice < p.price ? formatToman(p.discountPrice) : '—'}
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {p.inStock && p.stock > 0 ? `${toPersianDigits(p.stock)} عدد` : 'ناموجود'}
                    </td>
                    <td className="p-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewProduct(false);
                          setEditingProduct(p);
                        }}
                        className="p-1.5 rounded-lg bg-[#C9DFF0]/70 text-[#514B40] hover:bg-[#C9DFF0] cursor-pointer"
                        title="ویرایش"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(p)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Categories Management Tab */}
      {activeTab === 'categories' && (
        <div className="space-y-5">
          {editingCategory && (
            <form
              onSubmit={handleSaveCategory}
              className="bg-white rounded-3xl border border-[#58745F]/35 p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-[#514B40]">ویرایش دسته‌بندی: {editingCategory.name}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">عنوان دسته‌بندی</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">توضیحات</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.description}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer">
                  ذخیره
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-5 py-2 rounded-xl bg-[#F5EBDD] text-[#514B40] text-xs font-semibold cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-[#514B40]/10 p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-[#514B40]">{cat.name}</h3>
                  <p className="text-xs text-[#514B40]/75">{cat.description}</p>
                  <p className="text-xs text-[#58745F] tabular-nums">
                    {toPersianDigits(cat.subcategories.length)} زیرمجموعه
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCategory(cat)}
                  className="p-2 rounded-xl bg-[#C9DFF0]/70 text-[#514B40] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Orders Management Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {allOrders.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#514B40]/75">
              هنوز سفارشی ثبت نشده است.
            </div>
          ) : (
            allOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#514B40]/10 pb-3">
                  <div>
                    <p className="font-bold text-sm text-[#514B40] tabular-nums">
                      {order.orderCode} — {order.customerName} ({order.phone})
                    </p>
                    <p className="text-xs text-[#514B40]/70 mt-0.5">
                      {order.province}، {order.city}، {order.address} | تحویل: {order.deliveryDate} ({order.deliveryTime})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[#58745F] tabular-nums">
                      {formatToman(order.totalAmount)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => void handleUpdateOrderStatus(order, e.target.value as OrderStatus)}
                      className="px-3 py-2 rounded-xl bg-[#C9DFF0]/60 border border-[#514B40]/15 text-xs font-semibold text-[#514B40]"
                    >
                      {ALL_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {order.items.map((item, idx) => (
                    <span key={idx} className="bg-[#F5EBDD]/70 px-3 py-1 rounded-lg">
                      {item.name} × {toPersianDigits(item.quantity)}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. Custom Cakes Management Tab */}
      {activeTab === 'custom-cakes' && (
        <div className="space-y-4">
          {allCustomCakes.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#514B40]/75">
              درخواست کیک اختصاصی ثبت نشده است.
            </div>
          ) : (
            allCustomCakes.map((req) => (
              <CustomCakeAdminRow key={req.id} req={req} onSave={handleUpdateCustomCake} />
            ))
          )}
        </div>
      )}

      {/* 6. Offers Management Tab */}
      {activeTab === 'offers' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateOffer} className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#514B40]">افزودن کد تخفیف یا جشنواره جدید</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={newOfferTitle}
                onChange={(e) => setNewOfferTitle(e.target.value)}
                placeholder="عنوان تخفیف"
                className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
              <input
                type="text"
                required
                value={newOfferCode}
                onChange={(e) => setNewOfferCode(e.target.value)}
                placeholder="کد (مثلاً EID15)"
                className="px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
              <input
                type="number"
                min="1"
                max="90"
                value={newOfferPercent}
                onChange={(e) => setNewOfferPercent(Number(e.target.value))}
                placeholder="درصد تخفیف"
                className="px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
              />
              <input
                type="number"
                min="0"
                value={newOfferMin}
                onChange={(e) => setNewOfferMin(Number(e.target.value))}
                placeholder="حداقل خرید (تومان)"
                className="px-3 py-2.5 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={newOfferValid}
                onChange={(e) => setNewOfferValid(e.target.value)}
                placeholder="مدت اعتبار"
                className="px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer"
              >
                ثبت کد تخفیف
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((off) => (
              <div key={off.id} className="bg-white rounded-2xl border border-[#514B40]/10 p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-sm text-[#514B40]">
                    {off.title} ({off.code} — {toPersianDigits(off.discountPercent)}٪)
                  </p>
                  <p className="text-xs text-[#514B40]/70">
                    حداقل خرید: {formatToman(off.minOrderAmount)} · {off.validUntil}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleOffer(off)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      off.isActive ? 'bg-[#C8DEC9] text-[#514B40]' : 'bg-[#F5EBDD] text-[#514B40]/60'
                    }`}
                  >
                    {off.isActive ? 'فعال' : 'غیرفعال'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteOffer(off.id)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Reviews Management Tab */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {allReviews.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#514B40]/75">
              هنوز نظری توسط کاربران ثبت نشده است.
            </div>
          ) : (
            allReviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl border border-[#514B40]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#514B40]">
                    {rev.authorName} · محصول: {rev.productName} ({toPersianDigits(rev.rating)} ستاره)
                  </p>
                  <p className="text-xs sm:text-sm text-[#514B40]/85">{rev.comment}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleReviewAction(rev, !rev.isApproved)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      rev.isApproved ? 'bg-[#C8DEC9] text-[#514B40]' : 'bg-[#58745F] text-white'
                    }`}
                  >
                    {rev.isApproved ? 'تأییدشده (مخفی کن)' : 'تأیید و انتشار'}
                  </button>
                  {rev.id && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteReview(rev.id!)}
                      className="p-2 rounded-xl bg-red-50 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 8. Customers, Messages & Store Settings */}
      {activeTab === 'messages-settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Editable Store Settings */}
          <form
            onSubmit={handleSaveStoreSettings}
            className="lg:col-span-6 bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#514B40]">تنظیمات تماس، ارسال و شبکه‌های اجتماعی</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">شماره تماس فروشگاه</label>
                <input
                  type="text"
                  value={settingsDraft.phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">آدرس فروشگاه / کارگاه</label>
                <input
                  type="text"
                  value={settingsDraft.address}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ساعات پاسخگویی</label>
                <input
                  type="text"
                  value={settingsDraft.workingHours}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, workingHours: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">هزینه ارسال پایه (تومان)</label>
                  <input
                    type="number"
                    min="0"
                    value={settingsDraft.shippingFee}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, shippingFee: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">حداقل خرید ارسال رایگان</label>
                  <input
                    type="number"
                    min="0"
                    value={settingsDraft.freeShippingThreshold}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">آیدی اینستاگرام</label>
                  <input
                    type="text"
                    value={settingsDraft.instagramHandle || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">آیدی تلگرام</label>
                  <input
                    type="text"
                    value={settingsDraft.telegramHandle || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, telegramHandle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-sm"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#58745F] text-white text-xs font-semibold cursor-pointer"
            >
              ذخیره تنظیمات فروشگاه
            </button>
          </form>

          {/* Messages & Customers Summary */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#514B40] flex items-center gap-2">
                  <Mail className="w-5 h-5 text-[#58745F]" />
                  <span>پیام‌های مشتریان ({toPersianDigits(allMessages.length)})</span>
                </h2>
                <span className="text-xs text-[#58745F] tabular-nums">
                  مشترکین خبرنامه: {toPersianDigits(subscribersCount)}
                </span>
              </div>
              {allMessages.length === 0 ? (
                <p className="text-xs text-[#514B40]/70">پیامی دریافت نشده است.</p>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {allMessages.map((msg) => (
                    <div key={msg.id} className="bg-[#F5EBDD]/60 rounded-xl p-3.5 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-[#514B40]">
                        <span>
                          {msg.fullName} — {msg.phone}
                        </span>
                        <span>{formatTimestamp(msg.createdAt)}</span>
                      </div>
                      <p className="font-semibold text-[#58745F]">{msg.subject}</p>
                      <p className="text-[#514B40]/85">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#514B40] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#58745F]" />
                <span>مشتریان ثبت‌نام‌شده ({toPersianDigits(allUsers.length)})</span>
              </h2>
              <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                {allUsers.map((u) => (
                  <div key={u.uid} className="flex justify-between bg-[#F5EBDD]/50 rounded-xl p-3">
                    <span className="font-semibold">{u.fullName}</span>
                    <span className="text-[#514B40]/75">{u.email}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CustomCakeAdminRow: React.FC<{
  req: CustomCakeRequest;
  onSave: (
    req: CustomCakeRequest,
    quotedPrice: number,
    status: CustomCakeStatus,
    adminNote: string,
  ) => Promise<void>;
}> = ({ req, onSave }) => {
  const [price, setPrice] = useState<number>(req.quotedPrice || req.estimatedPrice);
  const [status, setStatus] = useState<CustomCakeStatus>(req.status);
  const [note, setNote] = useState<string>(req.adminNote || '');

  return (
    <div className="bg-white rounded-3xl border border-[#514B40]/10 p-6 space-y-4">
      <div className="flex flex-wrap justify-between gap-2 border-b border-[#514B40]/10 pb-3">
        <div>
          <p className="font-bold text-sm text-[#514B40]">
            {req.requestCode} — {req.customerName} ({req.phone})
          </p>
          <p className="text-xs text-[#514B40]/75 mt-0.5">
            {req.cakeType} | {req.cakeFlavor} | {req.creamFlavor} | {toPersianDigits(req.weightKg)} کیلوگرم ({toPersianDigits(req.tiers)} طبقه)
          </p>
          <p className="text-xs text-[#58745F] mt-0.5">
            رنگ: {req.colorPalette} | طرح: {req.designStyle} | متن روی کیک: {req.inscription || 'ندارد'}
          </p>
        </div>
        <div className="text-xs text-[#514B40]/75">
          تحویل: {req.deliveryDate} ({req.deliveryTime})
          <br />
          برآورد اولیه: <strong className="tabular-nums">{formatToman(req.estimatedPrice)}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold mb-1">قیمت نهایی (تومان)</label>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-xs tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">وضعیت درخواست</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as CustomCakeStatus)}
            className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-xs"
          >
            {ALL_CUSTOM_CAKE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">یادداشت مدیر</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="توضیح قیمت یا زمان آماده‌سازی"
            className="w-full px-3 py-2 rounded-xl bg-[#F5EBDD]/50 border border-[#514B40]/15 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => void onSave(req, price, status, note)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#58745F] text-white text-xs font-semibold hover:bg-[#496350] cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>ثبت قیمت و وضعیت</span>
        </button>
      </div>
    </div>
  );
};
