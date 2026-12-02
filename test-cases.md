# TechShop Test Cases

Designed per `skills/test-case-design.md`, from `exploration-notes.md` (Login, Catalog, Cart, Checkout).
App under test: `http://localhost:3000/` (`techshop/broken-app`).

**Expected results describe the CORRECT behaviour.** Cases marked in the regression tables are expected to fail on the current broken build.

## Conventions

**Case ID:** `<FEATURE>-<POS|NEG|EDGE>-<NN>`. Features: `LOGIN`, `CAT`, `CART`, `CHK`.

**Shared preconditions**

| Code | State |
|---|---|
| **P0** | Fresh load of `http://localhost:3000/`, signed out, login page shown. |
| **P1** | Signed in with `TEST_EMAIL` / `TEST_PASSWORD`. "Our Products" catalog shown. Cart empty. |
| **P2** | P1, plus Wireless Headphones ×1 in the cart. Cart page open. |
| **P3** | P1, plus Wireless Headphones ×1 and USB-C Hub 7-in-1 ×1 in the cart. Cart page open. |
| **P4** | P2, with the Checkout page open (valid shipping, contact and card data is the "valid order data" below). |

**Reference prices (correct values = list price × (1 − discount))**

| Product | List | Discount | Correct sale price | Currently shown |
|---|---|---|---|---|
| Wireless Headphones | $89.99 | 20% | **$71.99** | $88.19 |
| USB-C Hub 7-in-1 | $34.99 | 15% | **$29.74** | $34.47 |
| Mechanical Keyboard | $129.99 | 10% | **$116.99** | $128.69 |
| Webcam HD 1080p | $59.99 | 25% | **$44.99** | $58.49 |

Shipping is assumed to be a flat **$4.99** (the only value observed). Total = Subtotal + Shipping.

**Valid order data (checkout):** First Name `John`, Last Name `Doe`, Address `123 Main Street`, City `New York`, ZIP `10001`, Email `john@example.com`, Phone `555-0100`, Card `4111 1111 1111 1111`, Expiry `12/30`, CVV `123`.

---

# 1. Login

Source: `## Login`.

## Positive

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| LOGIN-POS-01 | Login succeeds with valid demo credentials | P0 | 1. Enter `demo@techshop.com` in **Username**.<br>2. Enter `password123` in **Password**.<br>3. Click **Sign In**. | The "Our Products" catalog is shown and the login form is no longer visible. |
| LOGIN-POS-02 | Login succeeds with the alternate admin account | P0 | 1. Enter `admin` in **Username**.<br>2. Enter `password123` in **Password**.<br>3. Click **Sign In**. | The "Our Products" catalog is shown. |
| LOGIN-POS-03 | Login shows a signed-in state after success | P0 | 1. Log in with `demo@techshop.com` / `password123`. | The navbar shows the signed-in user or a Sign Out control. |
| LOGIN-POS-04 | Login page shows all expected controls | P0 | 1. Open the page. | "Welcome back" heading, **Username**, **Password**, **Sign In** and **Browse as Guest** are shown. |
| LOGIN-POS-05 | Guest browsing opens the catalog without credentials | P0 | 1. Click **Browse as Guest**. | The "Our Products" catalog is shown. |

## Negative

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| LOGIN-NEG-01 | Login rejects empty username and password | P0 | 1. Leave both fields empty.<br>2. Click **Sign In**. | Login is blocked, a validation message is shown, and the login form stays visible. |
| LOGIN-NEG-02 | Login rejects empty password | P0 | 1. Enter `demo@techshop.com` in **Username**.<br>2. Leave **Password** empty.<br>3. Click **Sign In**. | Login is blocked with a "password required" message. |
| LOGIN-NEG-03 | Login rejects empty username | P0 | 1. Leave **Username** empty.<br>2. Enter `password123`.<br>3. Click **Sign In**. | Login is blocked with a "username required" message. |
| LOGIN-NEG-04 | Login rejects a wrong password | P0 | 1. Enter `demo@techshop.com`.<br>2. Enter `wrongpassword`.<br>3. Click **Sign In**. | Login is rejected with an "invalid credentials" message and the form stays visible. |
| LOGIN-NEG-05 | Login rejects an unknown username | P0 | 1. Enter `nobody@techshop.com`.<br>2. Enter `password123`.<br>3. Click **Sign In**. | Login is rejected with an "invalid credentials" message. |
| LOGIN-NEG-06 | Login rejects a valid password with the wrong username | P0 | 1. Enter `hacker`.<br>2. Enter `password123`.<br>3. Click **Sign In**. | Login is rejected with an "invalid credentials" message. |
| LOGIN-NEG-07 | Login rejects whitespace-only credentials | P0 | 1. Enter three spaces in **Username**.<br>2. Enter three spaces in **Password**.<br>3. Click **Sign In**. | Login is blocked with a validation message. |
| LOGIN-NEG-08 | Login rejects a wrong-case password | P0 | 1. Enter `demo@techshop.com`.<br>2. Enter `PASSWORD123`.<br>3. Click **Sign In**. | Login is rejected, because the password is case-sensitive. |

