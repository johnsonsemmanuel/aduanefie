# Aduanefie UI flow and backend gap audit

## Shopper path

1. Home and direct links to a protected market or grower flow open the map based location picker when no location is stored.
2. Selecting a map search result pins it immediately. A confirmed location is checked against backend zones in live mode.
3. The customer explicitly chooses Nearby, Bulk, or Cross Border. Location changes clear the prior market choice.
4. Nearby and Bulk open their own product catalogues. Product cards open product detail; seller links open seller detail and available listings.
5. Basket actions use the live cart API. Eligible one-seller orders can use backend pricing, saved delivery addresses, COD or wallet when configured, and a hosted digital-payment handoff.
6. Signed in customers can review orders, request eligible cancellations/refunds, manage profile and addresses, read notification details, review delivered products, manage service bookings, and follow group, wallet, loyalty, and programme activity.

## Implemented backend backed journeys

| UI route or area | Backend support | State |
| --- | --- | --- |
| `#/market/{nearby,bulk}` | module, category and item listing APIs | Implemented; location and explicit market choice required |
| `#/product/{id}` | item details, related products, review list/rating and review submit | Implemented; review submit requires an owned delivered order containing the item |
| `#/sellers` and `#/store/{id}` | top-rated/search stores, store details, popular items, store reviews | Implemented |
| `#/group-buys` and detail/create/join | group buy APIs | Implemented; membership is separate from payment |
| `#/live-farming` | live farming item API and customer subscription API | Implemented |
| `#/backyard-farming` | application and private application status link | Implemented; approval remains a staff workflow |
| `#/farmer-application` | `POST auth/vendor/register`, modules, map zones | Implemented; application creates a pending seller/store and supports marketer referral attribution |
| `#/logistics-application` | `POST auth/delivery-man/store`, zones and vehicles | Implemented; application remains pending until operations approval |
| `#/account/orders/{id}` | order list/details/track | Implemented |
| `#/account/notifications` | customer notifications | Implemented |
| Marketplace services and `#/service/{id}` | service offering list/details and booking create | Implemented; booking requests remain pending until provider confirmation; service payment is separate |
| `#/account/services` | customer service booking list, details and cancellation | Implemented; detail/cancel APIs enforce booking ownership |
| `#/account/wallet` | wallet transactions and bonuses | Read only; balance shown from customer info |
| `#/account/loyalty` | loyalty point transactions | Read only; redemption stays with current account workflow |
| `#/account/addresses` | address list/add/update/delete | Implemented |
| `#/sign-in`, `#/sign-up`, `#/recover` | customer auth, OTP verification, password reset | Implemented for email/phone and password flows |
| `#/account/settings` | customer info/profile update/contact OTP | Implemented |
| `#/regional-tours` | public tour list and registration | Implemented; January 2027 visit, next-harvest funding information, and insurance information requests are recorded as registration notes. They are inquiries, not appointment, funding approval, quote, or coverage confirmation. |
| `#/become-a-marketer` and protected `/marketer/` | marketer application and payout check; existing session + MFA; session-authenticated workspace JSON | Implemented; login keeps its password and MFA guard, and the authenticated dashboard renders in plain JavaScript with marketer-owned farms, tours, commissions and payouts. Sign-in links to `admin.aduanefie.com/marketer-login`. |
| `#/market/cross-border` | public corridors/countries/shipping options/landed-cost, trade access, approved RFQ create | Approval-gated application and sourcing request screens are connected |

## Existing workflows kept as handoffs

- **Freight:** backend APIs support parcel categories and parcel orders. The new interface still opens the existing freight workflow because those parcel endpoints do not provide a freight-provider marketplace, quote comparison, or cross-border shipment lifecycle.
- **Trade fulfilment:** trade access, approved RFQs, quote history, and quote acceptance are connected. Agreements, documents, and fulfilment remain with the trade workspace.
- **Remote marketer requests:** January 2027 regional visit requests now use the authenticated, marketer-owned request API and its existing admin review queue. Funding and insurance questions still open a prefilled email because there is no dedicated persisted workflow for those subjects.
- **Remote marketer partner workspace:** the application is handled in the marketplace UI; login keeps its existing session and mandatory MFA checks. After MFA, the protected dashboard uses shared marketplace CSS and a plain-JavaScript workspace backed by marketer-owned records. The live login URL was checked and still renders the older login template; the current view and workspace updates need deployment to appear there.
- **Farmer review:** backyard applications can be sent and their private status URL opened. Staff review is not a customer page.

These handoffs are explicit in the UI so a user is not told that an order, appointment, or approval completed when the new frontend has not performed that operation.

## UI consistency

- Shared primitives live in `public/marketplace-next/components.js`; the library inventory and next refinements are in `public/marketplace-next/COMPONENTS.md`.
- Marketplace pages share the header, footer, button, card, empty/loading, record, notice, form and responsive layout tokens from the shared stylesheet.
- The platform logo is scaled down in header and footer. The homepage no longer displays “Agriculture at heart” or “Everyday to wholesale.”
- Marketplace mode is fixed to live API data; old browser demo-mode preferences are ignored, and the connection panel no longer offers a sample catalogue.
- Shared form hydration supplies field-specific placeholders across marketplace forms and the server-rendered marketer portal while retaining each backend field name and request payload.
- Marketer application and sign-in reuse the shared marketplace component styles. The sign-in route now renders the dedicated partner view and retains backend captcha validation, role checks, session handling and MFA.

