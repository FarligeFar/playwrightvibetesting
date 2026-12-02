# Skill: Bug Reporting

Follow these instructions whenever asked to report a bug. Input: a failing Playwright test and its trace (plus screenshot/video if available). Output: one developer-ready bug report per distinct defect.

## Before writing
1. Re-run the failing test (`npx playwright test <file> -g "<title>" --trace on`) so the evidence is fresh.
2. Open the trace (`npx playwright show-trace <trace.zip>`) and read the failing step, the DOM/snapshot at that point, console errors and network failures.
3. Confirm it is a **product bug** and not a test bug (wrong locator, bad assumption, flaky timing). Only report product bugs. If it is a test bug, fix the test instead.
4. One defect per report. If several tests fail for the same root cause, write one report and list the affected tests.

## Required structure
Every report has all of these sections, in this order.

### Title
Specific and behavioural: **what the user does + what goes wrong**.
- Good: "Proceed to Checkout button does not respond to click"
- Bad: "Checkout broken", "Login issue", "Test fails"

### Environment
- **App version:** e.g. `broken` / `fixed` build, commit or version number.
- **Browser:** name and version (e.g. Chromium 159), OS if relevant.
- **URL:** exact page URL where it occurs.
- Add test run details if useful (spec file, test ID, Playwright version).

### Steps to reproduce
Numbered, exact, and complete enough for someone who was not here:
- Start from a stated state (URL, logged in or out, data/cart contents).
- Use real labels, buttons and values (not "enter some credentials").
- One action per step. No "etc." and no skipped steps.

### Expected result
What **should** happen, observable and specific. Its own field.

### Actual result
What **does** happen, observable and specific (messages, values, URL, console/network errors). Its own field.

> Expected and Actual are always **separate fields**. Never merge them into one sentence like "should open checkout but nothing happens".

### Severity
One of **Critical / High / Medium / Low**, **with a one-line justification**.

| Level | Use when |
|---|---|
| **Critical** | Core flow blocked with no workaround, or data loss / security / payment impact. |
| **High** | Major feature wrong or broken, workaround difficult or incorrect results shown (e.g. wrong totals). |
| **Medium** | Feature partly wrong, workaround exists, or validation missing without direct harm. |
| **Low** | Cosmetic or minor (title, typo, missing icon). |

Example: "**High** — users cannot proceed from cart to checkout, so no order can be placed through the normal flow."

### Evidence
- **Trace:** path to the Playwright `trace.zip` and the step that shows the defect (and how to open it: `npx playwright show-trace <path>`).
- **Screenshot / video:** path(s), with a one-line caption of what each shows.
- **Other:** relevant console errors, failing network requests, or the failing assertion text.
- Reference files by path. Never paste secrets or credentials into a report.

## Rules
- Facts only: no blame, no guessing at the cause unless labelled "Suspected cause".
- Use the correct behaviour from the test case or requirements for Expected, not the current behaviour.
- Link the related test case ID (e.g. `LOGIN-NEG-04`) and any exploration-notes entry.
- Do not bundle unrelated issues into one report.

## Final self-check (mandatory)
Before delivering, ask: **"Could a developer reproduce this from the steps alone?"**
- If **no**, or if you are unsure, the report is **not done**. Fix the steps and check again.
- Also confirm: title is behavioural, Expected and Actual are separate, severity has a justification, evidence paths exist and open correctly.