## Edge

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| LOGIN-EDGE-01 | Password field masks typed characters | P0 | 1. Type `password123` into **Password**.<br>2. Inspect the input. | The input is `type="password"` and the characters are masked. |
| LOGIN-EDGE-02 | Login rejects a password one character short | P0 | 1. Enter `demo@techshop.com`.<br>2. Enter `password12`.<br>3. Click **Sign In**. | Login is rejected. |
| LOGIN-EDGE-03 | Login trims or rejects surrounding spaces in the username | P0 | 1. Enter ` demo@techshop.com ` (leading and trailing space).<br>2. Enter `password123`.<br>3. Click **Sign In**. | Behaviour is consistent: either the input is trimmed and accepted, or it is rejected with a message. *(Rule to be decided.)* |
| LOGIN-EDGE-04 | Login handles a very long username without breaking | P0 | 1. Enter 500 characters in **Username**.<br>2. Enter `password123`.<br>3. Click **Sign In**. | Login is rejected or the length is limited, and the layout does not break. *(Limit to be decided.)* |
| LOGIN-EDGE-05 | Login treats special characters as plain text | P0 | 1. Enter `' OR 1=1 --` in **Username**.<br>2. Enter `' OR 1=1 --` in **Password**.<br>3. Click **Sign In**. | Login is rejected, and no script or markup is executed. |
| LOGIN-EDGE-06 | Login page has a descriptive page title | P0 | 1. Open the page.<br>2. Read the document title. | The title is descriptive, e.g. "TechShop – Sign In", not `Untitled`. |
| LOGIN-EDGE-07 | Navbar hides protected items before login | P0 | 1. Open the page without logging in.<br>2. Inspect the navbar. | The navbar shows no `Cart` or other signed-in-only items. |
| LOGIN-EDGE-08 | Login can be submitted with the Enter key | P0 | 1. Enter valid credentials.<br>2. Press Enter in **Password**. | The form submits the same way as clicking **Sign In**. |

## Regression candidates (known bugs)

| ID | Bug | Source Surprise | Covered by |
|---|---|---|---|
| LOGIN-REG-01 `[KNOWN BUG]` | Login accepts empty credentials. | Empty credentials are accepted | NEG-01, 02, 03 |
| LOGIN-REG-02 `[KNOWN BUG]` | Login accepts wrong credentials. | Wrong password is accepted | NEG-04 to 08, EDGE-02, EDGE-05 |
| LOGIN-REG-03 `[KNOWN BUG]` | Password field is `type="text"`, shown in plain text. | Password field is unmasked | EDGE-01 |
| LOGIN-REG-04 `[KNOWN BUG]` | No signed-in state is shown after login. | No logged-in state or session indicator | POS-03 |
| LOGIN-REG-05 `[KNOWN BUG]` | Page title is `Untitled`. | Page title | EDGE-06 |
| LOGIN-REG-06 `[KNOWN BUG]` | Navbar (incl. Cart) is visible before login. | Navbar visible before login | EDGE-07 |
| LOGIN-REG-07 `[KNOWN BUG]` | Enter does not submit the login form. | Found while automating (not yet in notes) | EDGE-08 |

---

# 2. Catalog / product listing

Source: `## Catalog`.

## Positive

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CAT-POS-01 | Catalog lists all four products after login | P1 | 1. Read the "Our Products" page. | Four cards are shown: Wireless Headphones, USB-C Hub 7-in-1, Mechanical Keyboard, Webcam HD 1080p, under the heading "Our Products" and the text "Discover the latest tech gadgets at great prices". |
| CAT-POS-02 | Each product card shows its full details | P1 | 1. For each of the four cards, read name, description, prices, badge, **Qty** and button. | Every card shows name, description, list price, sale price, discount badge, a **Qty** field defaulting to 1, and an **Add to Cart** button. |
| CAT-POS-03 | Sale price equals list price minus the advertised discount | P1 | 1. Read list price, badge and sale price on each card. | Headphones $89.99 / 20% → $71.99; USB-C Hub $34.99 / 15% → $29.74; Keyboard $129.99 / 10% → $116.99; Webcam $59.99 / 25% → $44.99. |
| CAT-POS-04 | Product images load with meaningful alt text | P1 | 1. Inspect each product image. | Every image loads (non-zero width) and has a non-empty `alt` naming the product. |
| CAT-POS-05 | Add to Cart adds the chosen product once | P1 | 1. On the Wireless Headphones card, leave **Qty** at 1.<br>2. Click **Add to Cart**. | The cart badge shows 1 and the cart contains Wireless Headphones ×1. |
| CAT-POS-06 | Add to Cart with quantity 3 adds three units | P1 | 1. Set the Webcam HD 1080p **Qty** to 3.<br>2. Click **Add to Cart**. | The cart badge shows 3 and the cart contains Webcam HD 1080p ×3. |
| CAT-POS-07 | Products link returns to the catalog | P2 | 1. Click **Products** in the navbar. | The "Our Products" catalog is shown and the cart contents are preserved. |
| CAT-POS-08 | Every product shows a stock status | P1 | 1. Read each product card. | Each card shows a stock status (e.g. "In stock"). |

