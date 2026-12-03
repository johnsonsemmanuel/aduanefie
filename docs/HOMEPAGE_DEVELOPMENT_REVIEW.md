# Homepage and panel review

Development review against frontend main `e7e97975` using the real configured API and owner preview. No orders, registrations, recovery emails or payments were submitted. Production remains paused by Vercel; changes are for local review.

## Verified problems and repairs

| Observed behaviour | Change |
| --- | --- |
| Welcome reused the shopping toolbar: location, cart, search and offer filters appeared before visitors chose a market. | A separate brand header orients the visitor and links directly to Shop. The catalogue retains its shopping tools. |
| Hero supporting text was 12px on a 390px phone; body copy used heading elements and a vague extra tagline. | One clear H1; 16px supporting paragraph; market choices immediately follow. The CMS headline/subtitle remain supported. |
| Location entry dominated the introduction despite catalogue browsing working without it. | Optional delivery-check disclosure, with the location form mounted only after opening it. Removed the introduction's automatic geolocation hook. |
| Cookie card covered much of the phone viewport. | Compact preferences card; full configured notice remains expandable; existing Accept/Deny storage contract retained. |
| Profile sheet had no visible title, empty Partner Portals section, tiny pale support chips and navigation ahead of sign-in. | Named, bounded dialog; sign-in first; account menu and orders retained; 44px outlined help links; empty section removed. |
| Shared modal close control was a clickable div with a 16px icon. | Shared PanelHeader with a labelled 44px close button. MUI focus management and Escape handling retained. |
| Cart left page scrolling enabled, used an invisible backdrop, and placed a close tab outside the phone viewport. | Normal modal scroll lock/backdrop; offscreen tab hidden on phones; labelled close button and cart dialog. No cart mutation logic changed. |
| Market switch controls, market cards and mobile search trigger were mouse-only boxes. | Native buttons, labelled search and pressed state, with a named market-selection dialog. |
| Shop could show a blank body while module data loaded, or briefly render the previous market during URL synchronization. | Visible loading skeleton/status and retryable module failure; the feed waits until the selected market matches the requested ID/slug/type. |
| Mobile category images were clipped underneath the expanded fixed header after increasing control hit areas. | Shared HeaderComponent measures its content with ResizeObserver; MainLayout uses that height rather than stale route constants once mounted. |
| “Today's Deals” was populated by `useGetPopularItemsNearby`, not discounted items, and claimed an offer deadline. | Renamed to Popular produce; removed unsupported urgency; neutral card surface and readable text. Products precede promotional banners. |
| Recommendation copy said “Near You” without a saved location. | Neutral discovery heading/body and no location claim in fallback badges when coordinates are absent. |
| Welcome fetched two independent API payloads sequentially, then could fetch CMS content again client-side. | Fetch independent payloads concurrently; seed shared landing query from server props. |

| Search displayed “No Groceries found” during an actual product API 500. Autocomplete independently emitted a raw location-validation key. | Search failures have a retry state instead of false empty results. Explicit location failures have a picker action. Autocomplete waits for coordinates and its debounce timer is cancelled on change/unmount. Known location translation keys are readable. |
| Server logs showed `count()` receiving an empty string for omitted brand filters. | Backend `22917c2d` normalizes optional category/brand query lists and excludes malformed IDs; 73 backend tests / 3,179 assertions pass. Railway deployment `b9b401e5-eb57-4e72-9f98-331a4746149a` is SUCCESS; ordinary, empty-list and malformed-filter item searches return HTTP 200 with two Tomato products. Backend CI is green. |

## Further gaps requiring separate work

