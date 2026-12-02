# TechShop Exploration Notes

## Login

### Flows
1. Navigate to `http://localhost:3000/`.
2. Enter the email/username (e.g., `demo@techshop.com`) in the **Username** field.
3. Enter the password (e.g., `password123`) in the **Password** field.
4. Click the **Sign In** button.
5. The view switches in-place (URL remains `http://localhost:3000/`) to the **Our Products** catalog.

### Selectors
- **Username / Email field:** `page.getByRole('textbox', { name: 'Username' })` (or `page.getByLabel('Username')`; placeholder is `"Enter username"`).
- **Password field:** `page.getByLabel('Password')` (currently `type="text"`, so `page.getByRole('textbox', { name: 'Password' })` also matches, but `getByLabel` will remain valid once fixed to `type="password"`).
- **Sign-in button:** `page.getByRole('button', { name: 'Sign In' })`
- **Error message:** None found — no error element is rendered on empty or invalid submissions.

### Surprises
- **Password field is unmasked:**
  - *Did:* Typed `password123` (and `wrongpassword`) into the Password field and inspected the `<input>` element.
  - *Expected:* Input uses `type="password"` so characters are masked.
  - *Actual:* Input uses `type="text"` (with no `autocomplete` attribute), displaying the password in plain text.
- **Empty credentials are accepted:**
  - *Did:* Left both Username and Password empty and clicked **Sign In**.
  - *Expected:* Login blocked with a validation message; remain on the login form.
  - *Actual:* Login succeeded and switched to the **Our Products** view with no error.
- **Wrong password is accepted:**
  - *Did:* Entered `demo@techshop.com` and `wrongpassword`, then clicked **Sign In**.
  - *Expected:* Login rejected with an invalid-credentials error message; remain on the login form.
  - *Actual:* Login succeeded and switched to the **Our Products** view with no error.
- **No logged-in state or session indicator:**
  - *Did:* Logged in with valid credentials (`demo@techshop.com` / `password123`).
  - *Expected:* Navbar displays the signed-in user or a Sign Out option (and/or URL updates).
  - *Actual:* Navbar remains unchanged (`TechShop`, `Products`, `Cart 0`), URL stays `http://localhost:3000/`, and the page title remains `Untitled`.

## Catalog

### Flows
1. Log in (see Login) — the catalog ("Our Products") is shown in-place at `http://localhost:3000/`.
2. Review the 4 product cards: Wireless Headphones, USB-C Hub 7-in-1, Mechanical Keyboard, Webcam HD 1080p.
3. Each card shows name, description, original price, discounted price, discount badge, a **Qty** spinbutton and an **Add to Cart** button.

### Selectors
- **Heading:** `page.getByRole('heading', { name: 'Our Products' })`
- **Product name:** `page.getByText('Wireless Headphones')` (no heading role; cards have no test ids — scope by name text).
- **Product image:** `page.getByRole('img', { name: 'USB-C Hub' })` (Headphones image has empty `alt`, so it has no role-based locator).
- **Qty input (per card):** `page.getByRole('spinbutton')` — use `.nth(i)` or scope by card; no label.
- **Add to Cart:** `page.getByRole('button', { name: 'Add to Cart' })` — 4 matches, use `.nth(i)` or filter by card.
- **Nav links:** `page.getByText('Products')`, `page.getByText('Cart')` (plain divs, not links/buttons).

### Surprises
- **Discount math wrong:** shown sale price does not match badge. Headphones $89.99 / 20% OFF → $88.19 (expected $71.99); USB-C Hub $34.99 / 15% → $34.47 (expected $29.74); Keyboard $129.99 / 10% → $128.69 (expected $116.99); Webcam $59.99 / 25% → $58.49 (expected $44.99). Actual discount is ~1/10 of the badge.
- **Broken images:** Headphones image has empty `alt` and does not load; USB-C Hub image fails (HTTP 500 from `loremflickr.com`). Only Keyboard and Webcam load.
- **No stock status:** no in-stock / out-of-stock information is shown for any product.
- **Qty inputs have no limits:** `min`/`max` are not set on any spinbutton.
- **Page title:** `Untitled` on every view.
- **Navbar visible before login:** `TechShop`, `Products`, `Cart 0` are shown on the login screen.
- **Keyboard description is very long** (single long sentence) — possible layout/overflow check.
- **Console:** `/favicon.ico` returns 404.

## Cart

### Flows
1. From the catalog, click **Add to Cart** on a product (e.g. Wireless Headphones, then USB-C Hub). The navbar cart badge increments (0 → 2).
2. Click **Cart** in the navbar → "Shopping Cart" page with "Cart Items (2)", an "Order Summary" (Subtotal, Shipping, Total), **Proceed to Checkout** and **Continue Shopping**.
3. Change an item's quantity in its spinbutton (commit with Tab/blur).
4. Click **Remove** to delete an item; **Proceed to Checkout** to continue.

Baseline math (qty 1 each): $88.19 + $34.47 = Subtotal $122.66; Shipping $4.99; Total $127.65 (arithmetic is consistent for the displayed prices).