## Negative

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CAT-NEG-01 | Add to Cart rejects quantity 0 | P1 | 1. Set a **Qty** to `0`.<br>2. Click **Add to Cart**. | Nothing is added, the cart badge stays 0 and a validation message is shown. |
| CAT-NEG-02 | Add to Cart rejects a negative quantity | P1 | 1. Set a **Qty** to `-1`.<br>2. Click **Add to Cart**. | Nothing is added, the cart badge stays 0 and a validation message is shown. |
| CAT-NEG-03 | Add to Cart rejects an empty quantity | P1 | 1. Clear a **Qty** field.<br>2. Click **Add to Cart**. | Nothing is added and a validation message is shown. |
| CAT-NEG-04 | Add to Cart rejects a decimal quantity | P1 | 1. Set a **Qty** to `1.5`.<br>2. Click **Add to Cart**. | Nothing is added (or quantity is rejected) and a validation message is shown. |
| CAT-NEG-05 | A failed product image degrades gracefully | P1 | 1. Load the catalog while the USB-C Hub image request returns HTTP 500 (as observed). | A fallback image or the alt text is shown, the card layout is intact, and the card is still usable. |
| CAT-NEG-06 | Add to Cart rejects non-numeric or scientific-notation quantity | P1 | 1. Enter `1e2` (or `abc`) in a **Qty** field.<br>2. Click **Add to Cart**. | Input is blocked or rejected, nothing is added, and a validation message is shown. |

## Edge

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CAT-EDGE-01 | Quantity 1 (the minimum) is accepted | P1 | 1. Leave **Qty** at 1.<br>2. Click **Add to Cart** on the Mechanical Keyboard. | The cart contains Mechanical Keyboard ×1 at $116.99. |
| CAT-EDGE-02 | Quantity field enforces a minimum of 1 | P1 | 1. Inspect any **Qty** spinbutton. | The input has `min="1"`, so values below 1 can't be stepped to or submitted. |
| CAT-EDGE-03 | A very long description does not break the card layout | P1 | 1. View the Mechanical Keyboard card (long description). | The text wraps or truncates within the card and does not overflow or overlap other elements. |
| CAT-EDGE-04 | Every price is shown with two decimals and a currency symbol | P1 | 1. Read all list and sale prices. | Each price matches `$NN.NN`. |
| CAT-EDGE-05 | Discounted prices round to the cent | P1 | 1. Read the four sale prices. | $71.992 → $71.99, $29.7415 → $29.74, $116.991 → $116.99, $44.9925 → $44.99. |
| CAT-EDGE-06 | Catalog page has a descriptive title | P1 | 1. Read the document title. | The title is descriptive (e.g. "TechShop – Products"), not `Untitled`. |
| CAT-EDGE-07 | Catalog loads without console or network errors | P1 | 1. Load the catalog.<br>2. Watch console and network. | No errors: `/favicon.ico` returns 200 and every image request succeeds. |
| CAT-EDGE-08 | Adding a very large quantity is capped or handled cleanly | P1 | 1. Set a **Qty** to `999`.<br>2. Click **Add to Cart**. | Either 999 units are added with correct totals or a clear max-quantity limit is enforced; layout stays intact. |

## Regression candidates (known bugs)

| ID | Bug | Source Surprise | Covered by |
|---|---|---|---|
| CAT-REG-01 `[KNOWN BUG]` | Sale price divides discount by 1000 instead of 100 (~1/10 of advertised discount). | Discount math wrong | POS-03, EDGE-05 |
| CAT-REG-02 `[KNOWN BUG]` | Headphones image has empty `alt` and doesn't load; USB-C Hub image returns 500. | Broken images | POS-04, NEG-05 |
| CAT-REG-03 `[KNOWN BUG]` | No stock status on any product. | No stock status | POS-08 |
| CAT-REG-04 `[KNOWN BUG]` | Qty inputs have no `min`/`max`, so invalid quantities are accepted. | Qty inputs have no limits | NEG-01 to 04, EDGE-02 |
| CAT-REG-05 `[KNOWN BUG]` | Page title is `Untitled`. | Page title | EDGE-06 |
| CAT-REG-06 `[KNOWN BUG]` | `/favicon.ico` returns 404 and an image returns 500. | Console errors | EDGE-07 |