- Wholesale cards prominently show price without enough visible pack-size, unit, minimum-quantity and fulfilment context. Verify backend fields and purchase semantics before adding labels; do not assume every quoted price is per kilogram.
- Product duplication remains between popular, top picks and recommendation sections. Use measured engagement and actual catalogue diversity to choose the final merchandising order; no fake stock or artificial offers were added.
- A CMS promotional image claims cross-border trade readiness even though trade commitments are disabled. Replace the campaign asset with accurate approved content before relaunch.
- Several brand links show zero stores; filter by actual saleable availability after confirming brand API counts.
- “What's New” presents a large seller strip with many closed sellers. Prioritise available sellers once availability/timezone semantics have been verified.
- Footer contains unavailable-app badges and lengthy navigation; review content and language consistency separately.
- Cart populated-state, signed-in Profile and checkout remain unverified without authorised test accounts/data. Empty cart and guest paths do not establish transaction readiness.
- The build reports welcome initial JS reduced from 915 kB to 733 kB after deferring optional location components; Shop remains about 1.18 MB. This is a bundle-size comparison, not a measured production speed improvement. The server payload remains large, and home mounts many feeds. Bundle/runtime measurement and below-fold query deferral are the next performance pass; no production speed claim is made from development compilation timings.
- Cookie wording from the CMS reads like broad content/terms consent. This change preserves that notice; the notice and actual optional tracking behaviour need a separate policy/implementation review.

