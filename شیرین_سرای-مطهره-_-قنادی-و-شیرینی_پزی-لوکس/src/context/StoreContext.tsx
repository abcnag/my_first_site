import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import {
  CATEGORIES,
  DEFAULT_STORE_SETTINGS,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  SAMPLE_REVIEWS,
} from '../data/catalog';
import {
  CartItem,
  Category,
  Offer,
  Product,
  Review,
  StoreSettings,
  UserProfile,
} from '../types';

const CART_STORAGE_KEY = 'motahareh_bakery_cart_v1';
const WISHLIST_STORAGE_KEY = 'motahareh_bakery_wishlist_v1';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  products: Product[];
  categories: Category[];
  offers: Offer[];
  reviews: Review[];
  storeSettings: StoreSettings;
  refreshPublicCatalog: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedOption?: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  appliedCoupon: Offer | null;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  totalCartCount: number;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [firestoreProducts, setFirestoreProducts] = useState<Record<string, Product>>({});
  const [firestoreCategories, setFirestoreCategories] = useState<Record<string, Category>>({});
  const [firestoreOffers, setFirestoreOffers] = useState<Offer[] | null>(null);
  const [firestoreReviews, setFirestoreReviews] = useState<Review[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [localWishlist, setLocalWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Offer | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized !== window.location.pathname) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(localWishlist));
    } catch {
      // Ignore storage quota issues
    }
  }, [localWishlist]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === PRIMARY_ADMIN_EMAIL || isAdminDoc;
  }, [user, isAdminDoc]);

  const refreshPublicCatalog = useCallback(async () => {
    try {
      const [prodSnap, catSnap, offerSnap, settingsSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(150))),
        getDocs(query(collection(db, 'categories'), limit(30))),
        getDocs(query(collection(db, 'offers'), limit(30))),
        getDoc(doc(db, 'storeSettings', 'main')),
        getDocs(query(collection(db, 'reviews'), where('isApproved', '==', true), limit(50))),
      ]);

      const prodMap: Record<string, Product> = {};
      prodSnap.forEach((d) => {
        const data = d.data() as Product;
        prodMap[d.id] = { ...data, id: d.id };
      });
      setFirestoreProducts(prodMap);

      const catMap: Record<string, Category> = {};
      catSnap.forEach((d) => {
        const data = d.data() as Category;
        catMap[d.id] = { ...data, id: d.id };
      });
      setFirestoreCategories(catMap);

      if (!offerSnap.empty) {
        const list: Offer[] = [];
        offerSnap.forEach((d) => list.push({ ...(d.data() as Offer), id: d.id }));
        setFirestoreOffers(list);
      } else {
        setFirestoreOffers(null);
      }

      if (settingsSnap.exists()) {
        setStoreSettings({ ...DEFAULT_STORE_SETTINGS, ...(settingsSnap.data() as StoreSettings) });
      }

      const revList: Review[] = [];
      revSnap.forEach((d) => revList.push({ ...(d.data() as Review), id: d.id }));
      setFirestoreReviews(revList);
    } catch (err) {
      console.warn('Public catalog fetch note:', err);
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  // Auth listener & user profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdminDoc(false);
        setUserProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        // Check admin doc if not primary admin
        if (firebaseUser.email !== PRIMARY_ADMIN_EMAIL) {
          try {
            const admSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            setIsAdminDoc(admSnap.exists());
          } catch {
            setIsAdminDoc(false);
          }
        } else {
          setIsAdminDoc(true);
        }

        // Load or initialize user profile
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const profile = userSnap.data() as UserProfile;
          setUserProfile(profile);
        } else if (firebaseUser.emailVerified) {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || 'مشتری گرامی',
            email: firebaseUser.email || '',
            phone: '',
            province: '',
            city: '',
            address: '',
            postalCode: '',
            savedAddresses: [],
            wishlistIds: localWishlist.slice(0, 50),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setUserProfile(newProfile);
        }
      } catch (err) {
        console.warn('Auth profile sync warning:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      showToast('ورود به حساب کاربری با موفقیت انجام شد.', 'success');
      return res.user;
    } catch (err) {
      console.error(err);
      showToast('ورود انجام نشد. لطفاً مجدداً تلاش کنید.', 'error');
      return null;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUserProfile(null);
    setIsAdminDoc(false);
    showToast('با موفقیت از حساب کاربری خارج شدید.', 'info');
  }, [showToast]);

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      const userRef = doc(db, 'users', user.uid);
      try {
        const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (patch.fullName !== undefined) cleanPatch.fullName = patch.fullName.slice(0, 120);
        if (patch.email !== undefined) cleanPatch.email = patch.email.slice(0, 160);
        if (patch.phone !== undefined) cleanPatch.phone = patch.phone.slice(0, 30);
        if (patch.province !== undefined) cleanPatch.province = patch.province.slice(0, 80);
        if (patch.city !== undefined) cleanPatch.city = patch.city.slice(0, 80);
        if (patch.address !== undefined) cleanPatch.address = patch.address.slice(0, 500);
        if (patch.postalCode !== undefined) cleanPatch.postalCode = patch.postalCode.slice(0, 20);
        if (patch.savedAddresses !== undefined) cleanPatch.savedAddresses = patch.savedAddresses.slice(0, 5);
        if (patch.wishlistIds !== undefined) cleanPatch.wishlistIds = patch.wishlistIds.slice(0, 50);

        await updateDoc(userRef, cleanPatch);
        setUserProfile((prev) => (prev ? { ...prev, ...patch } : prev));
        showToast('اطلاعات حساب کاربری ذخیره شد.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, showToast],
  );

  // Merged catalog (Base 100 items + Firestore overrides & custom items)
  const products = useMemo(() => {
    const mergedMap = new Map<string, Product>();
    for (const p of INITIAL_PRODUCTS) {
      mergedMap.set(p.id, p);
    }
    for (const [id, override] of Object.entries(firestoreProducts)) {
      if (override.isDeleted) {
        mergedMap.delete(id);
      } else {
        const existing = mergedMap.get(id);
        mergedMap.set(id, existing ? { ...existing, ...override } : override);
      }
    }
    return Array.from(mergedMap.values());
  }, [firestoreProducts]);

  const categories = useMemo(() => {
    return CATEGORIES.map((c) => (firestoreCategories[c.id] ? { ...c, ...firestoreCategories[c.id] } : c)).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
  }, [firestoreCategories]);

  const offers = useMemo(() => {
    return firestoreOffers && firestoreOffers.length > 0 ? firestoreOffers : INITIAL_OFFERS;
  }, [firestoreOffers]);

  const reviews = useMemo(() => {
    return [...firestoreReviews, ...SAMPLE_REVIEWS];
  }, [firestoreReviews]);

  // Cart Actions
  const addToCart = useCallback(
    (product: Product, quantity = 1, selectedOption?: string) => {
      if (!product.inStock || product.stock <= 0) {
        showToast('این محصول در حال حاضر ناموجود است.', 'error');
        return;
      }
      const effectivePrice =
        product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;

      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          return prev.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: Math.min(20, i.quantity + quantity), unitPrice: effectivePrice, originalPrice: product.price }
              : i,
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            imageUrl: product.imageUrl,
            unitPrice: effectivePrice,
            originalPrice: product.price,
            unitLabel: product.unitLabel,
            quantity: Math.max(1, quantity),
            selectedOption,
          },
        ];
      });
      showToast(`«${product.name}» به سبد خرید اضافه شد.`, 'success');
    },
    [showToast],
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(20, quantity) } : i)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }, [cart]);

  const applyCouponCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'لطفاً کد تخفیف را وارد کنید.' };
      const found = offers.find((o) => o.isActive && o.code.toUpperCase() === code);
      if (!found) {
        return { ok: false, message: 'کد تخفیف وارد شده معتبر نیست یا منقضی شده است.' };
      }
      if (subtotal < found.minOrderAmount) {
        return {
          ok: false,
          message: `حداقل مبلغ سبد خرید برای استفاده از این کد ${found.minOrderAmount.toLocaleString('fa-IR')} تومان است.`,
        };
      }
      setAppliedCoupon(found);
      return { ok: true, message: `کد تخفیف ${found.code} (${found.discountPercent}٪) اعمال شد.` };
    },
    [offers, subtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.minOrderAmount) return 0;
    return Math.round((subtotal * appliedCoupon.discountPercent) / 100);
  }, [appliedCoupon, subtotal]);

  const shippingCost = useMemo(() => {
    if (cart.length === 0) return 0;
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    if (afterDiscount >= storeSettings.freeShippingThreshold) return 0;
    return storeSettings.shippingFee;
  }, [cart.length, subtotal, discountAmount, storeSettings]);

  const totalAmount = useMemo(() => {
    return Math.max(0, subtotal - discountAmount + shippingCost);
  }, [subtotal, discountAmount, shippingCost]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const wishlistIds = useMemo(() => {
    if (userProfile?.wishlistIds) return userProfile.wishlistIds;
    return localWishlist;
  }, [userProfile, localWishlist]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists ? wishlistIds.filter((id) => id !== productId) : [...wishlistIds, productId];
      setLocalWishlist(next);
      if (user && user.emailVerified && userProfile) {
        await updateUserProfile({ wishlistIds: next.slice(0, 50) });
      }
      showToast(exists ? 'از علاقه‌مندی‌ها حذف شد.' : 'به علاقه‌مندی‌ها اضافه شد.', 'info');
    },
    [wishlistIds, user, userProfile, updateUserProfile, showToast],
  );

  const value: StoreContextValue = {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    userProfile,
    signInWithGoogle,
    signOutUser,
    updateUserProfile,
    products,
    categories,
    offers,
    reviews,
    storeSettings,
    refreshPublicCatalog,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartDrawerOpen,
    setCartDrawerOpen,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingCost,
    totalAmount,
    totalCartCount,
    wishlistIds,
    toggleWishlist,
    showToast,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto px-4 py-3 rounded-xl border text-sm font-medium shadow-sm transition-all ${
              t.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : t.type === 'info'
                ? 'bg-[#C9DFF0] border-[#58745F]/20 text-[#514B40]'
                : 'bg-[#C8DEC9] border-[#58745F]/30 text-[#514B40]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