---

# 3. Cart (quantities, discount, totals)

Source: `## Cart`.

## Positive

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CART-POS-01 | Cart shows an added product with its details | P1 | 1. Click **Add to Cart** on Wireless Headphones.<br>2. Click **Cart**. | "Shopping Cart" shows "Cart Items (1)" with Wireless Headphones, `$71.99 each`, quantity 1, line total $71.99. The badge shows 1. |
| CART-POS-02 | Two different products are listed and summed | P1 | 1. Add Wireless Headphones.<br>2. Add USB-C Hub 7-in-1.<br>3. Open **Cart**. | "Cart Items (2)". Subtotal $101.73 ($71.99 + $29.74), Shipping $4.99, Total $106.72. |
| CART-POS-03 | Cart unit price matches the catalog sale price | P1 | 1. Add Wireless Headphones.<br>2. Open **Cart**. | The cart's unit price equals the catalog sale price ($71.99). |
| CART-POS-04 | Increasing quantity updates line total, subtotal, total and badge | P2 | 1. Set the Headphones quantity to 3.<br>2. Press Tab to commit. | Line total $215.97, Subtotal $215.97, Shipping $4.99, Total $220.96, badge 3. |
| CART-POS-05 | Decreasing quantity updates the totals | P2, qty already 3 | 1. Set the Headphones quantity to 2.<br>2. Press Tab. | Line total $143.98, Subtotal $143.98, Total $148.97, badge 2. |
| CART-POS-06 | Total equals subtotal plus shipping | P3 | 1. Read Subtotal, Shipping, Total. | Total = Subtotal + $4.99 ($101.73 + $4.99 = $106.72). |
| CART-POS-07 | Remove deletes the item and updates everything | P3 | 1. Click **Remove** on USB-C Hub 7-in-1. | "Cart Items (1)", Subtotal $71.99, Total $76.98, badge 1, hub row gone. |
| CART-POS-08 | Continue Shopping returns to the catalog and keeps the cart | P3 | 1. Click **Continue Shopping**. | The catalog is shown and the badge still shows 2. |
| CART-POS-09 | "Cart Items" count matches the number of rows | P3 | 1. Read the "Cart Items (N)" heading and count rows. | N equals the number of rows (2). |

## Negative

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CART-NEG-01 | Cart rejects quantity 0 | P2 | 1. Set the Headphones quantity to `0`.<br>2. Press Tab. | The value is rejected and reverts to 1 (or the item is removed with confirmation). Subtotal and badge stay consistent. *(Rule to confirm.)* |
| CART-NEG-02 | Cart rejects a negative quantity | P2 | 1. Set the quantity to `-1`.<br>2. Press Tab. | The value is rejected and reverts to 1. Totals never go negative and the badge never counts a negative. |
| CART-NEG-03 | Cart rejects an empty quantity | P2 | 1. Clear the quantity field.<br>2. Press Tab. | The value is rejected and reverts to the last valid quantity. |
| CART-NEG-04 | Cart rejects a decimal quantity | P2 | 1. Set the quantity to `1.5`.<br>2. Press Tab. | The value is rejected, or rounded to a whole number with the totals matching. |
| CART-NEG-05 | Proceed to Checkout is blocked on an empty cart | P1, open **Cart** with no items | 1. Click **Proceed to Checkout** (if shown). | Checkout is not opened. The button is disabled or a message says the cart is empty. |
| CART-NEG-06 | Cart rejects non-numeric or scientific-notation quantity | P2 | 1. Enter `1e2` (or `abc`) in the quantity field.<br>2. Press Tab. | The value is rejected and reverts to the last valid quantity; totals stay unchanged. |

