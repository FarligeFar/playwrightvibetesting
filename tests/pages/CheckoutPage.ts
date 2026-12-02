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
    // Recommend associating <label for="..."> with inputs so getByLabel() works instead of getByPlaceholder().
    this.firstName = page.getByPlaceholder('John');
    this.lastName = page.getByPlaceholder('Doe');
    this.address = page.getByPlaceholder('123 Main Street');
    this.city = page.getByPlaceholder('New York');
    this.zip = page.getByPlaceholder('10001');
    this.email = page.getByPlaceholder('john@example.com');
    this.phone = page.getByPlaceholder('555-0100');
    this.cardNumber = page.getByPlaceholder('1234 5678 9012 3456');
    this.expiry = page.getByPlaceholder('MM/YY');
    this.cvv = page.getByPlaceholder('123', { exact: true });
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order', exact: true });
    this.errorMessage = page.getByRole('alert');
    this.confirmationSection = page.locator('#page-confirm');
    this.confirmationHeading = page.getByText('Order Placed!');
    this.confirmationMessage = page.getByText('Your order has been placed successfully.');
    this.orderReference = page.locator('#page-confirm').getByText(/(order\s*(#|no\.?|number|ref)|#\s*[A-Z0-9-]{4,})/i);
    this.continueShoppingButton = page.locator('#page-confirm').getByRole('button', { name: 'Continue Shopping', exact: true });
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
