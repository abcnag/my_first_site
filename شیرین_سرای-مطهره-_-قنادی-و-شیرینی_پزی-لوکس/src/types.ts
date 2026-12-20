export type UnitType = 'kg' | 'piece' | 'cup' | 'box';

export type OrderStatus =
  | 'ثبت سفارش'
  | 'تأیید سفارش'
  | 'در حال آماده‌سازی'
  | 'آماده تحویل'
  | 'ارسال شده'
  | 'تحویل داده شده'
  | 'لغو شده';

export type CustomCakeStatus =
  | 'ثبت درخواست'
  | 'در حال بررسی قیمت'
  | 'قیمت‌گذاری شده'
  | 'تأیید و در حال آماده‌سازی'
  | 'آماده تحویل'
  | 'تحویل داده شده'
  | 'لغو شده';

export interface Product {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  subcategory: string;
  shortDescription: string;
  description: string;
  price: number;
  discountPrice?: number;
  unitType: UnitType;
  unitLabel: string;
  weightOrCount: string;
  stock: number;
  inStock: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  isDeleted?: boolean;
  rating: number;
  reviewCount: number;
  ingredients: string;
  storageConditions: string;
  allergens: string[];
  imageUrl: string;
  galleryImages: string[];
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  subcategories: string[];
  sortOrder: number;
  updatedAt?: unknown;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  categorySlug?: string;
  validUntil: string;
  conditions: string;
  isActive: boolean;
  badgeText: string;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  unitPrice: number;
  originalPrice: number;
  unitLabel: string;
  quantity: number;
  selectedOption?: string;
}

export interface SavedAddress {
  label: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  savedAddresses?: SavedAddress[];
  wishlistIds?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  unitLabel: string;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id?: string;
  orderCode: string;
  userId: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode?: string;
  deliveryDate: string;
  deliveryTime: string;
  deliveryMethod: 'ارسال با پیک ویژه' | 'تحویل حضوری';
  paymentMethod: 'پرداخت آزمایشی (دمو)' | 'پرداخت در محل (پس از تأیید)';
  paymentStatus?: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discountCode?: string;
  discountAmount?: number;
  shippingCost: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomCakeRequest {
  id?: string;
  requestCode: string;
  userId: string;
  customerName: string;
  phone: string;
  cakeType: string;
  cakeFlavor: string;
  creamFlavor: string;
  weightKg: number;
  tiers: number;
  colorPalette: string;
  designStyle: string;
  inscription?: string;
  deliveryDate: string;
  deliveryTime: string;
  notes?: string;
  referenceImageName?: string;
  estimatedPrice: number;
  quotedPrice: number;
  adminNote?: string;
  status: CustomCakeStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id?: string;
  userId: string;
  authorName: string;
  productId: string;
  productName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  isSample: boolean;
  createdAt?: unknown;
}

export interface ContactMessage {
  id?: string;
  fullName: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface StoreSettings {
  phone: string;
  address: string;
  workingHours: string;
  instagramHandle?: string;
  telegramHandle?: string;
  whatsappNumber?: string;
  shippingFee: number;
  freeShippingThreshold: number;
  mapNote?: string;
  updatedAt?: unknown;
}
