# Swadika storefront release notes

Preview branch: `redesign/sw-kitchen`. Do not merge to main without a production rollout decision; main is the Hostinger source.

| Gap | Improvement / remaining work |
|---|---|
| Homepage used generic gradients and animated decoration | Replaced with an editorial, food-first kitchen identity, existing food photos, responsive layout, consistent forest and terracotta accents, Hindi and English, and a correct order-tracking route. |
| Delivery coverage was first checked after address selection | Homepage PIN-code check uses the same service-area endpoint as checkout. Invalid, unsupported, eligible and temporarily unavailable results remain distinct. Final fees and slots still belong to checkout. |
| Menu hearts were session-only | Saved dishes persist on the current device and are filterable. Account-level syncing was not changed. |
| Guest quantities were locked in the cart | Increment, decrement and remove work without sign-in; prices are still revalidated by the existing server flow before payment. |
| Stale cards and price mismatches are possible | The public menu currently renders the compiled catalogue, while the cart can read Firestore menu overrides. Next priority: a public, lean, cache-controlled source of truth for stock and prices, with a Firestore test fixture and an explicit fallback policy. |
| Real-money checkout and fulfilment require integrated staging | Verify Firebase test phone login and permissions, seeded PIN codes and slots, Razorpay test-mode payment/webhook and a Porter test dispatch. Do not point preview tests at live payment, dispatch or outbound notification services. |
| Repeat orders | After staging checkout is green, add a reorder action that revalidates current item availability and prices. |

## Reproduce

`npm ci`, `npm test`, `npm run typecheck`, `npm run build -- --webpack`. Run the build on loopback with `npm run start -- --hostname 127.0.0.1 --port 4378`. Run `node scripts/storefront-browser-smoke.cjs` with Playwright available via `NODE_PATH` and an installed Chromium (or `CHROME_EXECUTABLE`). The script covers desktop and a mobile viewport, real invalid-PIN and signed-out admin responses, and fixture-driven delivery results. It neither signs in nor places an order.

### Dish imagery

The public menu, dish details, homepage picks and editorial recipe cards use a visually reviewed dish-ID mapping in `lib/domain/dishPhotos.ts`. Generic category photography is not a product photo. Unmatched dishes are shown without a photo, including plain litti (the existing image depicts litti with full accompaniments). The retained images depict the listed dish and are illustrative, not authenticated kitchen photography. For wider coverage, add approved dish-specific images and their optimized variants, update the mapping and extend the photo regression test. Do not reuse a thali image for individual items or use vendor photos without permission. The commerce catalogue and original source assets are unchanged.