## Homepage and marketplace UI gaps

### Homepage

- The homepage now has direct inputs, equipment, services, and group-buy entry points plus live product recommendations after a location and market are selected. Seasonal category highlights, top sellers, and current service availability still need dedicated data sections.
- The main home sections promote farming, backyard growing, group buying, marketer applications, and tours. Farm inputs, equipment, and agro services now have direct homepage entry points.
- The homepage has a map-based location start, but needs a clearer signed-in state and location-aware resume path when a customer returns.

### Marketplace

- Customer sign-in and registration open in the shared dialog from account entry points and `#/sign-in` / `#/sign-up`; registration OTP verification stays in the dialog. Password recovery remains a dedicated page.
- Product variants/add-ons and bulk tier pricing are not presented in the new product detail screen. Listings that need options continue through the existing product flow.
- Discovery has seller search and product categories, but needs richer filters (availability, region, seller, price/quantity) and stronger sort/pagination behavior across modules.
- Live checkout now supports saved addresses, requested delivery times (when enabled), wallet/COD eligibility, and hosted digital gateway handoff with success/failure return. Multi-seller checkout remains. Gateway return and scheduling still need verification against reachable staging services.
- Cross-border estimates and RFQ creation exist. RFQ history, owner-scoped quote comparison, and explicit quote acceptance now use the trade API; accepted quotes still do not create an order, payment, or fulfilment arrangement.
- Freight still needs a dedicated provider/quote/booking API contract. Parcel-category and parcel-order endpoints exist for local delivery, but do not by themselves support a freight marketplace or cross-border shipment tracking.
- A marketer-owned regional visit/funding/insurance API and admin review queue are still missing. The portal uses transparent email handoffs for those marketer requests.
- Vendor self-registration and logistics partner registration are now in the replacement UI and call existing public backend endpoints. Their approval queues remain in the operations portal.

## Remaining gaps

1. **Complete checkout options.** Multi-seller basket splitting remains; verify the digital gateway return, saved-address coverage, and scheduling behavior in staging.
2. **Complete trade fulfilment.** Add post-acceptance order creation, contracts, documents, and shipment tracking. Existing quote acceptance explicitly does not create fulfilment.
3. **Finish notification interaction.** Detail view and personal notification mark-read are implemented; read receipts require the new database migration to be applied.
4. **Finish service operations.** Customer cancellation is ownership-checked; provider availability, confirmation, and payment state still depend on provider workflows.
5. **Build marketer funding and insurance requests.** Add authenticated request records, status history, and an admin review queue for harvest funding and insurance inquiries. Regional visit requests use the existing owner-scoped API and admin queue.
6. **Build freight marketplace integration.** Define provider availability, quote, booking, payment, and shipment status contracts. Existing parcel-order APIs may serve local parcel delivery, but not this broader workflow.
7. **Publish to the right frontend project.** The static app and homepage route are integrated in a clean release worktree based on the latest frontend `origin/main`. Production `aduanefie.com/marketplace-next/` still redirects to `/coming-soon`; the Vercel project is not inspectable by the connected account. A Vercel owner needs to confirm the project/root settings and public-access setting before production deployment.
8. **Open the API to the production UI.** The public API host matches the existing frontend configuration and CORS allows the production origins. However, `GET https://api.aduanefie.com/api/v1/module` currently returns `403 preview_access_required`. Production must be taken out of owner-only preview or configured with the intended public access policy before the marketplace can load data. Do not embed or distribute an owner access code in the browser UI.
9. **Deploy the marketer portal release.** The latest backend release worktree now contains the protected JavaScript workspace route, session-scoped data endpoint, frontend assets, and persisted regional-visit form connected to the existing admin review queue. The live `admin.aduanefie.com/marketer/workspace` remains `404` until this backend release is pushed and deployed; verify the MFA-to-dashboard redirect after deployment.

## Release sync checks

- Frontend source is now prepared on `codex/marketplace-frontend-release`, based on the latest `origin/main`; the current workspace root branch is 183 commits ahead and 298 behind that remote and must not be pushed wholesale.
- Backend source is a separate GitHub remote with a diverged history. Build backend changes from `backend/main`; do not push the current root branch to it.
- Production UI API base is `https://api.aduanefie.com/api/v1`. Customer API auth uses bearer tokens; cross-origin requests omit cookies because backend CORS has `supports_credentials=false`.
- Keep customer sign-in and account creation in the shared popup. Keep connection settings out of the public header; current utility links are How it works, Help & support, and Register a farm.
- Before public release, smoke-test public reads, customer sign-in/registration OTP, cart/order actions, farmer/store submission, logistics submission, and marketer login/MFA redirect against staging or production with a test account.

Freight remains a separate integration question: existing parcel APIs cover a narrower local delivery use case. A full in-app freight journey still needs provider, quotation, booking, and shipment APIs or continued integration with the existing freight workspace.
