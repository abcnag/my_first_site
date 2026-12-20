# Security Specification — Shirin Saraye Motahareh

## 1. Data Invariants
1. **Admin Authority**: Only verified admin (`abibibibbibi@gmail.com` with `email_verified == true` or document in `/admins/{uid}`) may mutate `products`, `categories`, `offers`, `storeSettings`, moderate `reviews`, update `customCakes` quoted prices/status, or advance `orders` beyond initial submission.
2. **PII Isolation**: `users/{userId}`, `orders/{orderId}`, and `customCakes/{requestId}` contain customer PII (phone, address, postal code, email) and are readable ONLY by the document owner (`userId == request.auth.uid`) or Admin. `contactMessages` and `newsletterSubscribers` are readable ONLY by Admin.
3. **Immutable Ownership & Timestamps**: `userId` and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Order State Integrity**: Customers may only create orders with initial status `'ثبت سفارش'` and may only cancel an order while it is still `'ثبت سفارش'` (`affectedKeys().hasOnly(['status', 'updatedAt'])`).
5. **Custom Cake Price Integrity**: Customers cannot set `quotedPrice > 0` or bypass `'ثبت درخواست'` status on creation.
6. **Review Moderation**: Customers can only submit reviews with `isApproved == false` and `isSample == false`. Unapproved reviews are visible only to their author and Admin.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated user attempts to `get` or `list` `/orders` -> `PERMISSION_DENIED`.
2. Signed-in Customer A attempts to `get` or `list` Customer B's `/users/{customerB}` or `/orders` -> `PERMISSION_DENIED`.
3. Signed-in user attempts to create `/orders` with `userId` set to another user's UID -> `PERMISSION_DENIED`.
4. Signed-in user attempts to create `/orders` with `status: 'تحویل داده شده'` -> `PERMISSION_DENIED`.
5. Signed-in user attempts to update `/orders/{orderId}` to change `totalAmount` or `status: 'تأیید سفارش'` -> `PERMISSION_DENIED`.
6. Signed-in user attempts to create `/reviews` with `isApproved: true` (bypassing admin moderation) -> `PERMISSION_DENIED`.
7. Signed-in user attempts to write to `/products/{productId}` or `/offers/{offerId}` -> `PERMISSION_DENIED`.
8. Signed-in user attempts a shadow update on `/users/{uid}` adding `{ isAdmin: true }` -> `PERMISSION_DENIED`.
9. Unverified email spoof (`email: 'abibibibbibi@gmail.com'`, `email_verified: false`) attempts admin write -> `PERMISSION_DENIED`.
10. Attacker sends oversized 2KB string in `productId` path variable -> `PERMISSION_DENIED`.
11. Attacker attempts to create `/customCakes` with `quotedPrice: 1000` or `status: 'قیمت‌گذاری شده'` -> `PERMISSION_DENIED`.
12. Unauthenticated user attempts to `list` `/contactMessages` or `/newsletterSubscribers` -> `PERMISSION_DENIED`.
