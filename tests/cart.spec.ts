import { test, expect } from './fixtures';

test.describe('Cart', () => {
  test.describe('Positive', () => {
    // @known-bug REG-04 / CART-REG-04: sale price divides discount by 1000 ($88.19 instead of $71.99)
    test('CART-POS-01 REG-04 @known-bug Cart shows an added product with its discounted price', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await expect(cartPage.cartHeading).toBeVisible();
      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (1)');
      await expect(cartPage.cartRow('Wireless Headphones')).toContainText('$71.99 each');
      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartRowLineTotal('Wireless Headphones')).toHaveText('$71.99');
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    // @known-bug REG-04 / CART-REG-04: wrong unit prices cause wrong subtotal and total
    test('CART-POS-02 REG-04 @known-bug Two different products are listed and summed accurately', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (2)');
      await expect(cartPage.subtotal).toHaveText('$101.73');
      await expect(cartPage.total).toHaveText('$106.72');
    });

    // @known-bug REG-04 / CART-REG-04: cart unit price carries the wrong catalog sale price ($88.19 instead of $71.99)
    test('CART-POS-03 @known-bug Cart unit price matches the correct catalog sale price', async ({ cartPage }) => {
      await expect(cartPage.productSalePrice('Wireless Headphones')).toHaveText('$71.99');
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await expect(cartPage.cartRow('Wireless Headphones')).toContainText('$71.99 each');
    });

    // @known-bug REG-06 / CART-REG-01: totals do not update when quantity changes
    test('CART-POS-04 REG-06 @known-bug Increasing quantity updates line total, subtotal, total and badge', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '3');

      await expect(cartPage.cartBadge).toHaveText('3');
      await expect(cartPage.cartRowLineTotal('Wireless Headphones')).toHaveText('$215.97');
      await expect(cartPage.subtotal).toHaveText('$215.97');
      await expect(cartPage.total).toHaveText('$220.96');
    });

    // @known-bug REG-06 / CART-REG-01: decreasing quantity does not update totals
    test('CART-POS-05 @known-bug Decreasing quantity updates the totals', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones', 3);
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '2');

      await expect(cartPage.cartBadge).toHaveText('2');
      await expect(cartPage.cartRowLineTotal('Wireless Headphones')).toHaveText('$143.98');
      await expect(cartPage.subtotal).toHaveText('$143.98');
      await expect(cartPage.total).toHaveText('$148.97');
    });

    // @known-bug REG-04 / CART-REG-04: subtotal and total use wrong discounted prices
    test('CART-POS-06 @known-bug Total equals subtotal plus shipping', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await expect(cartPage.subtotal).toHaveText('$101.73');
      await expect(cartPage.shipping).toContainText('$4.99');
      await expect(cartPage.total).toHaveText('$106.72');
    });

    // @known-bug CART-REG-01: removing an item leaves subtotal and total stale
    test('CART-POS-07 @known-bug Remove deletes the item and updates totals and count', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await cartPage.removeCartItem('USB-C Hub 7-in-1');

      await expect(cartPage.cartRow('USB-C Hub 7-in-1')).toBeHidden();
      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (1)');
      await expect(cartPage.subtotal).toHaveText('$71.99');
      await expect(cartPage.total).toHaveText('$76.98');
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    test('CART-POS-08 Continue Shopping returns to the catalog and keeps the cart', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await cartPage.continueShoppingButton.click();

      await expect(cartPage.catalogHeading).toBeVisible();
      await expect(cartPage.cartBadge).toHaveText('2');
    });

    test('CART-POS-09 Cart Items count matches the number of rows', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await expect(cartPage.cartRows).toHaveCount(2);
      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (2)');
    });
  });

  test.describe('Negative', () => {
    // @known-bug REG-05 / CART-REG-02: quantity 0 is accepted in cart
    test('CART-NEG-01 REG-05 @known-bug Cart rejects quantity 0', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '0');

      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartBadge).toHaveText('1');
      await expect(cartPage.subtotal).toHaveText('$71.99');
    });

    // @known-bug REG-05 / CART-REG-02: negative quantity (-1) is accepted and badge counts it
    test('CART-NEG-02 REG-05 @known-bug Cart rejects a negative quantity', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '-1');

      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartBadge).toHaveText('1');
      await expect(cartPage.subtotal).toHaveText('$71.99');
    });

    // @known-bug CART-REG-02: empty quantity produces NaN / stale totals
    test('CART-NEG-03 @known-bug Cart rejects an empty quantity', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '');

      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    // @known-bug CART-REG-02: decimal quantity (1.5) is accepted and truncated inconsistently
    test('CART-NEG-04 @known-bug Cart rejects a decimal quantity', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '1.5');

      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartBadge).toHaveText('1');
    });

    test('CART-NEG-05 Proceed to Checkout is not available on an empty cart', async ({ cartPage }) => {
      await cartPage.openCart();

      await expect(cartPage.emptyMessage).toBeVisible();
      await expect(cartPage.proceedToCheckoutButton).toBeHidden();
    });

    // @known-bug CART-REG-02: scientific notation (1e2) is accepted as qty 1 instead of rejected
    test('CART-NEG-06 @known-bug Cart rejects scientific-notation quantity', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '1e2');

      await expect(cartPage.cartRowQty('Wireless Headphones')).toHaveValue('1');
      await expect(cartPage.cartBadge).toHaveText('1');
    });
  });

  test.describe('Edge', () => {
    // @known-bug CART-REG-01 / CART-REG-04: totals do not update and unit price is wrong
    test('CART-EDGE-01 @known-bug Quantity returns to 1 after being raised and lowered', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '2');
      await cartPage.setCartItemQty('Wireless Headphones', '1');

      await expect(cartPage.cartBadge).toHaveText('1');
      await expect(cartPage.subtotal).toHaveText('$71.99');
      await expect(cartPage.total).toHaveText('$76.98');
    });

    // @known-bug CART-REG-04: wrong unit price ($58.49 instead of $44.99)
    test('CART-EDGE-02 @known-bug Adding the same product twice merges into one row', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Webcam HD 1080p');
      await cartPage.addProductFromCatalog('Webcam HD 1080p');
      await cartPage.openCart();

      await expect(cartPage.cartRow('Webcam HD 1080p')).toHaveCount(1);
      await expect(cartPage.cartRowQty('Webcam HD 1080p')).toHaveValue('2');
      await expect(cartPage.cartRowLineTotal('Webcam HD 1080p')).toHaveText('$89.98');
      await expect(cartPage.cartBadge).toHaveText('2');
    });

    // @known-bug CART-REG-04: wrong USB-C Hub unit price ($34.47 instead of $29.74)
    test('CART-EDGE-03 @known-bug Totals round to the cent', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1', 3);
      await cartPage.openCart();

      await expect(cartPage.cartRowLineTotal('USB-C Hub 7-in-1')).toHaveText('$89.22');
      await expect(cartPage.total).toHaveText('$94.21');
    });

    // @known-bug CART-REG-01: badge and totals disagree when qty changes
    test('CART-EDGE-04 @known-bug Badge equals the sum of all quantities', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '2');
      await cartPage.setCartItemQty('USB-C Hub 7-in-1', '3');

      await expect(cartPage.cartBadge).toHaveText('5');
      await expect(cartPage.subtotal).toHaveText('$233.20');
      await expect(cartPage.total).toHaveText('$238.19');
    });

    // @known-bug CART-REG-01: totals do not update when quantity changes to 999
    test('CART-EDGE-05 @known-bug Large quantity keeps arithmetic accurate', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setCartItemQty('Wireless Headphones', '999');

      await expect(cartPage.cartBadge).toHaveText('999');
      await expect(cartPage.cartRowLineTotal('Wireless Headphones')).toHaveText('$71918.01');
      await expect(cartPage.total).toHaveText('$71923.00');
    });

    // @known-bug CART-REG-01: removing last item leaves stale summary panel instead of empty state
    test('CART-EDGE-06 @known-bug Removing the last item shows an empty-cart state', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.removeCartItem('Wireless Headphones');

      await expect(cartPage.cartBadge).toHaveText('0');
      await expect(cartPage.emptyMessage).toBeVisible();
    });

    // @known-bug REG-12 / CART-REG-05: page title is "Untitled"
    test('CART-EDGE-07 REG-12 @known-bug Cart page has a descriptive title', async ({ page, cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.openCart();

      await expect(page).toHaveTitle(/TechShop/);
    });

    // @known-bug CART-REG-01: removing multi-qty item leaves subtotal and total stale
    test('CART-EDGE-08 @known-bug Removing a multi-quantity item subtracts its full quantity from badge and totals', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones', 3);
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1', 1);
      await cartPage.openCart();

      await cartPage.removeCartItem('Wireless Headphones');

      await expect(cartPage.cartBadge).toHaveText('1');
      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (1)');
      await expect(cartPage.subtotal).toHaveText('$29.74');
      await expect(cartPage.total).toHaveText('$34.73');
    });

    test('CART-EDGE-09 Cart contents and badge survive navigation between Products and Cart', async ({ cartPage }) => {
      await cartPage.addProductFromCatalog('Wireless Headphones');
      await cartPage.addProductFromCatalog('USB-C Hub 7-in-1');
      await cartPage.openCart();

      await cartPage.navProducts.click();
      await expect(cartPage.catalogHeading).toBeVisible();
      await cartPage.openCart();

      await expect(cartPage.cartItemsHeading).toHaveText('Cart Items (2)');
      await expect(cartPage.cartBadge).toHaveText('2');
    });
  });
});
