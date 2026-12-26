# Project2 Advanced — AI-assisted Playwright QA

**Author: Tahreem Fatima** | JavaScript • Playwright • GitHub Actions • machine learning

Built on the original Project2 (login, dynamic controls, checkboxes). This upgrade adds negative and edge cases, reusable page objects, data-driven testing, HTTP checks, tagged smoke coverage, and an ML-powered custom failure-triage reporter.

## Quick start (Windows / VS Code)

Extract the ZIP to a new folder and open **Project2-Advanced** in VS Code. Use Node.js 20+ (22 recommended). In Terminal > New Terminal:

```powershell
npm ci
npx playwright install chromium
npm run test:headed
```

Use `npm test` for faster headless execution. Open the Playwright report:

```powershell
npm run report
```

Open `ai-report/index.html` in your browser using File Explorer.

**Default target:** an original local QA Practice Lab fixture that starts/stops automatically on port 4173. This avoids external-site slowness and makes mentor demonstrations repeatable. It implements the test contracts, not the actual Herokuapp website. To run the same scenarios on the original public target, use `npm run test:live` (or `npm run test:live -- --headed`). Live site/network failures remain possible; do not claim the local pass proves the public site works. The HTTP redirect checks depend on the external site's behavior.

## 13 automated scenarios

| ID | Coverage | Type |
|---|---|---|
| TC01 | Valid login and secure area | Positive / smoke |
| TC02 | Remove/add dynamic checkbox with completion checks | Dynamic UI / smoke |
| TC03 | Default checkbox states and toggle | UI / smoke |
| TC04 | Invalid username | Negative, data-driven |
| TC05 | Invalid password | Negative, data-driven |
| TC06 | Empty username and password | Edge, data-driven |
| TC07 | Empty password | Edge, data-driven |
| TC08 | Logout and rejected post-logout secure access | Session |
| TC09 | Direct secure access without authentication | Security-related functional / smoke |
| TC10 | Enable/disable dynamic text input | Dynamic UI |
| TC11 | Independent checkbox state | UI edge |
| TC12 | Login endpoint status, content type and content | HTTP smoke |
| TC13 | Unauthenticated secure-route HTTP redirect | HTTP |

TC09/TC13 are functional authorization checks, not a comprehensive security audit. TC12/TC13 are HTTP checks, not full REST API contract testing.

## Advanced QA framework

- Page Object Model: reusable login and dynamic-control operations in `pages/`.
- Data-driven negative login cases in `fixtures/credentials.js`.
- Web-first assertions, role-based locators, explicit page readiness and named test steps.
- Isolated test browser contexts, smoke suite: `npm run test:smoke`.
- Failure screenshot, video and trace; HTML reports.
- CI runs tests on push and pull requests, uploads HTML and AI reports.
- Local fixture and original public site modes.

## AI failure analysis (no API key needed)

`ai/model.js` fits a small supervised multinomial Naive Bayes text classifier to labeled synthetic QA failure examples. It classifies Playwright error messages as assertion mismatch, missing/ambiguous locator, synchronization timeout, network/HTTP, or browser/infrastructure. Low evidence returns "Needs investigation." Its recommendations come from a curated category-to-action mapping, not a generative LLM. Model scores are uncalibrated; the training corpus is tiny, and predictions do NOT establish root cause. No error data is sent to third parties.

The custom reporter runs after every test, records all attempts (including recovered retries), and saves HTML and JSON to `ai-report/`.

### Independent intentional failure demo — does not break regression

```powershell
npm run demo:failure
```

One deliberately wrong assertion fails by design. This command is **expected to exit nonzero**. It is excluded from normal regression, so you never need to edit existing tests to demo failure capture. Open:

```powershell
npm run report:failure
```

Open `failure-ai-report/index.html` in File Explorer to see AI category, matched terms, model score and suggested investigation. This isolated run does not overwrite normal Playwright or AI reports.

`npm run test:ai` runs 6 illustrative model checks. `npm run test:fixture` checks fixture HTTP/auth contracts. These are development sanity checks, not a production accuracy benchmark.

## Mentor demo (3–4 minutes)

1. Show the 13 tests and reusable page objects.
2. Run `npm run test:headed` to show browser execution on the controlled fixture.
3. Open the HTML report using `npm run report`; press Ctrl+C in that report terminal before issuing another command.
4. Run `npm run demo:failure`. Show the failure screenshot, video and trace with `npm run report:failure`.
5. Open `failure-ai-report/index.html`; explain the AI classification and recommendation.
6. Show the workflow file and explain GitHub Actions. The updated code must be tested and pushed by the owner before the new workflow can execute on GitHub.

## Optional GitHub update

This ZIP is a clean, standalone upgrade, not a Git repository. Your existing GitHub account/repository is unchanged. Back up Project2. Only after the upgrade works, merge the new files into your existing cloned repository, preserving the .git directory and removing the obsolete original spec and duplicate config-export file from the test folder. Review `git status` and `git diff`; commit only intended files. Do not upload node_modules or generated reports.

## Validation of this delivered version

Verified in the build environment using a locally available alternate Chromium executable:
- 13/13 controlled regression scenarios passed (5.9 seconds, headless).
- All six illustrative ML checks and the fixture contract check passed.
- The isolated intentional failure returned one expected failure, captured screenshot, video and trace, and was classified as Assertion mismatch.
- The original remote Herokuapp run and the upgraded GitHub Actions run have not been verified. The user must run those separately if needed.

## Project Evolution

### August 25, 2026 - Initial Version
- Basic Playwright automation with 3 test cases.
- Initial GitHub repository and CI/CD setup.
- [View original version](https://github.com/tahreemfatimaTF/playwright-automation/tree/b872588)

### December 2026 - Advanced Version
- Expanded coverage to 13 automated test cases.
- Page Object Model and data-driven testing.
- UI and HTTP endpoint testing.
- AI-powered failure classification using Naive Bayes.
- HTML reports, screenshots, videos and execution traces.
- All 13 regression tests passed in the local test environment.
- Enhanced GitHub Actions workflow.
