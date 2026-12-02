# Skill: Flake Triage

Follow these instructions whenever given a failing test. Goal: decide **REAL BUG** or **FLAKY TEST** with evidence, then act on the decision. Do not conclude before completing every step below.

## Inputs
The failing test (file and title), its error output, and its trace if available. If the trace is missing, re-run with `--trace on` first.

## Checklist (work through in order)

### 1. Consistency
Does it fail every run, or only sometimes?
- **Fails every run** → leans **real bug**.
- **Fails only sometimes** → leans **flaky**.
- **Unclear or only one run seen** → **ask the user to approve re-running** the test a few times before going further, e.g. `npx playwright test <file> -g "<title>" --repeat-each=10 --workers=1`. Also run it once in parallel (default workers) and once alone, to expose isolation problems. Report the pass/fail count (e.g. "7/10 passed").
- Do not classify on a single run unless the failure is obviously deterministic (a clear assertion on a wrong value).

### 2. Cause
What does the failure actually show?
- **App behaving wrong:** wrong value, missing element that never appears, no response to a click, wrong page or total, console or network error from the app.
- **Test at fault:** timeout waiting for something that does appear later, race with an animation or data load, fragile or ambiguous locator (strict-mode violation, `nth()` on shifting content), dependence on another test's state or order, stale test data, hardcoded wait.

### 3. Evidence (trace)
Open the trace (`npx playwright show-trace <trace.zip>`) at the failing step and check:
- Was the app **genuinely in a broken state** (screenshot and DOM show the wrong result even after waiting)? → real bug.
- Or was the test **confused or too early** (element appears moments later, wrong element matched, page still loading, state left by a previous test)? → flaky.
- Check network and console for app errors, and the action log for what Playwright was waiting on.
- Quote what you saw (step, snapshot, error text), not just a conclusion.

### 4. Classification
State it plainly, in one line: **"REAL BUG"** or **"FLAKY TEST"**, plus a confidence note and the evidence behind it. If still undecidable after the checks, say **"UNDETERMINED"**, explain what is missing, and request the specific extra run or data needed. Do not guess.

### 5. Recommendation
- **REAL BUG** → follow `skills/bug-reporting.md` to write the report. Do not change the test to hide the failure.
- **FLAKY TEST** → name the **specific fix** and do not file a bug:
  - Fragile or ambiguous locator → use `getByRole` / `getByLabel`, or scope to a container.
  - Sleep or `waitForTimeout` → remove it; use a web-first assertion on the real condition.
  - Racing a load or animation → wait for the specific element, URL or response.
  - Isolation problem (order or shared state) → give each test its own setup or fixture.
  - Unstable test data or environment → make the data deterministic.
- Never "fix" flakiness by adding retries or longer timeouts alone. Those hide the cause.

## Known-bug note
A test marked `test.fail()` / `@known-bug` that fails is **expected**, so it is not a flake. If one starts passing, the bug may be fixed: flag it for removing the marker.

## Output format
1. **Test:** file and title.
2. **Consistency:** runs and results.
3. **Cause:** app or test, with the evidence.
4. **Trace findings:** what the trace showed.
5. **Classification:** REAL BUG / FLAKY TEST (/ UNDETERMINED).
6. **Recommendation:** bug report via `bug-reporting`, or the specific fix.

## Self-check
- [ ] Ran or requested enough runs to judge consistency.
- [ ] Read the trace, not just the error message.
- [ ] Classification is stated explicitly with evidence.
- [ ] Flaky → a specific fix is named and no bug is filed. Real bug → the bug-reporting skill is used.