### Selectors
- **Add to Cart:** `page.getByRole('button', { name: 'Add to Cart' }).nth(i)`
- **Cart nav / badge:** `page.getByText('Cart')` (div, not a link); badge is the sibling text node with the count.
- **Cart heading:** `page.getByRole('heading', { name: 'Shopping Cart' })`, items: `page.getByRole('heading', { name: /Cart Items/ })`
- **Cart row:** `page.locator('#cart-item-1')` (id-based; only stable hook found). Quantity: `row.getByRole('spinbutton')` (no label).
- **Line total / unit price:** `page.getByText('$88.19 each')`, `page.getByText('$88.19', { exact: true })`
- **Remove:** `page.getByRole('button', { name: 'Remove' }).nth(i)`
- **Summary values:** `page.getByText('Subtotal')`, `page.getByText('Shipping')`, `page.getByText('Total', { exact: true })` — values are sibling divs, no labels/test ids.
- **Checkout:** `page.getByRole('button', { name: 'Proceed to Checkout' })`; `page.getByRole('button', { name: 'Continue Shopping' })`
- **Discount code field:** none exists.

### Surprises
- **Totals do not update when quantity changes:** set Headphones qty 1 → 3 (Tab to commit). Expected line total $264.57, Subtotal $299.04, Total $304.03. Actual: line total stays $88.19, Subtotal $122.66, Total $127.65. Only the navbar badge changed (2 → 4).
- **Quantity below 1 is accepted:** entered `0` and `-1`. Expected: rejected/clamped to 1 (or item removed). Actual: input keeps `0` / `-1`, badge becomes 1 / 0 (counts the negative quantity), totals unchanged. No min/max on the input.
- **Navbar badge and cart contents disagree:** badge shows 4/1/0 while "Cart Items (2)" and totals are unchanged.
- **No discount / promo code field:** nothing to apply a discount; could not test discount totals.
- **Unit prices carry the catalog discount bug:** cart uses $88.19 / $34.47 (see Catalog) instead of $71.99 / $29.74.
- **Page title** stays `Untitled`; navbar items are divs (not links/buttons), so no role-based locator.
- **Hidden catalog inputs remain in the DOM** while the cart is shown (6 spinbuttons on page) — unscoped `getByRole('spinbutton')` is ambiguous; scope to `#cart-item-N`.

## Checkout

> Note: the **Proceed to Checkout** button is dead (see Surprises), so the checkout form could only be reached by calling the app's own `showPage('checkout')` from the console. Everything below the form step was then driven through the normal UI.

### Flows
1. Add items → open **Cart** → click **Proceed to Checkout**. *(Expected: checkout page. Actual: nothing happens.)*
2. *(Workaround used for exploration only)* `showPage('checkout')` in the browser console opens the "Checkout" page.
3. Fill Shipping Information: First Name, Last Name, Address, City, ZIP Code.
4. Fill Contact Details: Email Address, Phone Number.
5. Fill Payment: Card Number, Expiry (MM/YY), CVV.
6. Click **Place Order** → confirmation view: "✓ Order Placed! Your order has been placed successfully." with a **Continue Shopping** button.

### Selectors
Labels are not associated with inputs (`getByLabel` will not work); the accessible name is the placeholder.
- **First / Last name:** `page.getByPlaceholder('John')`, `page.getByPlaceholder('Doe')`
- **Address:** `page.getByPlaceholder('123 Main Street')`
- **City / ZIP:** `page.getByPlaceholder('New York')`, `page.getByPlaceholder('10001')`
- **Email / Phone:** `page.getByPlaceholder('john@example.com')`, `page.getByPlaceholder('555-0100')`
- **Card number:** `page.getByPlaceholder('1234 5678 9012 3456')`
- **Expiry / CVV:** `page.getByPlaceholder('MM/YY')`, `page.getByPlaceholder('123', { exact: true })`
- **Place Order:** `page.getByRole('button', { name: 'Place Order' })`
- **Headings:** `page.getByRole('heading', { name: 'Checkout' })`, `page.getByRole('heading', { name: 'Shipping Information' })`, `page.getByRole('heading', { name: 'Payment' })`
- **Confirmation:** `page.getByText('Order Placed!')`, `page.getByText('Your order has been placed successfully.')`, `page.getByRole('button', { name: 'Continue Shopping' })`
- **Proceed to Checkout (cart):** `page.getByRole('button', { name: 'Proceed to Checkout' })`
- **Error messages:** none exist.

### Surprises
- **Proceed to Checkout does nothing:** clicked it in the cart with 2 items. Expected: navigate to the Checkout form. Actual: no change, no error (handler `proceedToCheckoutBuggy()` just returns `false`).
- **Order Summary is empty:** on the checkout page it shows "Nothing to show here." instead of items, subtotal, shipping and total (`renderCheckoutSummary()` is empty).
- **No card validation:** entered Card Number `abcd`, Expiry `13/20` (invalid month and in the past), CVV `1`. Expected: validation errors and order blocked. Actual: **Order Placed!** — no error shown.
- **No required-field validation:** all shipping and contact fields were left blank and the order was still placed.
- **No format/length handling:** Expiry and CVV have no masking, `maxlength` or type restriction; the card number accepts letters.
- **Confirmation has no order details:** no order number, items or total.
- **Cart not cleared after order:** navbar badge still shows `2` on the confirmation page.
- **Page title** is still `Untitled`; navbar is shown on every page, including before login.
