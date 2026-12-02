# Skill: Test Case Design

Follow these instructions whenever asked to design test cases for a feature. Output a complete **test matrix**, not a loose list of ideas.

## Inputs
1. **The feature** (e.g. Login, Cart, Checkout).
2. **The exploration notes** — `exploration-notes.md`, the section for that feature (Flows, Selectors, Surprises).

If the notes for the feature are missing, stop and ask for exploration first. Do not guess from generic knowledge of how such features usually work.

## Process
1. Read the feature's **Flows** to learn the real steps, fields and buttons.
2. Read **Surprises** to find known bugs and unvalidated inputs.
3. List every input and rule in the feature (each field, button, limit, calculation).
4. For each one, write cases in all three categories below.
5. Add a regression case for every known bug (see "Known bugs").
6. Self-check against the checklist at the end before replying.

## Categories (all three required for every feature)

| Category | Meaning | Examples |
|---|---|---|
| **Positive** | The feature works as intended with valid input. | Valid login; add item and total updates; valid card places order. |
| **Negative** | Invalid input is rejected with a clear error. | Empty fields, wrong password, letters in a card number, malformed email. |
| **Edge** | Boundaries and extremes. | Quantity 0, 1, and just below minimum (`-1`); max length; past or invalid expiry (`13/20`); very large values. |

A feature with fewer than three categories is incomplete. If a category truly does not apply, say so explicitly and why.

## Case format
Use this structure for every case, with no exceptions:

| Field | Content |
|---|---|
| **ID** | `<FEATURE>-<CATEGORY>-<NN>`, e.g. `LOGIN-NEG-02`. Categories: `POS`, `NEG`, `EDGE`. Numbers are unique per feature. |
| **Title** | Describes behaviour: *"Login rejects empty password"*. Never "Test 1" or "Login test". |
| **Preconditions** | State needed before step 1 (page, logged-in or not, cart contents). |
| **Steps** | Numbered, concrete, using real field and button names from the notes. |
| **Expected result** | The *correct* behaviour, observable and specific (message, URL, value, element state). |

Keep each case to one behaviour. Expected results describe how the app **should** behave, not how the buggy app currently behaves.

## Coverage rules
- **Tie every case to the real app.** Use the actual labels, buttons, values and prices from the exploration notes (e.g. "Wireless Headphones, \$89.99, 20% OFF").
- **Cover every field** in the feature with at least one Negative or Edge case.
- **Cover every calculation** (subtotal, discount, shipping, total) with a Positive case and a boundary case.
- **Cover the page-level behaviour** noted in the exploration (page title, navbar visibility, button actions).
- Do not invent features the app does not have (e.g. no promo field exists, so no promo-code cases unless flagged as "not testable").

## Known bugs
Every item in the notes' **Surprises** must become a planned regression case:
- Mark it with the tag `[KNOWN BUG]` in the title or a `Bug` line, and link the Surprise it comes from.
- Its expected result is the **correct** behaviour, so the case is expected to **fail** until the bug is fixed.
- List these in a separate "Regression candidates" table at the end of the matrix.

## Output structure
1. One-line feature summary and source notes section.
2. Matrix grouped by **Positive**, **Negative**, **Edge**, each case in the format above.
3. **Regression candidates** (known bugs).
4. **Not testable / open questions** (missing features, unclear rules).
5. Case counts per category.

## Checklist before replying
- [ ] All three categories present with at least one case each.
- [ ] Every case has ID, title, preconditions, steps, expected result.
- [ ] Titles describe behaviour.
- [ ] All steps and values come from the exploration notes.
- [ ] Every known bug has a regression case.
- [ ] No test code written unless asked; this skill produces design only.
