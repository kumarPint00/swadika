# Swadika production setup

The storefront now treats Firebase, Razorpay, Porter, and WhatsApp as production services. It does not silently approve payments or create commercial orders in browser storage.

## Required configuration

1. Create a Firebase project, enable Phone Authentication, create a web app, and supply the `NEXT_PUBLIC_FIREBASE_*` values from `.env.example`.
2. Create a Firebase service account and supply `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`.
3. Deploy `firestore.rules` and `firestore.indexes.json`.
4. Add the first staff account to `users/{firebaseUid}` with `role: "admin"`. Kitchen-only users may use `role: "kitchen"`.
5. Configure Razorpay keys and register `/api/webhooks/razorpay` with its webhook secret.
6. Configure Porter credentials and register `/api/webhooks/porter` with its webhook secret. Confirm the exact Porter account API paths and webhook headers against the contract issued to your business.
7. Configure WhatsApp Cloud API credentials before enabling customer notifications.
8. Add active delivery pincodes and slots from `/admin/capacity` before taking orders.

## Safeguards

- Prices, discounts, inventory, slots, totals, payments, rewards, and order transitions are calculated or verified on the server.
- Customer and admin APIs verify the Firebase session on every request.
- Razorpay and Porter webhook events are deduplicated.
- An order never becomes dispatched merely because a staff button was pressed; a Porter booking must succeed.
- Missing production credentials return explicit configuration errors.

Porter APIs vary by commercial account. If its issued contract differs, update the isolated mapping in `lib/server/porter.ts`.
