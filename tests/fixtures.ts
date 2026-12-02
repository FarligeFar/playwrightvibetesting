import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { CatalogPage } from './pages/CatalogPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';

type Credentials = { email: string; password: string };

type Fixtures = {
  /** Valid credentials from TEST_EMAIL / TEST_PASSWORD (fails fast if missing). */
  credentials: Credentials;
  /** LoginPage already opened at the login screen, signed out. */
  loginPage: LoginPage;
  /** Authenticated Page already signed in and on the catalog screen. */
  authenticatedPage: Page;
  /** CatalogPage backed by an authenticated page. */
  catalogPage: CatalogPage;
  /** CartPage backed by an authenticated page. */
  cartPage: CartPage;
  /** CheckoutPage backed by an authenticated page. */
  checkoutPage: CheckoutPage;
};

export const test = base.extend<Fixtures>({
  credentials: async ({}, use) => {
    const email = process.env.TEST_EMAIL;
    const password = process.env.TEST_PASSWORD;
    if (!email || !password) {
      throw new Error('TEST_EMAIL and TEST_PASSWORD must be set (see .env.example).');
    }
    await use({ email, password });
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  authenticatedPage: async ({ page, credentials }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(credentials.email, credentials.password);
    await expect(loginPage.catalogHeading).toBeVisible();
    await use(page);
  },

  catalogPage: async ({ authenticatedPage }, use) => {
    await use(new CatalogPage(authenticatedPage));
  },

  cartPage: async ({ authenticatedPage }, use) => {
    await use(new CartPage(authenticatedPage));
  },

  checkoutPage: async ({ authenticatedPage }, use) => {
    await use(new CheckoutPage(authenticatedPage));
  },
});

export { expect };
