import { test, expect } from './fixtures';

const EXPECTED_PRODUCTS = [
  { name: 'Wireless Headphones', list: '$89.99', sale: '$71.99', badge: '20% OFF' },
  { name: 'USB-C Hub 7-in-1', list: '$34.99', sale: '$29.74', badge: '15% OFF' },
  { name: 'Mechanical Keyboard', list: '$129.99', sale: '$116.99', badge: '10% OFF' },
  { name: 'Webcam HD 1080p', list: '$59.99', sale: '$44.99', badge: '25% OFF' },
];

test.describe('Catalog', () => {
  test.describe('Positive', () => {
    test('CAT-POS-01 Catalog lists all four products after login', async ({ catalogPage }) => {
      await expect(catalogPage.heading).toBeVisible();
      await expect(catalogPage.subtitle).toBeVisible();
      await expect(catalogPage.productCards).toHaveCount(4);

      for (const product of EXPECTED_PRODUCTS) {
        await expect(catalogPage.card(product.name)).toBeVisible();
      }
    });

    test('CAT-POS-02 Each product card shows its full details', async ({ catalogPage }) => {
      for (const product of EXPECTED_PRODUCTS) {
        await expect(catalogPage.card(product.name)).toBeVisible();
        await expect(catalogPage.cardDescription(product.name)).not.toBeEmpty();
        await expect(catalogPage.cardOriginalPrice(product.name)).toHaveText(product.list);
        await expect(catalogPage.cardSalePrice(product.name)).toBeVisible();
        await expect(catalogPage.cardDiscountBadge(product.name)).toHaveText(product.badge);
        await expect(catalogPage.cardQtyInput(product.name)).toHaveValue('1');
        await expect(catalogPage.cardAddButton(product.name)).toBeEnabled();
      }
    });

    // @known-bug REG-04 / CAT-REG-01: sale prices divide discount by 1000 instead of 100
    test('CAT-POS-03 REG-04 @known-bug Sale price equals list price minus advertised discount', async ({ catalogPage }) => {
      for (const product of EXPECTED_PRODUCTS) {
        await expect(catalogPage.cardSalePrice(product.name)).toHaveText(product.sale);
      }
    });

    // @known-bug CAT-REG-02: Headphones img has empty alt and USB-C Hub img fails with HTTP 500
    test('CAT-POS-04 @known-bug Product images load with meaningful alt text', async ({ catalogPage }) => {
      const count = await catalogPage.productImages.count();
      expect(count).toBe(4);

      for (let i = 0; i < count; i++) {
        const img = catalogPage.productImages.nth(i);
        await expect(img).toHaveAttribute('alt', /.+/);
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
          .toBe(true);
      }
    });

    test('CAT-POS-05 Add to Cart adds the chosen product once', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones');

      await expect(catalogPage.cartBadge).toHaveText('1');
    });

    test('CAT-POS-06 Add to Cart with quantity 3 adds three units', async ({ catalogPage }) => {
      await catalogPage.addProduct('Webcam HD 1080p', '3');

      await expect(catalogPage.cartBadge).toHaveText('3');
    });

    test('CAT-POS-07 Products link returns to the catalog and preserves cart', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones');
      await catalogPage.openCart();
      await expect(catalogPage.cartHeading).toBeVisible();

      await catalogPage.navProducts.click();

      await expect(catalogPage.heading).toBeVisible();
      await expect(catalogPage.cartBadge).toHaveText('1');
    });

    // @known-bug CAT-REG-03: no stock status shown on any product card
    test('CAT-POS-08 @known-bug Every product shows a stock status', async ({ catalogPage }) => {
      for (const product of EXPECTED_PRODUCTS) {
        await expect(catalogPage.card(product.name)).toContainText(/in stock|out of stock/i);
      }
    });
  });

  test.describe('Negative', () => {
    // @known-bug CAT-REG-04: Qty 0 is accepted by Add to Cart
    test('CAT-NEG-01 @known-bug Add to Cart rejects quantity 0', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '0');

      await expect(catalogPage.cartBadge).toHaveText('0');
      await expect(catalogPage.errorMessage).toBeVisible();
    });

    // @known-bug CAT-REG-04: negative Qty is accepted by Add to Cart
    test('CAT-NEG-02 @known-bug Add to Cart rejects a negative quantity', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '-1');

      await expect(catalogPage.cartBadge).toHaveText('0');
      await expect(catalogPage.errorMessage).toBeVisible();
    });

    // @known-bug CAT-REG-04: empty Qty produces NaN in cart badge
    test('CAT-NEG-03 @known-bug Add to Cart rejects an empty quantity', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '');

      await expect(catalogPage.cartBadge).toHaveText('0');
      await expect(catalogPage.errorMessage).toBeVisible();
    });

    // @known-bug CAT-REG-04: decimal Qty (1.5) is accepted
    test('CAT-NEG-04 @known-bug Add to Cart rejects a decimal quantity', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '1.5');

      await expect(catalogPage.cartBadge).toHaveText('0');
      await expect(catalogPage.errorMessage).toBeVisible();
    });

    // @known-bug CAT-REG-02: USB-C Hub image returns 500 with no fallback UI
    test('CAT-NEG-05 @known-bug Failed product image degrades gracefully', async ({ catalogPage }) => {
      const hubImg = catalogPage.cardImage('USB-C Hub 7-in-1');
      await expect(hubImg).toBeVisible();

      await expect
        .poll(() => hubImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
      await expect(catalogPage.cardAddButton('USB-C Hub 7-in-1')).toBeEnabled();
    });

    // @known-bug CAT-REG-04: scientific notation (1e2) is parsed as 1 and added
    test('CAT-NEG-06 @known-bug Add to Cart rejects scientific-notation quantity', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '1e2');

      await expect(catalogPage.cartBadge).toHaveText('0');
      await expect(catalogPage.errorMessage).toBeVisible();
    });
  });

  test.describe('Edge', () => {
    // @known-bug REG-04 / CAT-REG-01: Keyboard sale price is $128.69 instead of $116.99
    test('CAT-EDGE-01 @known-bug Quantity 1 (minimum) adds Mechanical Keyboard at correct price', async ({ catalogPage, cartPage }) => {
      await catalogPage.addProduct('Mechanical Keyboard');
      await catalogPage.openCart();

      await expect(cartPage.cartRow('Mechanical Keyboard')).toContainText('$116.99 each');
    });

    // @known-bug CAT-REG-04: Qty inputs have no min="1" attribute
    test('CAT-EDGE-02 @known-bug Quantity field enforces a minimum of 1', async ({ catalogPage }) => {
      const count = await catalogPage.allQtyInputs.count();
      expect(count).toBe(4);

      for (let i = 0; i < count; i++) {
        await expect(catalogPage.allQtyInputs.nth(i)).toHaveAttribute('min', '1');
      }
    });

    test('CAT-EDGE-03 Long description wraps within Mechanical Keyboard card without horizontal overflow', async ({ catalogPage }) => {
      const card = catalogPage.card('Mechanical Keyboard');
      const desc = catalogPage.cardDescription('Mechanical Keyboard');
      await expect(card).toBeVisible();
      await expect(desc).toBeVisible();

      const cardBox = await card.boundingBox();
      const descBox = await desc.boundingBox();

      expect(cardBox).not.toBeNull();
      expect(descBox).not.toBeNull();
      expect(descBox!.x + descBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width + 1);
    });

    test('CAT-EDGE-04 Every price is shown with two decimals and a currency symbol', async ({ catalogPage }) => {
      const pricePattern = /^\$\d+\.\d{2}$/;
      for (let i = 0; i < 4; i++) {
        await expect(catalogPage.allOriginalPrices.nth(i)).toHaveText(pricePattern);
        await expect(catalogPage.allDiscountedPrices.nth(i)).toHaveText(pricePattern);
      }
    });

    // @known-bug REG-04 / CAT-REG-01: sale prices are wrong
    test('CAT-EDGE-05 @known-bug Discounted prices round to the cent', async ({ catalogPage }) => {
      for (const product of EXPECTED_PRODUCTS) {
        await expect(catalogPage.cardSalePrice(product.name)).toHaveText(product.sale);
      }
    });

    // @known-bug REG-12 / CAT-REG-05: page title is "Untitled"
    test('CAT-EDGE-06 REG-12 @known-bug Catalog page has a descriptive title', async ({ page, catalogPage }) => {
      await expect(catalogPage.heading).toBeVisible();
      await expect(page).toHaveTitle(/TechShop/);
    });

    // @known-bug CAT-REG-06: /favicon.ico 404 and loremflickr image 500
    test('CAT-EDGE-07 @known-bug Catalog loads without console or network errors', async ({ page, loginPage, credentials }) => {
      const failedResponses: string[] = [];
      page.on('response', (res) => {
        if (res.status() >= 400) {
          failedResponses.push(`${res.status()} ${res.url()}`);
        }
      });

      await loginPage.goto();
      await loginPage.login(credentials.email, credentials.password);
      await expect(loginPage.catalogHeading).toBeVisible();

      expect(failedResponses).toEqual([]);
    });

    test('CAT-EDGE-08 Adding a very large quantity (999) keeps layout intact', async ({ catalogPage }) => {
      await catalogPage.addProduct('Wireless Headphones', '999');

      await expect(catalogPage.cartBadge).toHaveText('999');
    });
  });
});
