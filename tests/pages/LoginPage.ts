import type { Locator, Page } from '@playwright/test';

/** Locators and actions for the TechShop login screen. No assertions here. */
export class LoginPage {
  readonly heading: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly guestButton: Locator;
  /** Does not exist in the app yet; recommend adding role="alert" to the error element. */
  readonly errorMessage: Locator;
  /** Does not exist in the app yet; recommend a Sign Out button once logged in. */
  readonly signOutButton: Locator;
  readonly navCart: Locator;
  readonly catalogHeading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    this.username = page.getByLabel('Username', { exact: true });
    this.password = page.getByLabel('Password', { exact: true });
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true });
    this.guestButton = page.getByRole('button', { name: 'Browse as Guest', exact: true });
    this.errorMessage = page.getByRole('alert');
    this.signOutButton = page.getByRole('button', { name: /sign out|log out/i });
    // Nav "Cart" is a plain div (no role); scope it to the navigation landmark.
    this.navCart = page.getByRole('navigation').getByText('Cart');
    this.catalogHeading = page.getByRole('heading', { name: 'Our Products' });
  }

  async goto() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.signInButton.click();
  }
}
