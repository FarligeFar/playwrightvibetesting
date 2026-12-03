import { test, expect } from './fixtures';
import type { CartPage } from './pages/CartPage';
import type { CheckoutPage, OrderFormData } from './pages/CheckoutPage';

const VALID_ORDER: OrderFormData = {
  firstName: 'John',
  lastName: 'Doe',
  address: '123 Main Street',
  city: 'New York',
  zip: '10001',
  email: 'john@example.com',
  phone: '555-0100',
  cardNumber: '4111 1111 1111 1111',
  expiry: '12/30',
  cvv: '123',
};

function formatMonthYear(offsetMonths: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + offsetMonths);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}/${yy}`;
}

/**
 * BLOCKER (REG-09 / CHK-REG-01):
 * The "Proceed to Checkout" button in the Cart view does not respond to clicks
 * (proceedToCheckoutBuggy() returns false). Every checkout test below drives the
 * real UI flow (Catalog -> Cart -> Proceed to Checkout) without faking navigation
 * or skipping, so all checkout tests will fail here until the blocker is fixed
 * and will pass once it is resolved.
 */
async function openCheckoutViaCart(cartPage: CartPage, checkoutPage: CheckoutPage) {
  await cartPage.addProductFromCatalog('Wireless Headphones');
  await cartPage.openCart();
  await cartPage.proceedToCheckoutButton.click();
  await expect(checkoutPage.heading).toBeVisible();
}

async function expectOrderBlocked(checkoutPage: CheckoutPage) {
  await expect(checkoutPage.heading).toBeVisible();
  await expect(checkoutPage.confirmationHeading).toBeHidden();
  await expect(checkoutPage.errorMessage).toBeVisible();
}

test.describe('Checkout', () => {
  test.describe('Positive', () => {
    // @known-bug REG-09 / CHK-REG-01 [BLOCKER]: Proceed to Checkout does not respond to clicks
    test('CHK-POS-01 REG-09 @known-bug Proceed to Checkout opens the checkout page', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);

      await expect(checkoutPage.placeOrderButton).toBeVisible();
    });

    // Blocked by REG-09; also @known-bug CHK-REG-08 (labels are not associated with inputs)
    test('CHK-POS-02 @known-bug Checkout form shows every field with a linked label', async ({ page, cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);

      for (const label of [
        'First Name',
        'Last Name',
        'Address',
        'City',
        'ZIP Code',
        'Email Address',
        'Phone Number',
        'Card Number',
        'Expiry',
        'CVV',
      ]) {
        await expect(page.getByLabel(new RegExp(`^${label}`, 'i'))).toBeVisible();
      }
    });

    // Blocked by REG-09; also @known-bug CHK-REG-02 (Order Summary shows "Nothing to show here.")
    test('CHK-POS-03 @known-bug Order summary matches the cart', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);

      await expect(checkoutPage.orderSummary).toContainText('Wireless Headphones');
      await expect(checkoutPage.orderSummary).toContainText('$71.99');
      await expect(checkoutPage.orderSummary).toContainText('$4.99');
      await expect(checkoutPage.orderSummary).toContainText('$76.98');
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-POS-04 @known-bug Valid order data places the order', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm(VALID_ORDER);
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.confirmationMessage).toBeVisible();
    });

    // Blocked by REG-09; also @known-bug REG-11 / CHK-REG-06 (missing order reference number)
    test('CHK-POS-05 REG-11 @known-bug Confirmation shows the order reference number and details', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm(VALID_ORDER);
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.orderReference).toBeVisible();
      await expect(checkoutPage.confirmationSection).toContainText('$76.98');
    });

    // Blocked by REG-09; also @known-bug CHK-REG-07 (cart badge is not cleared after order)
    test('CHK-POS-06 @known-bug Cart is emptied after the order', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm(VALID_ORDER);
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(cartPage.cartBadge).toHaveText('0');
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-POS-07 @known-bug Continue Shopping on confirmation returns to catalog', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm(VALID_ORDER);
      await checkoutPage.submitOrder();

      await checkoutPage.continueShoppingButton.click();

      await expect(cartPage.catalogHeading).toBeVisible();
    });
  });

  test.describe('Negative', () => {
    // Blocked by REG-09; also @known-bug REG-10 / CHK-REG-04 (blank form submits)
    test('CHK-NEG-01 REG-10 @known-bug Checkout rejects an entirely empty form', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-02 @known-bug Checkout rejects an empty required shipping address', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, address: '' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-03 @known-bug Checkout rejects an invalid email', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, email: 'john@' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-04 @known-bug Checkout rejects a phone number containing letters', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, phone: 'abc-defg' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-05 @known-bug Checkout rejects an empty card number', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03 (no card number validation)
    test('CHK-NEG-06 @known-bug Checkout rejects a card number with letters', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: 'abcd efgh ijkl mnop' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03
    test('CHK-NEG-07 @known-bug Checkout rejects a too-short card number', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '4111' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03
    test('CHK-NEG-08 @known-bug Checkout rejects a card number failing Luhn checksum', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '4111 1111 1111 1112' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-09 @known-bug Checkout rejects an empty expiry', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03 (invalid expiry month 13 accepted)
    test('CHK-NEG-10 @known-bug Checkout rejects an expiry with month 13', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '13/30' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug REG-07 / CHK-REG-03 (past expiry date accepted)
    test('CHK-NEG-11 REG-07 @known-bug Checkout rejects a past expiry date', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '01/20' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-05 (wrong expiry format accepted)
    test('CHK-NEG-12 @known-bug Checkout rejects an expiry in the wrong format', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '1230' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-13 @known-bug Checkout rejects an empty CVV', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cvv: '' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug REG-08 / CHK-REG-03 (CVV accepts letters)
    test('CHK-NEG-14a REG-08 @known-bug Checkout rejects a CVV with letters', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cvv: 'abc' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug REG-08 / CHK-REG-03 (CVV accepts symbols)
    test('CHK-NEG-14b REG-08 @known-bug Checkout rejects a CVV with symbols', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cvv: '!@#' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03 (too-short CVV accepted)
    test('CHK-NEG-15 @known-bug Checkout rejects a CVV that is too short', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cvv: '1' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-17 @known-bug Checkout rejects an invalid ZIP Code', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, zip: 'abcde' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-04
    test('CHK-NEG-18 @known-bug Checkout rejects empty First Name, Last Name, or City', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, firstName: '', lastName: '', city: '' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });
  });

  test.describe('Edge', () => {
    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-01 @known-bug Card expiring this month is accepted', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: formatMonthYear(0) });
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });

    // Blocked by REG-09; also @known-bug REG-07 / CHK-REG-03 (last month expiry accepted)
    test('CHK-EDGE-02 @known-bug Card that expired last month is rejected', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: formatMonthYear(-1) });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-03 @known-bug Expiry months 01 and 12 are accepted', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '01/30' });
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });

    // Blocked by REG-09; also @known-bug CHK-REG-03 (month 00 accepted)
    test('CHK-EDGE-04 @known-bug Expiry month 00 is rejected', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, expiry: '00/30' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-05
    test('CHK-EDGE-05 @known-bug A 4-digit CVV is rejected for a Visa test card', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cvv: '1234' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09; also @known-bug CHK-REG-05
    test('CHK-EDGE-06 @known-bug A 17-digit card number is rejected', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '4111 1111 1111 1111 1' });
      await checkoutPage.submitOrder();

      await expectOrderBlocked(checkoutPage);
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-07 @known-bug Card number with spaces is accepted', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '4111 1111 1111 1111' });
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-08 @known-bug Names with an apostrophe or hyphen are accepted', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, firstName: 'Mary-Jane', lastName: "O'Brien" });
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-10 @known-bug Double-clicking Place Order creates only one order', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm(VALID_ORDER);
      await checkoutPage.placeOrderButton.dblclick();

      await expect(checkoutPage.confirmationHeading).toHaveCount(1);
      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });

    // Blocked by REG-09; also @known-bug REG-12 / CHK-REG-09 (page title is "Untitled")
    test('CHK-EDGE-11 REG-12 @known-bug Checkout page has a descriptive title', async ({ page, cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);

      await expect(page).toHaveTitle(/TechShop/);
    });

    // Blocked by REG-09: will pass once Proceed to Checkout is fixed
    test('CHK-EDGE-12 @known-bug Card number without spaces is accepted', async ({ cartPage, checkoutPage }) => {
      await openCheckoutViaCart(cartPage, checkoutPage);
      await checkoutPage.fillOrderForm({ ...VALID_ORDER, cardNumber: '4111111111111111' });
      await checkoutPage.submitOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
    });
  });
});
