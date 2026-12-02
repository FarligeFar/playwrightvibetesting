# Skill: Test Authoring

Follow these rules whenever asked to turn test cases into Playwright tests (TypeScript, `@playwright/test`, specs in `tests/`). Input is a test matrix (see `skills/test-case-design.md`) and `exploration-notes.md`. Every rule is mandatory.

## Locators
- Prefer, in order: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId`.
- **Never** use brittle CSS or structural chains (`div > div:nth-child(3) > span`, XPath, generated class names) or structural DOM traversals (`.locator('..')`, `xpath=..`, sibling `+` selectors). Expose the meaningful container or landmark directly in the Page Object.
- If no good locator exists (e.g. unlabeled inputs, div "buttons", missing `alt`), use the best available one and **recommend adding a stable hook** (`data-testid`, a `label for`, an `aria-label`) in the summary. Do not silently fall back to a CSS chain.
- Scope repeated elements to their container (e.g. the cart row) instead of using bare `.nth()` where possible.
- Locators live only in Page Objects, never inline in specs.

## Assertions
- Every test asserts the **real outcome**: visibility, text, value, URL, count, enabled/disabled state.
- Use web-first assertions (`expect(locator).toBeVisible()`, `toHaveText`, `toHaveValue`, `toHaveURL`), which retry automatically.
- "The page did not crash" or "no error thrown" is **not** an assertion.
- Assert the **correct** behaviour from the test case, not the current buggy behaviour. A test for a known bug is expected to fail until it is fixed; mark it `test.fail()` or tag it `@known-bug` with a comment naming the bug. Never bend the assertion to match the bug.
- Never assert on values that never change (static copy that proves nothing, a constant compared with itself, `expect(true).toBe(true)`).

## Structure
- **One spec file per feature area:** `tests/login.spec.ts`, `tests/cart.spec.ts`, `tests/checkout.spec.ts`.
- **One light Page Object per area** in `tests/pages/` (`LoginPage.ts`, `CartPage.ts`, `CheckoutPage.ts`). It holds locators as readonly properties and small action methods (`login(email, password)`, `setQuantity(n)`).
- Page Objects contain **no assertions** about test outcomes. Assertions stay in the spec.
- Test titles reuse the test case title and ID, e.g. `LOGIN-NEG-02 Login rejects empty password`.
- One behaviour per test. Group with `test.describe` per category (Positive, Negative, Edge).

## Fixtures
- Shared setup (logging in, seeding the cart) goes in a **custom fixture** (`test.extend`) in `tests/fixtures.ts`. Specs import `test` from there.
- Never copy-paste setup steps across tests or files. Expose a Page Object fixture for **every** area (`loginPage`, `cartPage`, `checkoutPage`) in `tests/fixtures.ts` so specs never instantiate `new SomePage(page)` inside every test.
- Tests that are about login itself must not use the login fixture.

## Isolation
- Every test runs **independently and in any order**, in `fullyParallel` mode.
- Each test does its own setup (fresh `page.goto`, its own cart contents). No test depends on state from another test, on shared mutable variables, or on run order.
- Never use `test.describe.serial` to chain tests.

## Secrets
- Credentials come from environment variables: `process.env.TEST_EMAIL` and `process.env.TEST_PASSWORD`.
- Load them from a git-ignored `.env` (via `dotenv` in `playwright.config.ts`) or the shell/CI secrets. Commit a `.env.example` with placeholder names only.
- Fail fast with a clear message if a variable is missing.
- Never hardcode real credentials in specs, Page Objects, fixtures or config.
- Deliberately invalid values used in negative tests (e.g. a wrong password) are test data, not secrets, and may be inline constants.

## Forbidden
- No `page.waitForTimeout()`, `setTimeout`, sleeps or arbitrary delays. Rely on auto-waiting and web-first assertions. If something needs waiting, wait for a specific condition (an element, a URL, a response).
- No hardcoded secrets.
- No assertions on values that never change.
- No CSS/XPath structural chains.
- No `test.only` or committed `console.log` debugging.
- No tests that depend on other tests.

## Workflow
1. Read the matrix and `exploration-notes.md` (selectors, flows).
2. Create or update the Page Object and fixture first, then the spec.
3. Write one test per case, with the case ID in the title.
4. Run `npx playwright test <file>` and report the results. Passing means tests are correct; failing known-bug tests are expected and must be listed as such.
5. End with a short summary: files created, locator-hook recommendations, known-bug tests and their status.

## Checklist before finishing
- [ ] Locators are role/label-based and only in Page Objects.
- [ ] Every test has a meaningful assertion on the real outcome.
- [ ] One spec per feature, one Page Object per area, shared setup in fixtures.
- [ ] Tests are independent and order-agnostic.
- [ ] Credentials from `TEST_EMAIL` / `TEST_PASSWORD`; none hardcoded.
- [ ] No sleeps, no `test.only`, no constant assertions.
- [ ] Known-bug tests are marked and explained.