## Edge

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CART-EDGE-01 | Quantity returns to 1 after being raised and lowered | P2 | 1. Set quantity to 2, Tab.<br>2. Set quantity to 1, Tab. | Totals return to Subtotal $71.99, Total $76.98, badge 1. |
| CART-EDGE-02 | Adding the same product twice merges into one row | P1 | 1. Click **Add to Cart** on Webcam HD 1080p twice.<br>2. Open **Cart**. | One Webcam row with quantity 2, line total $89.98, badge 2. |
| CART-EDGE-03 | Totals round to the cent | P1 | 1. Add USB-C Hub with quantity 3.<br>2. Open **Cart**. | Line total $89.22 (3 × $29.74), Total $94.21. |
| CART-EDGE-04 | Badge equals the sum of all quantities | P3 | 1. Set Headphones to 2 and USB-C Hub to 3. | Badge shows 5, and matches the totals. |
| CART-EDGE-05 | A very large quantity keeps correct arithmetic and layout | P2 | 1. Set Headphones quantity to 999.<br>2. Press Tab. | Line total $71,918.01, Total $71,923.00 (or a clear maximum-quantity message). Layout intact. *(Maximum to be decided.)* |
| CART-EDGE-06 | Removing the last item shows an empty-cart state | P2 | 1. Click **Remove**. | An empty-cart message is shown, the badge shows 0, and Proceed to Checkout is not usable. *(Wording to be decided.)* |
| CART-EDGE-07 | Cart page has a descriptive title | P2 | 1. Read the document title. | The title is descriptive (e.g. "TechShop – Cart"), not `Untitled`. |
| CART-EDGE-08 | Removing an item with quantity greater than 1 updates badge by full quantity | P3, Headphones qty set to 3, USB-C Hub qty 1 | 1. Click **Remove** on Wireless Headphones. | Badge drops from 4 to 1 (not 3); "Cart Items (1)", Subtotal $29.74, Total $34.73. |
| CART-EDGE-09 | Cart contents and badge survive navigation between Products and Cart | P3 | 1. Click **Products** in the navbar.<br>2. Click **Cart** in the navbar. | Both items, their quantities, and the badge count `2` are preserved. |

## Regression candidates (known bugs)

| ID | Bug | Source Surprise | Covered by |
|---|---|---|---|
| CART-REG-01 `[KNOWN BUG]` | Totals don't update when quantity changes. | Totals do not update when quantity changes | POS-04, POS-05, EDGE-01, EDGE-03, EDGE-05 |
| CART-REG-02 `[KNOWN BUG]` | Quantities below 1 are accepted. | Quantity below 1 is accepted | NEG-01 to 04 |
| CART-REG-03 `[KNOWN BUG]` | Badge and cart contents disagree. | Navbar badge and cart contents disagree | POS-04, EDGE-04 |
| CART-REG-04 `[KNOWN BUG]` | Cart uses wrong sale prices ($88.19, $34.47). | Unit prices carry the catalog discount bug | POS-02, POS-03, POS-06 |
| CART-REG-05 `[KNOWN BUG]` | Page title is `Untitled`. | Page title | EDGE-07 |

---

# 4. Checkout (card validation, submission, confirmation)

Source: `## Checkout`.

> **Automation note:** **Proceed to Checkout** is dead today, so every case after CHK-POS-01 can only reach the form through `showPage('checkout')` until that bug is fixed. Preconditions "P4" assume the page is opened.

## Positive

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CHK-POS-01 | Proceed to Checkout opens the checkout page | P2 | 1. Click **Proceed to Checkout**. | The "Checkout" page is shown with Shipping Information, Contact Details and Payment sections. |
| CHK-POS-02 | Checkout form shows every field with a linked label | P4 | 1. Read the form. | The form shows First Name, Last Name, Address, City, ZIP Code, Email Address, Phone Number, Card Number, Expiry, CVV and **Place Order**. Each input is reachable by its label. |
| CHK-POS-03 | Order summary matches the cart | P4 | 1. Read "Order Summary". | It lists Wireless Headphones ×1 and shows Subtotal $71.99, Shipping $4.99, Total $76.98. |
| CHK-POS-04 | Valid order data places the order | P4 | 1. Enter the valid order data.<br>2. Click **Place Order**. | The confirmation "Order Placed! Your order has been placed successfully." is shown. |
| CHK-POS-05 | Confirmation shows the order details | P4 | 1. Place the order with valid data. | The confirmation shows an order number, the items and the total ($76.98). |
| CHK-POS-06 | Cart is emptied after the order | P4 | 1. Place the order with valid data. | The navbar badge shows 0 and the cart is empty. |
| CHK-POS-07 | Continue Shopping on the confirmation returns to the catalog | P4 | 1. Place an order.<br>2. Click **Continue Shopping**. | The "Our Products" catalog is shown. |