Reference checks: [W3C modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [minimum text contrast](https://www.w3.org/WAI/WCAG20/Understanding/contrast-minimum.html). This is not a full accessibility conformance audit.

## Verification

- Final local production build completed with exit code 0, including type checking, compilation, page generation and packaging. 14 frontend regressions pass.
- Backend: 73 tests / 3,179 assertions; CI green; deployment `b9b401e5-eb57-4e72-9f98-331a4746149a` SUCCESS on `22917c2d6bf770a3bee0dfcf42c50eacaa7aaf18`.
- Welcome at 320px, 390px and 1440px: no horizontal page overflow; one H1; mobile supporting copy 16px, desktop 18px. Desktop Shop at 1440px also has no page overflow.
- At 390px, actual shopping header bottom is 157px and the first category image starts at 167px. The catalogue is no longer clipped.
- Fresh-origin cookie card: 169px tall, bottom 771px, navigation top 779px. Deny dismisses it and survives reload. The configured full notice remains expandable.
- Profile and market sheets have visible labelled close controls. Market Escape dismissal returns focus to its trigger. Empty cart is a named dialog; body scrolling is locked and its close target measures 44×44px.
- Home → Shop → Home and normal search submission were exercised against the real API. “Tomato” renders two matching products. The actual Retry action recovered from the previous HTTP 500 after API deployment. The final search session recorded no console errors.
- Delivery disclosure starts without mounting the location form and loads the form when opened. No geolocation permission was granted and no address, registration, order or payment was submitted.
- Frontend is saved on `codex/homepage-development-review` in `/home/emmanuel-johnson-excellent/.codex/worktrees/aduanefie-homepage-review`. Local preview: http://localhost:3011/. Its process ID is recorded in `/tmp/aduanefie-home-preview.pid`. Production frontend remains the paused Vercel release; this visual batch is for development review.
- Initial-JS report: welcome 733 kB, Shop approximately 1.18 MB; shared JS 630 kB. These remain substantial and require a dedicated performance pass.

Evidence is stored in the workspace under `docs/ux-audit-evidence/home-review/`: welcome before/after, mobile/desktop Shop, compact cookie panel, guest Profile, market switcher, empty cart, actual search failure and recovered search. Real-device keyboard/gesture behaviour and authenticated/populated cart journeys remain outside this review.


## Brand and location correction — 27 November 2026

The user confirmed the original olive green `#8B9F69` as the brand reference. The development theme now restores the original olive/cream/brown palette, with darker readable supporting text and dark brown text on olive buttons. Hover states retain readable text on the existing brown hover surface. The previous darker primary `#2E6545` is superseded in this development revision.

The welcome location search is visible directly below the introduction, before the market choices. Returning visitors still see the search form and their saved address, rather than having it replaced by module cards. Browser geolocation is requested only after the visitor selects the current-location control.

The font family is unchanged: DM Sans, with the existing Rubik/system fallbacks. Welcome font sizes, line heights and spacing were adjusted in the first review; those differences explain the changed appearance. This correction does not introduce another font.

Earlier notes about a collapsed location disclosure and its deferred first-view loading describe the first draft. The visible location form now takes priority; those earlier loading/visibility checks are historical, not the current arrangement.


Correction verification: final production build exit 0 and 14 regression checks pass. Browser checks at 320px, 390px and 1440px confirm the location input is visible without opening a disclosure and no horizontal page overflow. Both the welcome shopping action and Live farming action render `rgb(139, 159, 105)` (`#8B9F69`). The current dark-mode preview retains its existing mode and uses readable dark button text; the light-mode palette uses `#2B1F16` text on olive, approximately 5.54:1 contrast. Computed welcome font family is `"DM Sans", Rubik, "sans-serif"`; DM Sans is loaded. No geolocation permission was granted during verification.

Correction evidence: `olive-location-mobile.jpg`, `olive-location-desktop.jpg`, `olive-live-mobile.jpg` in the workspace evidence folder. Refresh the local preview to replace previously loaded theme assets.

## Three-market consolidation — 3 December 2026

Customer entry points now share `MarketChoices` and `marketplaceGroups`: Nearby Market, Bulk, Cross Border. The welcome page, post-location chooser, mobile/desktop switcher and desktop module tabs use the same vocabulary. Location selection explicitly opens the chooser; the previous first-module auto-selection is removed.

Verified live API inventory: module 1 Nearby Food Market (grocery), 2 Wholesale & Cross-Border Trade (grocery), 4 Farm Equipment (ecommerce), 5 Farm Inputs & Fertiliser (pharmacy), 6 Agro Services & Mechanization (service), 7 Agro Freight & Delivery (parcel). Equipment, inputs and services are grouped under Nearby; freight is under Bulk. Supporting catalogues are progressively disclosed inside those groups. Cross Border uses the existing `/trade` service route and accurately states approval requirements.

This is a customer navigation consolidation. Backend module IDs, products, carts, orders and type-specific checkout rules remain intact. A physical database merger has not been performed: mixing pharmacy/ecommerce/service/parcel records into grocery would require explicit schema and checkout migration. The three choices do not imply that cross-border payment or fulfilment is complete.

Location repairs:
- Shared normalizers accept Google Places legacy predictions/result.geometry.location and modern suggestions/location. The live backend currently supplies the legacy format; the welcome autocomplete and coordinate extraction previously expected modern-only responses.
- Zone comparison normalizes string/number IDs. An unavailable produce market is not silently replaced by equipment or another catalogue.
- Draft map/hero zone changes do not overwrite confirmed localStorage zones until confirmation.
- Map header reuses PanelHeader, with named 44px Close, GPS and fullscreen controls. Search and resolved address occupy normal layout space rather than overlapping the map. Confirmation remains available in fullscreen.
- Out-of-area feedback is informational, rather than a red error-shaped button that closes the dialog.
- Local `.env.development` and `.env.production` contain an empty public browser Maps key. Google displayed ApiProjectMapError. With no key, the shared map now shows a clear fallback while server-backed address search and confirmation remain usable. No billing change or key creation was performed.
- The custom bright-green PNG map marker is replaced by a theme-colored LocationOn icon.
- Module route identifiers prefer slug then ID, never module_type: modules 1 and 2 both use grocery and must not collapse into an ambiguous route.

Verification: 20 regression tests pass, including market grouping, unavailable modules, string zone IDs, both Google response formats and distinct grocery route IDs. Browser walkthrough used the public Accra Mall address: welcome suggestions → Discover → three-market chooser; map address confirmation → same chooser; grouped supplies expand to all three original catalogues; Bulk arrives at `/home?module=2` with real listings. Desktop and 390×844 mobile views captured. Production build result recorded in release evidence after completion.

Colors remain theme tokens based on olive #8B9F69, with readable contrast text. DM Sans remains unchanged. Quick-select cities remain removed. No customer orders, accounts, permissions or payments were created.

## Product design consistency pass — 3 December 2026

Designer judgment: the previous welcome was too text-heavy, and the catalogue mixed too many discovery treatments. The recommendation grid's 134–180px fixed-width cards sat inside much wider Bootstrap/MUI cells; this was the source of the excessive visible gaps. Repeating Trending and Popular near you added noise without adding useful information.

Implemented:
- A responsive editorial harvest photograph with a subtle olive background frames the welcome copy. The editable location search stays above the image on mobile. WebP assets have desktop and mobile sources, loaded directly to avoid an image-transformation request for this static asset. Generation prompt and provenance: WELCOME_IMAGE_ASSET.md. The image is illustrative, not evidence of a named supplier/farm.
- A common ProductGrid uses fluid card widths and consistent 16px column gutters, with 2/3/4/5 responsive columns. Recommendations use the existing shared product card rather than a separate visual treatment. Generic repeated badges and the Trending chip are removed. Product titles are keyboard buttons, and shared add/quantity/favourite controls have accessible button semantics/names.
- Grocery discovery now precedes the infinitely loading store directory. The redundant separate Top Picks block is removed from grocery; its products remain in the catalogue and discovery feeds. Other module layouts are unchanged.
- Returning visitors see their saved address inside the editable field. Typing a new address invalidates the old coordinates until a result resolves. Map confirmation updates the parent field, so an old address cannot overwrite a newly confirmed pin. Map entry and GPS are keyboard-accessible. Non-parcel location fields use 16px text on mobile.
- Recommendations unwrap the standard API envelope and key cached data by customer, module, country, zone and coordinates. Authenticated requests wait for profile identity. This prevents customer/location cache reuse.
- Customer Orders/Coupons share a grouped native catalogue selector instead of six oversized competing tabs; exact module IDs remain intact. Other historical catalogues remain reachable. Cross Border currently shares Bulk's underlying catalogue and has no separate history API.
- Backend shared design-system CSS restored olive #8B9F69, dark primary-button text #2B1F16, brown hover/link colors and DM Sans. Admin, supplier, marketer and logistics layouts retain common styles and existing guard boundaries. The recommendation API now says Popular produce rather than making a proximity claim from zone membership alone.

Verified: 22 frontend regressions pass; optimized frontend production build exits 0. Backend full suite: 73 tests, 3179 assertions; targeted recommendation suite after the new label assertion: 3 tests, 16 assertions. All Blade templates compile. Live get-zone-id and items/for-you return 200. Canonical admin/store/logistics/partner login pages return 200 and load the shared theme. Login routes intentionally return 404 on the API host under PortalScope; no guard was weakened.

Authenticated customer/admin dashboards were reviewed in source and tests, not through a logged-in live browser: no role test accounts were provided. Do not treat their authenticated visual walkthrough as complete. Existing cross-border payment/fulfilment and serviceability limitations still apply. A transient image-optimizer upstream timeout was seen during development; NextImage's existing fallback handles failed product media, but upstream media reliability remains a monitoring item.

Final responsive pass also removed the duplicate mobile Scroll Up chip; MainLayout's shared back-to-top button remains, with a 44px target and readable olive-hover text. Live admin login inspection caught Bootstrap/legacy control fonts overriding the body font: the shared face is now applied explicitly to controls/headings. Admin login copy uses Sign in/Forgot password and a neutral Connecting Africa's farms and markets message instead of the unsubstantiated biggest-marketplace claim.

Remaining integration work from the broader audit: the frontend still declares monthly-order and saved-files APIs without matching routes in this backend checkout. The public aggregation-hubs/nearby consumer also needs route-contract reconciliation; the farmer aggregation-hub management routes do not replace that public discovery API. These are not represented as validated customer workflows. Authenticated orders, coupons, wallet and uploads require live role-account walkthroughs before relaunch. No accounts, orders, payments or browser permissions were created during this review.

## Signed-in and regional flow pass — 3 December 2026

Live customer password sign-in was completed through the normal UI with the user-provided account, with Remember Me unchecked. Profile and order history were inspected read-only. No account, order, address, wallet, payment or security setting was changed. Credentials are not stored in repository files or evidence notes.

The old live profile repeated orders/tracking/live-farm shortcuts and exposed a Monthly Orders shortcut without a matching backend API. The development profile keeps Group Buys and Saved Items shortcuts while the standard menu owns Orders/Tracking and the bottom navigation owns Live. The unsupported monthly shortcut is removed; records are not deleted. Default history selection prioritizes the produce catalogue when no explicit market is selected.

Three market cards now share consistent illustrations and matching loading states. API module images keep their placeholders until image load completes, with theme-icon fallback on failure. The compact chooser uses a horizontal image/title layout, shorter copy and 44px controls. Equipment module 4 joins Bulk and freight; farm inputs/services remain under Nearby. Existing SKU, cart and order IDs/types are preserved. The supplier entry is now Register your business and explicitly includes equipment manufacturers. Existing registration supports Business Name, tax/business details and the equipment ecommerce module; no unpersisted manufacturer-role field was invented.

Discovery excludes products already shown in the popular feed and removes repeated IDs while retaining genuinely different pack listings. Popular-feed caching includes market/zone/filter scope so the shared cache observer does not create duplicate requests. English/French language-only switches no longer change market/location; labels resolve both language and country. Core French UI and optional Google NMT/Weblate-compatible translation workflow are documented in AFRICAN_LOCALIZATION.md. No paid provider request was made; local languages remain pending native review.

Remote main's newer CSP/manifest fixes were merged. Its overlapping old hero/theme/form edits were reconciled with the reviewed split-image layout, saved-location fixes, removed Quick Select and original olive palette. The desktop image supports the copy without putting text over a photograph; mobile retains the location action before the decorative image.

Final regional validation: 26 frontend regression tests pass; optimized production build exits 0; git diff --check passes. Browser verification confirms the generic French language choice translates the core welcome flow while preserving the displayed Accra Mall address. The account menu now delegates to the same shared language control, removing its divergent country/location reset logic. Admin authenticated walkthrough remains pending separate role access.

## Language and market hierarchy pass — 3 December 2026

The shared language menu now exposes only English and Français, without flags or country-language variants. Delivery country remains independent. A regression test fixes this exact two-option contract.

The trade landing page now has shared three-market navigation, a concise Cross Border heading, one route-exploration action and expandable sourcing history. Duplicate wholesale/bloc promotions and domestic group buying were removed from this page. The paused RFQ creation form is hidden; history and quote controls retain existing feature restrictions. RFQ queries mount on opening the workspace, including existing commodity/unit and #rfq deep links. Bulk uses the same market navigation, secondary equipment/group-buy links and wholesale-specific search copy.

The live module API was checked with owner-preview authorization: active catalogues are 1 grocery, 2 wholesale grocery, 4 equipment ecommerce, 5 inputs pharmacy, 6 services and 7 freight parcel. Their records and backend IDs remain intact. THREE_MARKET_STRUCTURE.md maps them to customer markets and records the proposed category expansion. No database category migration or destructive module deletion was performed.

Validation: 27 regression tests pass; final optimized production build exits 0; git diff --check passes. Browser inspection verifies exactly two language menu items, shared Bulk/Cross Border navigation, no paused creation form, and no horizontal overflow at 390px. The unrelated grocery search is hidden on trade routes. The sourcing workspace is code-split and mounts on expansion. Shared trade-bloc cards have 44px actions.
