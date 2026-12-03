import type { Locator, Page } from '@playwright/test';

/** Locators and actions for the TechShop "Our Products" catalog. No assertions here. */
export class CatalogPage {
  readonly heading: Locator;
  readonly subtitle: Locator;
  readonly productCards: Locator;
  readonly productImages: Locator;
  readonly allOriginalPrices: Locator;
  readonly allDiscountedPrices: Locator;
  readonly allQtyInputs: Locator;
  readonly cartBadge: Locator;
  readonly navCart: Locator;
  readonly navProducts: Locator;
  readonly cartHeading: Locator;
  /** Recommend adding role="alert" to catalog quantity validation messages. */
  readonly errorMessage: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Our Products', exact: true });
    this.subtitle = page.getByText('Discover the latest tech gadgets at great prices');
    this.productCards = page.locator('#products-grid .product-card');
    this.productImages = page.locator('#products-grid .product-card img');
    this.allOriginalPrices = page.locator('#products-grid .price-original');
    this.allDiscountedPrices = page.locator('#products-grid .price-discounted');
    this.allQtyInputs = page.locator('#products-grid').getByRole('spinbutton');
    this.cartBadge = page.locator('#cart-count');
    this.navCart = page.getByRole('navigation').getByText('Cart');
    this.navProducts = page.getByRole('navigation').getByText('Products');
    this.cartHeading = page.getByRole('heading', { name: 'Shopping Cart', exact: true });
    this.errorMessage = page.getByRole('alert');
  }

  card(productName: string): Locator {
    return this.productCards.filter({ hasText: productName });
  }

  cardImage(productName: string): Locator {
    return this.card(productName).locator('img');
  }

  cardDescription(productName: string): Locator {
    return this.card(productName).locator('.product-desc');
  }

  cardOriginalPrice(productName: string): Locator {
    return this.card(productName).locator('.price-original');
  }

  cardSalePrice(productName: string): Locator {
    return this.card(productName).locator('.price-discounted');
  }

  cardDiscountBadge(productName: string): Locator {
    return this.card(productName).locator('.badge-discount');
  }

  cardQtyInput(productName: string): Locator {
    return this.card(productName).getByRole('spinbutton');
  }

  cardAddButton(productName: string): Locator {
    return this.card(productName).getByRole('button', { name: 'Add to Cart', exact: true });
  }

  async addProduct(productName: string, qty?: string) {
    if (qty !== undefined) {
      await this.cardQtyInput(productName).fill(qty);
    }
    await this.cardAddButton(productName).click();
  }

  async openCart() {
    await this.navCart.click();
  }
}
