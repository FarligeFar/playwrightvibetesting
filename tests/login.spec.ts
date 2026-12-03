import { test, expect } from './fixtures';
import type { LoginPage } from './pages/LoginPage';

// Deliberately invalid inputs are test data, not secrets.
const WRONG_PASSWORD = 'wrongpassword';
const UNKNOWN_USER = 'nobody@techshop.com';

/** Correct behaviour for a rejected login: still on the form, catalog hidden, error shown. */
async function expectRejected(loginPage: LoginPage) {
  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.catalogHeading).toBeHidden();
  await expect(loginPage.errorMessage.first()).toBeVisible();
}

test.describe('Login', () => {
  test.describe('Positive', () => {
    test('LOGIN-POS-01 Login succeeds with valid demo credentials', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, credentials.password);

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });

    test('LOGIN-POS-02 Login succeeds with the alternate admin account', async ({ loginPage, credentials }) => {
      await loginPage.login('admin', credentials.password);

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });

    // @known-bug LOGIN-REG-04: no signed-in state / Sign Out control shown after login
    test('LOGIN-POS-03 @known-bug Login shows a signed-in state after success', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, credentials.password);

      await expect(loginPage.signOutButton).toBeVisible();
    });

    test('LOGIN-POS-04 Login page shows all expected controls', async ({ loginPage }) => {
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.username).toBeVisible();
      await expect(loginPage.password).toBeVisible();
      await expect(loginPage.signInButton).toBeEnabled();
    });
  });

  test.describe('Negative', () => {
    // @known-bug REG-02 / LOGIN-REG-01: empty credentials are accepted
    test('LOGIN-NEG-01 REG-02 @known-bug Login rejects empty username and password', async ({ loginPage }) => {
      await loginPage.login('', '');

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-01: empty password is accepted
    test('LOGIN-NEG-02 @known-bug Login rejects empty password', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, '');

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-01: empty username is accepted
    test('LOGIN-NEG-03 @known-bug Login rejects empty username', async ({ loginPage, credentials }) => {
      await loginPage.login('', credentials.password);

      await expectRejected(loginPage);
    });

    // @known-bug REG-03 / LOGIN-REG-02: wrong password redirects to catalog
    test('LOGIN-NEG-04 REG-03 @known-bug Login rejects a wrong password', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, WRONG_PASSWORD);

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-02: unknown username redirects to catalog
    test('LOGIN-NEG-05 @known-bug Login rejects an unknown username', async ({ loginPage, credentials }) => {
      await loginPage.login(UNKNOWN_USER, credentials.password);

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-02: valid password with wrong username redirects to catalog
    test('LOGIN-NEG-06 @known-bug Login rejects a valid password with the wrong username', async ({ loginPage, credentials }) => {
      await loginPage.login('hacker', credentials.password);

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-02: whitespace-only credentials redirect to catalog
    test('LOGIN-NEG-07 @known-bug Login rejects whitespace-only credentials', async ({ loginPage }) => {
      await loginPage.login('   ', '   ');

      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-02: wrong-case password redirects to catalog
    test('LOGIN-NEG-08 @known-bug Login rejects a wrong-case password', async ({ loginPage, credentials }) => {
      const wrongCase = credentials.password.toUpperCase();
      expect(wrongCase).not.toBe(credentials.password);

      await loginPage.login(credentials.email, wrongCase);

      await expectRejected(loginPage);
    });
  });

  test.describe('Edge', () => {
    // @known-bug REG-01 / LOGIN-REG-03: password input uses type="text" instead of type="password"
    test('LOGIN-EDGE-01 REG-01 @known-bug Password field masks typed characters', async ({ loginPage, credentials }) => {
      await loginPage.password.fill(credentials.password);

      await expect(loginPage.password).toHaveAttribute('type', 'password');
    });

    // @known-bug LOGIN-REG-02: password one character short redirects to catalog
    test('LOGIN-EDGE-02 @known-bug Login rejects a password one character short', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, credentials.password.slice(0, -1));

      await expectRejected(loginPage);
    });

    test('LOGIN-EDGE-03 Login trims surrounding spaces in the username', async ({ loginPage, credentials }) => {
      await loginPage.login(`  ${credentials.email}  `, credentials.password);

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });

    test('LOGIN-EDGE-04 Login enforces max 256 characters on username', async ({ loginPage, credentials }) => {
      await expect(loginPage.username).toHaveAttribute('maxlength', '256');
      await loginPage.login('a'.repeat(500), credentials.password);

      await expect(loginPage.username).toHaveValue('a'.repeat(256));
      await expectRejected(loginPage);
    });

    // @known-bug LOGIN-REG-02: SQL-like special characters redirect to catalog
    test('LOGIN-EDGE-05 @known-bug Login treats special characters as plain text', async ({ page, loginPage }) => {
      let dialogTriggered = false;
      page.on('dialog', async (dialog) => {
        dialogTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.login("' OR 1=1 --", "' OR 1=1 --");

      expect(dialogTriggered).toBe(false);
      await expectRejected(loginPage);
    });

    // @known-bug REG-12 / LOGIN-REG-05: page title is "Untitled"
    test('LOGIN-EDGE-06 REG-12 @known-bug Login page has a descriptive page title', async ({ page, loginPage }) => {
      await expect(loginPage.heading).toBeVisible();

      await expect(page).toHaveTitle(/TechShop/);
    });

    // @known-bug REG-13 / LOGIN-REG-06: navbar Cart is visible before login
    test('LOGIN-EDGE-07 REG-13 @known-bug Navbar hides protected items before login', async ({ loginPage }) => {
      await expect(loginPage.heading).toBeVisible();

      await expect(loginPage.navCart).toBeHidden();
    });

    // @known-bug LOGIN-REG-07: Enter key does not submit the login form
    test('LOGIN-EDGE-08 @known-bug Login can be submitted with the Enter key', async ({ loginPage, credentials }) => {
      await loginPage.username.fill(credentials.email);
      await loginPage.password.fill(credentials.password);
      await loginPage.password.press('Enter');

      await expect(loginPage.catalogHeading).toBeVisible();
    });
  });
});
