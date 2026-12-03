import type { Locator, Page } from '@playwright/test';

export type OrderFormData = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  zip: string;
  email: string;
  phone: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

/** Locators and actions for TechShop Checkout and Order Confirmation. No assertions here. */
export class CheckoutPage {
  readonly heading: Locator;
  readonly orderSummary: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly zip: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly cardNumber: Locator;
  readonly expiry: Locator;
  readonly cvv: Locator;
  readonly placeOrderButton: Locator;
  /** Recommend adding role="alert" to checkout validation error elements in app HTML. */
  readonly errorMessage: Locator;
  readonly confirmationSection: Locator;
  readonly confirmationHeading: Locator;
  readonly confirmationMessage: Locator;
  /** Recommend adding data-testid="order-reference" to the confirmation order number element. */
  readonly orderReference: Locator;
  readonly continueShoppingButton: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Checkout', exact: true });
    // Scope to the checkout page container; recommend data-testid="checkout-order-summary".
    this.orderSummary = page.locator('#page-checkout .checkout-order-panel');
    // Prefer label-based locators now that checkout labels use for="co-*" (matches broken-app fallback? no, fixed-app).
    this.firstName = page.getByLabel(/First Name/i);
    this.lastName = page.getByLabel(/Last Name/i);
    this.address = page.getByLabel(/Address/i).first();
    this.city = page.getByLabel(/City/i);
    this.zip = page.getByLabel(/ZIP Code/i);
    this.email = page.getByLabel(/Email Address/i);
    this.phone = page.getByLabel(/Phone Number/i);
    this.cardNumber = page.getByLabel(/Card Number/i);
    this.expiry = page.getByLabel(/Expiry/i);
    this.cvv = page.getByLabel(/CVV/i);
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order', exact: true });
    this.errorMessage = page.getByRole('alert').first();
    this.confirmationSection = page.locator('#page-confirm');
    this.confirmationHeading = page.getByRole('heading', { name: /Order Confirmed!|Order Placed!/i });
    this.confirmationMessage = page.getByText(/Thank you for your purchase|Your order has been placed successfully/i);
    this.orderReference = this.confirmationSection.getByText(/(order\s*(#|no\.?|number|ref)|#\s*[A-Z0-9-]{4,}|TS-\d+)/i);
    this.continueShoppingButton = this.confirmationSection.getByRole('button', { name: 'Continue Shopping', exact: true });
  }

  async fillOrderForm(data: OrderFormData) {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.address.fill(data.address);
    await this.city.fill(data.city);
    await this.zip.fill(data.zip);
    await this.email.fill(data.email);
    await this.phone.fill(data.phone);
    await this.cardNumber.fill(data.cardNumber);
    await this.expiry.fill(data.expiry);
    await this.cvv.fill(data.cvv);
  }

  async submitOrder() {
    await this.placeOrderButton.click();
  }
}
