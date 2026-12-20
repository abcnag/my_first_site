// Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
// Targets rules defined in firestore.rules against Firebase Rules Unit Testing.

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated list orders', collection: 'orders', op: 'list', auth: null, expect: 'PERMISSION_DENIED' },
  { name: 'Customer A reads Customer B profile', collection: 'users/userB', op: 'get', auth: { uid: 'userA', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: 'User creates order with spoofed userId', collection: 'orders/ord1', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { userId: 'userB', status: 'ثبت سفارش' }, expect: 'PERMISSION_DENIED' },
  { name: 'User creates order with terminal status', collection: 'orders/ord2', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { userId: 'userA', status: 'تحویل داده شده' }, expect: 'PERMISSION_DENIED' },
  { name: 'Customer mutates order totalAmount or approves order', collection: 'orders/ord1', op: 'update', auth: { uid: 'userA', email_verified: true }, data: { status: 'تأیید سفارش', totalAmount: 1 }, expect: 'PERMISSION_DENIED' },
  { name: 'User submits pre-approved review', collection: 'reviews/rev1', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { userId: 'userA', isApproved: true, isSample: false }, expect: 'PERMISSION_DENIED' },
  { name: 'Non-admin mutates product pricing', collection: 'products/p1', op: 'update', auth: { uid: 'userA', email_verified: true }, data: { price: 10 }, expect: 'PERMISSION_DENIED' },
  { name: 'Shadow update injecting isAdmin on user profile', collection: 'users/userA', op: 'update', auth: { uid: 'userA', email_verified: true }, data: { isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', collection: 'products/p1', op: 'create', auth: { uid: 'spoof', email: 'abibibibbibi@gmail.com', email_verified: false }, expect: 'PERMISSION_DENIED' },
  { name: 'Oversized path variable ID poisoning', collection: `products/${'a'.repeat(300)}`, op: 'get', auth: null, expect: 'PERMISSION_DENIED' },
  { name: 'Customer sets custom cake quotedPrice > 0', collection: 'customCakes/cc1', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { userId: 'userA', quotedPrice: 500000, status: 'قیمت‌گذاری شده' }, expect: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated list contactMessages', collection: 'contactMessages', op: 'list', auth: null, expect: 'PERMISSION_DENIED' }
];
