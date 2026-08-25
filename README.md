# Playwright Automation Testing Project

This project demonstrates end-to-end web automation testing using Playwright with JavaScript and GitHub Actions for CI/CD.

## Technologies Used

- Playwright
- JavaScript
- Node.js
- Git
- GitHub
- GitHub Actions

## Automated Test Scenarios

The project currently contains 3 automated test cases:

1. **TC01 - Login with valid credentials**
   - Verifies successful login using valid credentials.
   - Validates URL, success message, and logout option.

2. **TC02 - Add and remove a dynamic list element**
   - Verifies adding a dynamic element.
   - Verifies successful removal of the element.

3. **TC03 - Checkbox state toggle and verification**
   - Verifies checkbox selection and state changes.

## Run Tests

Install dependencies:

npm install

Install Playwright browsers:

npx playwright install

Run the automated tests:

npx playwright test

## View Playwright Report

After running the tests locally:

npx playwright show-report

## CI/CD Integration

GitHub Actions is configured to automatically:

- Install project dependencies
- Install Playwright browsers
- Execute Playwright automated tests
- Generate the Playwright HTML report
- Upload the test report as a GitHub Actions artifact

The workflow runs automatically when code is pushed to the repository.

## Test Results

Current automated test execution:

- Total Tests: 3
- Passed: 3
- Failed: 0

## Author

Tahreem Fatima