## Negative

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CHK-NEG-01 | Checkout rejects an entirely empty form | P4 | 1. Leave all fields empty.<br>2. Click **Place Order**. | The order is blocked and every required field is flagged. |
| CHK-NEG-02 | Checkout rejects an empty required shipping field | P4 | 1. Enter valid data but leave **Address** empty.<br>2. Click **Place Order**. | The order is blocked with an "address required" message. |
| CHK-NEG-03 | Checkout rejects an invalid email | P4 | 1. Enter valid data with Email `john@`.<br>2. Click **Place Order**. | The order is blocked with an "invalid email" message. |
| CHK-NEG-04 | Checkout rejects a phone number containing letters | P4 | 1. Enter valid data with Phone `abc-defg`.<br>2. Click **Place Order**. | The order is blocked with an "invalid phone" message. |
| CHK-NEG-05 | Checkout rejects an empty card number | P4 | 1. Enter valid data but empty **Card Number**.<br>2. Click **Place Order**. | The order is blocked with a "card number required" message. |
| CHK-NEG-06 | Checkout rejects a card number with letters | P4 | 1. Enter valid data with Card Number `abcd efgh ijkl mnop`.<br>2. Click **Place Order**. | The order is blocked with an "invalid card number" message. |
| CHK-NEG-07 | Checkout rejects a too-short card number | P4 | 1. Enter valid data with Card Number `4111`.<br>2. Click **Place Order**. | The order is blocked with an "invalid card number" message. |
| CHK-NEG-08 | Checkout rejects a card number that fails the checksum | P4 | 1. Enter valid data with Card Number `4111 1111 1111 1112`.<br>2. Click **Place Order**. | The order is blocked with an "invalid card number" message. |
| CHK-NEG-09 | Checkout rejects an empty expiry | P4 | 1. Enter valid data but empty **Expiry**.<br>2. Click **Place Order**. | The order is blocked with an "expiry required" message. |
| CHK-NEG-10 | Checkout rejects an expiry with month 13 | P4 | 1. Enter valid data with Expiry `13/30`.<br>2. Click **Place Order**. | The order is blocked with an "invalid expiry" message. |
| CHK-NEG-11 | Checkout rejects a past expiry date | P4 | 1. Enter valid data with Expiry `01/20`.<br>2. Click **Place Order**. | The order is blocked with an "expired card" message. |
| CHK-NEG-12 | Checkout rejects an expiry in the wrong format | P4 | 1. Enter valid data with Expiry `1230`.<br>2. Click **Place Order**. | The order is blocked with a "use MM/YY" message. |
| CHK-NEG-13 | Checkout rejects an empty CVV | P4 | 1. Enter valid data but empty **CVV**.<br>2. Click **Place Order**. | The order is blocked with a "CVV required" message. |
| CHK-NEG-14 | Checkout rejects a CVV with letters or symbols | P4 | 1. Enter valid data with CVV `abc` (then `!@#`).<br>2. Click **Place Order**. | The order is blocked with an "invalid CVV" message. |
| CHK-NEG-15 | Checkout rejects a CVV that is too short | P4 | 1. Enter valid data with CVV `1` (then `12`).<br>2. Click **Place Order**. | The order is blocked with an "invalid CVV" message. |
| CHK-NEG-16 | Checkout cannot place an order with an empty cart | P1, open the Checkout page with an empty cart | 1. Enter valid data.<br>2. Click **Place Order**. | The order is blocked with a "cart is empty" message. |
| CHK-NEG-17 | Checkout rejects an invalid or too-short ZIP Code | P4 | 1. Enter valid data with **ZIP Code** `abcde` (then `100`).<br>2. Click **Place Order**. | The order is blocked with an "invalid ZIP code" message. |
| CHK-NEG-18 | Checkout rejects empty First Name, Last Name, or City | P4 | 1. Enter valid data but leave **First Name**, **Last Name**, or **City** empty.<br>2. Click **Place Order**. | The order is blocked and the missing required field(s) are flagged. |

## Edge

| ID | Title | Preconditions | Steps | Expected result |
|---|---|---|---|---|
| CHK-EDGE-01 | Card expiring this month is accepted | P4 | 1. Enter valid data with Expiry set to the current `MM/YY` of the test run (e.g. `12/26`).<br>2. Click **Place Order**. | The order is placed, because the card is valid until the end of the month. |
| CHK-EDGE-02 | Card that expired last month is rejected | P4 | 1. Enter valid data with Expiry set to last month's `MM/YY` (e.g. `11/26`).<br>2. Click **Place Order**. | The order is blocked with an "expired card" message. |
| CHK-EDGE-03 | Expiry months 01 and 12 are accepted | P4 | 1. Enter valid data with Expiry `01/30`; place an order.<br>2. Repeat with Expiry `12/30`. | Both orders are placed. |
| CHK-EDGE-04 | Expiry month 00 is rejected | P4 | 1. Enter valid data with Expiry `00/30`.<br>2. Click **Place Order**. | The order is blocked with an "invalid expiry" message. |
| CHK-EDGE-05 | A 4-digit CVV is rejected for a Visa test card | P4 | 1. Enter valid data with CVV `1234`.<br>2. Click **Place Order**. | The order is blocked with an "invalid CVV" message. *(Rule to confirm: Amex uses 4 digits.)* |
| CHK-EDGE-06 | A 17-digit card number is rejected | P4 | 1. Enter valid data with Card Number `4111 1111 1111 1111 1`.<br>2. Click **Place Order**. | The order is blocked with an "invalid card number" message. |
| CHK-EDGE-07 | Card number with spaces (as in the placeholder) is accepted | P4 | 1. Enter valid data with Card Number `4111 1111 1111 1111`.<br>2. Click **Place Order**. | The order is placed. |
| CHK-EDGE-08 | Names with an apostrophe or hyphen are accepted | P4 | 1. Enter valid data with First `Mary-Jane`, Last `O'Brien`.<br>2. Click **Place Order**. | The order is placed and the names are shown as typed. |
| CHK-EDGE-09 | A very long address is limited or handled | P4 | 1. Enter valid data with a 300-character Address.<br>2. Click **Place Order**. | The input is limited or rejected with a message, and the layout does not break. *(Limit to be decided.)* |
| CHK-EDGE-10 | Double-clicking Place Order creates only one order | P4 | 1. Enter valid data.<br>2. Double-click **Place Order**. | Only one order is placed, with one confirmation. |
| CHK-EDGE-11 | Checkout page has a descriptive title | P4 | 1. Read the document title. | The title is descriptive (e.g. "TechShop – Checkout"), not `Untitled`. |
| CHK-EDGE-12 | Card number without spaces is accepted | P4 | 1. Enter valid data with Card Number `4111111111111111` (no spaces).<br>2. Click **Place Order**. | The order is placed. |

