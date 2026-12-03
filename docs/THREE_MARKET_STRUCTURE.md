# Three-market structure and trade layout

The customer sees Nearby Market, Bulk and Cross Border. These are buying contexts, not product categories. Do not delete catalogue records or module IDs: supplier listings, carts, orders and fulfilment rules still reference them.

| Existing catalogue | Customer destination | Category direction |
| --- | --- | --- |
| Fresh produce (1) | Nearby Market | Vegetables, fruit, grains, roots and tubers |
| Wholesale (2) | Bulk | Same commodity taxonomy; distinguish pack size, minimum quantity and price tiers |
| Equipment (4) | Bulk → Farm equipment | Machinery, irrigation, tools, processing and storage |
| Farm inputs (5) | Nearby Market → Inputs & services | Seeds, soil and crop inputs |
| Agricultural services (6) | Nearby Market → Inputs & services | Advisory, labour and farm services |
| Freight / parcel (7) | Bulk → Equipment & logistics | Preserve the separate booking flow; freight is a service, not a commodity |
| Cross-border trade | Cross Border → Routes / Sourcing requests | Commodity taxonomy plus origin, destination and compliance attributes |

Category names above are a proposed managed taxonomy, not newly inserted database rows. Increasing categories requires auditing existing admin categories, mapping listings and suppliers, preserving IDs/redirects and checking filters against the API before publishing. Do not copy the same SKU into multiple modules to simulate consolidation. Availability in a cross-border context requires real serviceability and compliance checks, not just a category label.

The trade landing page previously repeated domestic wholesale and trade-bloc actions, mixed domestic group buying into international sourcing, and exposed a disabled long form. The revised page uses the shared market navigation, a short heading, one route-exploration action and an expandable sourcing workspace. RFQ data mounts only when opened; commodity/unit and #rfq deep links still open it. Paused RFQ creation is hidden while request history remains accessible. Backend feature restrictions remain unchanged.

Bulk keeps the shared product/catalogue layout. Equipment and group buys are secondary links. Grocery-only search copy is replaced with context-specific produce copy. Main navigation stays Home / Shop / Live / Profile.

Language preferences contain only English and Français. Country, currency and delivery context are independent and preserved on language changes. No flag or country-language entries remain in the shared menu.

Reference patterns reviewed: Faire's category-led catalogue and separate supplier filters (https://www.faire.com/discover/all-categories, https://www.faire.com/suppliers/All%20Brands), and Alibaba's separate buyer request / supplier quote workflow (https://seller.alibaba.com/rfq?tracelog=homepage). These inform the hierarchy; they do not validate Aduanefie's payment, fulfilment or supplier protections.

A future backend consolidation should separate market context (nearby / bulk / cross-border), product category, listing type (produce / equipment / input / service), supplier capabilities and fulfilment method. Migrate with an old-module-to-new-context mapping, backfill and validate catalogue counts, retain legacy foreign keys on historical orders, redirect old links and retire old admin choices only after cart/checkout/reporting checks pass. Grouping the UI is completed here; that database migration is not implied or executed.

Suggested category expansion should follow real inventory. Bulk quantities and international eligibility are attributes/filter rules, not duplicate categories. Establish one commodity hierarchy (vegetables, fruit, grains/pulses, roots/tubers, livestock products and processed agricultural goods), with separate equipment/input/service branches. Check regulated goods and actual fulfilment support before making any new branch selectable.
