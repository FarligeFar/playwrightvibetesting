import type { Locator, Page } from '@playwright/test';

/** Locators and actions for TechShop catalog-to-cart interactions and the Shopping Cart view. No assertions here. */
export class CartPage {
  readonly catalogHeading: Locator;
  readonly cartHeading: Locator;
  readonly cartItemsHeading: Locator;
  readonly navCart: Locator;
  readonly cartBadge: Locator;
  readonly navProducts: Locator;
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly cartRows: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly emptyMessage: Locator;
  readonly shopNowButton: Locator;

  constructor(readonly page: Page) {
    this.catalogHeading = page.getByRole('heading', { name: 'Our Products' });
    this.cartHeading = page.getByRole('heading', { name: 'Shopping Cart' });
    this.cartItemsHeading = page.getByRole('heading', { name: /Cart Items/ });
    this.navCart = page.getByRole('navigation').getByText('Cart');
    // Recommend adding data-testid="cart-badge" / "cart-subtotal" / "cart-total" in app HTML.
    this.cartBadge = page.locator('#cart-count');
    this.navProducts = page.getByRole('navigation').getByText('Products');
    this.subtotal = page.locator('#cart-subtotal');
    this.shipping = page.locator('#cart-content .summary-row', { hasText: 'Shipping' });
    this.total = page.locator('#cart-total');
    this.cartRows = page.locator('#cart-content .cart-item');
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to Checkout', exact: true });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping', exact: true });
    this.emptyMessage = page.getByText('Your cart is empty.');
    this.shopNowButton = page.getByRole('button', { name: 'Shop Now', exact: true });
  }

  /** Locate a product card in the catalog by its visible product name. */
  productCard(productName: string): Locator {
    return this.page.locator('.product-card', { hasText: productName });
  }

  productSalePrice(productName: string): Locator {
    return this.productCard(productName).locator('.price-discounted');
  }

  /** Locate a cart row by its visible product name. */
  cartRow(productName: string): Locator {
    return this.page.locator('#cart-content .cart-item', { hasText: productName });
  }

  cartRowQty(productName: string): Locator {
    return this.cartRow(productName).getByRole('spinbutton');
  }

  cartRowLineTotal(productName: string): Locator {
    return this.cartRow(productName).locator('.cart-item-subtotal');
  }

  async addProductFromCatalog(productName: string, qty?: number) {
    const card = this.productCard(productName);
    if (qty !== undefined) {
      await card.getByRole('spinbutton').fill(String(qty));
    }
    await card.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  }

  async openCart() {
    await this.navCart.click();
  }

  async setCartItemQty(productName: string, qty: string) {
    const input = this.cartRowQty(productName);
    await input.fill(qty);
    await input.press('Tab');
  }

  async removeCartItem(productName: string) {
    await this.cartRow(productName).getByRole('button', { name: 'Remove', exact: true }).click();
  }
}
