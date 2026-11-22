# KRUN THUA Storefront — Mobile Pass (2026-11-23)

## Scope
Focused on the customer-facing storefront (`index.html`) only, per user direction. Backoffice files and the live Supabase schema/data were not changed.

## Changes
- Added a final, consolidated iPhone-focused responsive override for the storefront header, navigation, hero, product scene, trust row, search/sort controls, product cards, cart panel/drawer, demo notice, FAQ, footer and mascot widget.
- Kept the existing cream/brown brand direction, IBM Plex font stack, product photography and three-flavour hero scene.
- Reduced vertical hero footprint on narrow screens while retaining the three product jars and centered brand message.
- Reworked mobile header into a compact two-row layout: brand/account/cart on the first row and four navigation links on the second.
- Product listing becomes a readable single-column horizontal card layout on screens <=430px; tablets retain a two-column grid.
- Added iPhone safe-area spacing for the footer and cart drawer.
- Preserved existing product loading and order flows; no storefront API or checkout logic was modified.

## Supabase read-only verification
Project: `root-roast-inventory` (`gbfmbdjbhzlzcvkdmpwn`), status `ACTIVE_HEALTHY`.
The storefront calls `storefront-api` action `products`, which calls `public.get_storefront_products()`; this returns active products and availability derived from non-expired inventory lots minus reserved allocations.

Read-only current result:
- เนยถั่วช็อกโกแลต 250 กรัม — 159 THB — 12 available
- เนยถั่วพิสตาชีโอ 250 กรัม — 209 THB — 9 available
- เนยถั่วสูตรหยาบ 250 กรัม — 129 THB — 0 available

The original/crunchy flavour will therefore correctly appear out of stock until stock is received. This pass did not change stock, products, prices, policies, functions or migrations.

## Validation
- HTML parsed successfully.
- No duplicate element IDs found.
- No missing local asset references found.
- CSS parser reported no errors.
- All inline JavaScript blocks passed `node --check`.
- External project scripts passed `node --check`.
- ZIP integrity checked after packaging.

## Limitations
A local Playwright visual pass was attempted, but the environment blocked localhost navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`). Therefore no claim is made that a real iPhone/browser visual test passed. Vercel was not deployed and no Supabase changes were made.