## Regression candidates (known bugs)

| ID | Bug | Source Surprise | Covered by |
|---|---|---|---|
| CHK-REG-01 `[KNOWN BUG][BLOCKER]` | Proceed to Checkout does nothing — blocks the entire checkout flow; all checkout tests stay red until fixed. | Proceed to Checkout does nothing | POS-01 (and every case that depends on reaching the form) |
| CHK-REG-02 `[KNOWN BUG]` | Order Summary is empty ("Nothing to show here."). | Order Summary is empty | POS-03 |
| CHK-REG-03 `[KNOWN BUG]` | No card validation: letters, month 13 and CVV `1` are accepted. | No card validation | NEG-06 to 15, EDGE-02, 04, 05, 06 |
| CHK-REG-04 `[KNOWN BUG]` | No required-field validation: blank forms are accepted. | No required-field validation | NEG-01, 02, 03, 04, 05, 09, 13, 16 |
| CHK-REG-05 `[KNOWN BUG]` | No format or length handling on expiry, CVV or card number. | No format/length handling | NEG-12, EDGE-05, 06, 09 |
| CHK-REG-06 `[KNOWN BUG]` | Confirmation has no order details. | Confirmation has no order details | POS-05 |
| CHK-REG-07 `[KNOWN BUG]` | Cart is not cleared after the order (badge still 2). | Cart not cleared after order | POS-06 |
| CHK-REG-08 `[KNOWN BUG]` | Form labels aren't linked to their inputs; accessible names are the placeholders. | Labels are not associated | POS-02 |
| CHK-REG-09 `[KNOWN BUG]` | Page title is `Untitled`. | Page title | EDGE-11 |

---

# 5. Regression Test Cases (Confirmed Bugs)

Every case below is tagged `[REGRESSION]` and asserts the **CORRECT** behaviour. All 13 cases **FAIL against `techshop/broken-app`** and **PASS against `techshop/fixed-app`**.

