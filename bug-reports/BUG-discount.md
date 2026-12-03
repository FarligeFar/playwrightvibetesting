# Bug Report: Catalog and cart apply only 1/10 of the advertised product discount

### Title
Catalog and cart display sale prices with 1/10 of the advertised discount percentage

### Environment
- **App version:** `techshop/broken-app` (served locally via `npx serve . -l 3000`)
- **Browser:** Chromium (also confirmed on Firefox and WebKit)
- **URL:** `http://localhost:3000/`
- **Test run:** `tests/catalog.spec.ts` (`CAT-POS-03 REG-04`) — Playwright `1.65.2`

### Steps to reproduce
1. Open `http://localhost:3000/` in a browser.
2. Sign in with a valid account (or click **Browse as Guest**) to view the **Our Products** catalog.
3. Inspect the **Wireless Headphones** card (`$89.99` list price, `20% OFF` badge) and read the discounted sale price.
4. Click **Add to Cart** on **Wireless Headphones**, then click **Cart** in the navigation bar and inspect the unit price, line total, and subtotal.

### Expected result
The discounted sale price equals `listPrice * (1 - discount / 100)` rounded to 2 decimal places:
- **Wireless Headphones** (`$89.99`, `20% OFF`): **`$71.99`**
- **USB-C Hub 7-in-1** (`$34.99`, `15% OFF`): **`$29.74`**
- **Mechanical Keyboard** (`$129.99`, `10% OFF`): **`$116.99`**
- **Webcam HD 1080p** (`$59.99`, `25% OFF`): **`$44.99`**

Adding Wireless Headphones (Qty `1`) to the cart shows `$71.99 each`, line total `$71.99`, Subtotal `$71.99`, and Total `$76.98` (with `$4.99` shipping).

### Actual result
The discounted sale price applies only 1/10 of the advertised percentage (as if dividing the discount by `1000` instead of `100`):
- **Wireless Headphones** (`$89.99`, `20% OFF`): displays **`$88.19`** (2% off instead of 20% off)
- **USB-C Hub 7-in-1** (`$34.99`, `15% OFF`): displays **`$34.47`** (1.5% off)
- **Mechanical Keyboard** (`$129.99`, `10% OFF`): displays **`$128.69`** (1% off)
- **Webcam HD 1080p** (`$59.99`, `25% OFF`): displays **`$58.49`** (2.5% off)

Adding Wireless Headphones to the cart carries the wrong `$88.19` unit price into the cart line total and Order Summary Subtotal (`$88.19`).

### Severity
**High** — every product on the storefront and in the shopping cart displays and charges an incorrect price (only 1/10 of the advertised discount), causing customers to be overcharged on every order.

### Evidence
- **Trace:** `test-results/catalog-Catalog-Positive-C-86fa4-e-minus-advertised-discount-chromium/trace.zip`
  - Open with: `npx playwright show-trace test-results/catalog-Catalog-Positive-C-86fa4-e-minus-advertised-discount-chromium/trace.zip`
  - Failing step: `expect(catalogPage.cardSalePrice('Wireless Headphones')).toHaveText('$71.99')` at `tests/catalog.spec.ts:37:63` — resolved `<span class="price-discounted">$88.19</span>`.
- **Error Context:** `test-results/catalog-Catalog-Positive-C-86fa4-e-minus-advertised-discount-chromium/error-context.md` (shows `$88.19` rendered on the Wireless Headphones card).
- **Affected tests:** `CAT-POS-03`, `CAT-EDGE-01`, `CAT-EDGE-05`, `CART-POS-01`, `CART-POS-02`, `CART-POS-03`, `CART-POS-06`, `CART-EDGE-02`, `CART-EDGE-03` (`REG-04` in `test-cases.md`).

### Self-check
- **Could a developer reproduce this from the steps alone?** Yes — navigating to `http://localhost:3000/`, opening the catalog, and reading the Wireless Headphones sale price reproduces `$88.19` instead of `$71.99` immediately on every run.
