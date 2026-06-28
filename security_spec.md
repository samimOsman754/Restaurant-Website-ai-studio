# Security Specification: Restaurant Website Backend

This document outlines the security architecture, invariants, threat model ("Dirty Dozen" payloads), and rules validation for the Restaurant Website's Firestore database.

## 1. Data Invariants

1. **User Identity Invariant**: Users can only read and write their own profile (`/users/{userId}`) where `{userId}` matches `request.auth.uid`. Admins can read all profiles.
2. **Menu Integrity Invariant**: Only administrators (authenticated users who are explicitly listed or checked as admin) can create, update, or delete menu items (`/menu_items/{itemId}`). Normal users and anonymous visitors have read-only access.
3. **Order Placement Invariant**: An order can only be created if the `userId` in the payload matches `request.auth.uid`.
4. **Order Status Control**: Only admins can change an order's status to `preparing`, `ready`, `delivered`, or `cancelled`. Users can only create a `pending` order or potentially cancel their own order if it's still pending.
5. **Reservation Booking Invariant**: Authenticated users can create reservations linked to their `userId` (which must match `request.auth.uid`). Anonymous guests can also place bookings, but their reservation document ID or ownership must be verified or left public for creation, while reads are restricted to the owner (`request.auth.uid` or the matching email/phone if signed in).
6. **Time Integrity**: All creations/updates must set the relevant timestamps (`createdAt`, `updatedAt`) strictly to `request.time` (Server Timestamp).

---

## 2. The "Dirty Dozen" Payloads

Here are 12 malicious payloads designed to breach Identity, Integrity, and State, along with how our Firestore rules block them:

### Threat Group A: Identity & Profile Attacks
1. **Malicious Profile Hijack**:
   * *Target Path*: `/users/hacker123`
   * *Payload*: `{"userId": "hacker123", "name": "Hacker", "email": "victim@gmail.com", "role": "user", "createdAt": "request.time"}` (Sent by user with auth `uid = victim456`).
   * *Block Mechanism*: Rejected because `request.auth.uid != 'hacker123'`.
2. **Privilege Escalation**:
   * *Target Path*: `/users/victim456`
   * *Payload*: `{"role": "admin"}` (Update request by `victim456` to elevate their own privileges).
   * *Block Mechanism*: Rejected because role modification is restricted to admin or forbidden.
3. **Ghost Profile Creation**:
   * *Target Path*: `/users/random`
   * *Payload*: `{"userId": "random", "name": "Ghost", "email": "ghost@ghost.com", "role": "admin"}` (Attempting to bypass auth check and register directly as an admin).
   * *Block Mechanism*: Rejected because `request.auth.uid != 'random'` and roles can't be set to `admin` without admin authorization.

### Threat Group B: Menu Tampering
4. **Unauthenticated Menu Addition**:
   * *Target Path*: `/menu_items/malicious_dish`
   * *Payload*: `{"name": "Poison Apple", "price": 0.01, "category": "mains"}` (Sent by unauthenticated user).
   * *Block Mechanism*: Rejected because write access to `/menu_items` requires `isAdmin()` validation.
5. **Admin Spoofing on Menu**:
   * *Target Path*: `/menu_items/pizza`
   * *Payload*: `{"price": 1.00}` (Sent by authenticated non-admin).
   * *Block Mechanism*: Rejected because non-admins lack write privileges on the menu.

### Threat Group C: Order & Checkout Fraud
6. **Free-Food Price Tampering**:
   * *Target Path*: `/orders/order777`
   * *Payload*: `{"userId": "victim456", "total": 0.00, "items": [{"itemId": "expensive_steak", "price": 0.00, "quantity": 10}]}` (User orders high-value items but modifies checkout total to $0).
   * *Block Mechanism*: Standard checkout routes will validate prices. Even if written directly to Firestore, rules will require `isValidOrder()` and match items. But more importantly, the checkout flow can be protected or verified.
7. **Order Identity Theft (Placing on other's tab)**:
   * *Target Path*: `/orders/order777`
   * *Payload*: `{"userId": "victim456", "total": 50.00, "status": "pending"}` (Sent by auth `uid = hacker123` placing an order on behalf of `victim456`).
   * *Block Mechanism*: Rejected because `incoming().userId != request.auth.uid`.
8. **Unauthorized Status Modification**:
   * *Target Path*: `/orders/order777`
   * *Payload*: `{"status": "delivered"}` (Sent by the customer `victim456` to mark their order as delivered without payment/courier).
   * *Block Mechanism*: Rejected because status updates must be restricted to admins, or restricted by state transition rules.
9. **Order Spam / Denial of Wallet (Gigantic Payload)**:
   * *Target Path*: `/orders/spam_order`
   * *Payload*: An order with a 1MB description or 10,000 tags.
   * *Block Mechanism*: Rejected by checking that keys are strictly bounded (e.g. string lengths, total keys, array lengths).

### Threat Group D: Reservation Sabotage
10. **Reservation Theft**:
    * *Target Path*: `/reservations/booking_abc`
    * *Payload*: Read request to another user's reservation details (containing PII phone/email).
    * *Block Mechanism*: Rejected because reads require `isOwner()` (or matching `userId` or booking email if authenticated).
11. **Reservation Spam (Fake bookings)**:
    * *Target Path*: `/reservations/booking_fake`
    * *Payload*: Spammed creation of table bookings for dates in the past.
    * *Block Mechanism*: Rejected because date or createdAt timestamp validation is strictly enforced against `request.time`.
12. **Double-Booking Overwrite**:
    * *Target Path*: `/reservations/existing_booking_id`
    * *Payload*: Overwriting another customer's confirmed booking to claim their table slot.
    * *Block Mechanism*: Overwrites are blocked because users can only update their own reservations, and cannot modify existing confirmed entries.

---

## 3. Test Validation Assertions

- **Assertion 1**: Any write to `/users/{userId}` where `request.auth.uid != userId` returns `PERMISSION_DENIED`.
- **Assertion 2**: Any write to `/menu_items/{itemId}` by a non-admin returns `PERMISSION_DENIED`.
- **Assertion 3**: Any order creation with `userId != request.auth.uid` returns `PERMISSION_DENIED`.
- **Assertion 4**: Any reservation read for another user's document returns `PERMISSION_DENIED`.