| ID | Title | Preconditions | Steps | Expected result (correct behaviour) | Related Bug |
|---|---|---|---|---|---|
| REG-01 `[REGRESSION]` | Password field masks typed characters | P0 | 1. Enter `password123` in **Password**.<br>2. Inspect the `<input>` `type` attribute. | Input has `type="password"` so characters are masked (not `type="text"`). | Password field shows text in plaintext (`LOGIN-EDGE-01`) |
| REG-02 `[REGRESSION]` | Login rejects empty email and password | P0 | 1. Leave **Username** and **Password** empty.<br>2. Click **Sign In**. | Login is blocked with a validation error and the login form remains visible. | Empty email/password is accepted (`LOGIN-NEG-01`) |
| REG-03 `[REGRESSION]` | Login rejects wrong credentials with an error | P0 | 1. Enter `demo@techshop.com` and `wrongpassword`.<br>2. Click **Sign In**. | Login is rejected with an error message and does not redirect to the catalog. | Wrong credentials redirect to the catalog (`LOGIN-NEG-04`) |
| REG-04 `[REGRESSION]` | Catalog and cart apply discount by dividing by 100, not 1000 | P1 | 1. Inspect Wireless Headphones ($89.99, 20% OFF) in Catalog.<br>2. Add to Cart and open **Cart**. | Sale price and cart unit price show **$71.99** (not $88.19); Subtotal $71.99, Total $76.98. | Cart discount divides by 1000 instead of 100 (`CAT-POS-03`, `CART-POS-03`) |
| REG-05 `[REGRESSION]` | Cart rejects quantities below 1 | P2 | 1. Set Headphones quantity to `-1` (and `0`).<br>2. Press Tab to commit. | Quantity below 1 is rejected/clamped to 1; badge and totals never go zero or negative. | Cart allows quantities below 1 (`CART-NEG-01`, `CART-NEG-02`) |
| REG-06 `[REGRESSION]` | Order total updates when cart quantity changes | P2 | 1. Set Headphones quantity from `1` to `3`.<br>2. Press Tab to commit. | Line total updates to $215.97, Subtotal to $215.97, Total to $220.96, and badge to `3`. | Order total does not update when quantity changes (`CART-POS-04`) |
| REG-07 `[REGRESSION]` | Checkout rejects a past card expiry date | P4 | 1. Enter valid order data with **Expiry** `01/20`.<br>2. Click **Place Order**. | Submission is blocked with an "expired card" error; confirmation is not shown. | Checkout accepts a past card expiry date (`CHK-NEG-11`) |
| REG-08 `[REGRESSION]` | Checkout rejects a CVV containing letters or symbols | P4 | 1. Enter valid order data with **CVV** `abc` (then `!@#`).<br>2. Click **Place Order**. | Submission is blocked with an "invalid CVV" error; confirmation is not shown. | CVV accepts letters and symbols (`CHK-NEG-14`) |
| REG-09 `[REGRESSION][BLOCKER]` | Proceed to Checkout opens the checkout form | P2 | 1. Open **Cart** with Wireless Headphones ×1.<br>2. Click **Proceed to Checkout**. | The **Checkout** page opens with Shipping, Contact, and Payment forms. **Note: This is a flow blocker — all checkout tests stay red until this button works.** | "Proceed to Checkout" button does not respond (`CHK-POS-01`) |
| REG-10 `[REGRESSION]` | Checkout rejects submission when all fields are empty | P4 | 1. Leave all Shipping, Contact, and Payment fields empty.<br>2. Click **Place Order**. | Submission is blocked and required-field validation errors are shown. | Checkout form submits with all fields empty (`CHK-NEG-01`) |
| REG-11 `[REGRESSION]` | Order confirmation displays an order reference number | P4 | 1. Enter valid order data.<br>2. Click **Place Order**. | Confirmation page displays a non-empty order reference number alongside the success message. | Confirmation page is missing the order reference number (`CHK-POS-05`) |
| REG-12 `[REGRESSION]` | Browser tab title is descriptive instead of "Untitled" | P0 | 1. Open `http://localhost:3000/` (and navigate to Catalog/Cart/Checkout).<br>2. Read `document.title`. | Tab title is descriptive (e.g. contains `TechShop`), never `"Untitled"`. | Browser tab title shows "Untitled" (`LOGIN-EDGE-06`, `CAT-EDGE-06`, `CART-EDGE-07`, `CHK-EDGE-11`) |
| REG-13 `[REGRESSION]` | Navbar is hidden on the login page before authentication | P0 | 1. Open `http://localhost:3000/` while signed out.<br>2. Inspect the navbar. | Navigation links (`Products`, `Cart`) are hidden until the user signs in. | Navbar is visible on the login page before authentication (`LOGIN-EDGE-07`) |

---

# Not testable / open questions

- **No error element exists anywhere in the app,** so every "message shown" assertion needs an agreed element, ideally `role="alert"`, plus the final wording.
- **No promo or discount-code field in the cart,** so applying a discount can't be tested. Only the catalog's built-in discounts are covered.
- **Stock rules are undefined.** There's no out-of-stock state to test, and no maximum quantity (CART-EDGE-05, CAT-EDGE).
- **Shipping rule:** only a flat $4.99 was observed. Free-shipping thresholds or per-item rates are unknown.
- **Field rules:** ZIP, phone, name length, address length and Amex CVV length are undefined.
- **Quantity rules to confirm:** what happens to a quantity of 0 (revert vs remove) and to decimals.
- **Guest behaviour:** can a guest add to cart and check out?
- **Empty-cart behaviour** (CART-NEG-05, CART-EDGE-06, CHK-NEG-16) and **cart persistence across reload** haven't been explored.
- **Catalog Qty behaviour** (CAT-POS-06, CAT-NEG-01 to 04) wasn't explored in the browser. The expected results are derived from the cart notes.
- **Order number format and payment processing** are undefined (there is no payment gateway).
- **`admin` account** is listed on the login page but not confirmed as intended.
- **LOGIN-EDGE-03, LOGIN-EDGE-04, CHK-EDGE-09** need a rule decided before they can be asserted.

---

# Counts

| Feature | Positive | Negative | Edge | Total | Regression candidates |
|---|---|---|---|---|---|
| Login | 5 | 8 | 8 | 21 | 7 |
| Catalog | 8 | 6 | 8 | 22 | 6 |
| Cart | 9 | 6 | 9 | 24 | 5 |
| Checkout | 7 | 18 | 12 | 37 | 9 |
| **All** | **29** | **38** | **37** | **104** | **27 (incl. 13 confirmed `REG-01`–`REG-13`)** |

Regression candidates reuse cases above, so they aren't counted in the 104.
