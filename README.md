## Playwright QA Pre‑Interview Assessment (TypeScript)

This repository contains a Playwright + TypeScript setup using Page Object Model (POM), a custom JSON reporter, and an end-to-end test automating a small e‑commerce flow on Demo Web Shop.

### What’s included
- `playwright.config.ts`: TypeScript config with headed and headless projects
- POMs in `pages/`: `LoginPage`, `BooksPage`, `CartPage`, `CheckoutPage`
- E2E test: `tests/e2e/ecommerce-flow.spec.ts`
- Custom JSON reporter: `reporters/json-reporter.ts` writing to `test-results/custom-report.json`

### Prerequisites
- Node.js 18+

### Setup
```bash
yarn install
yarn install:browsers
```
Or with npm:
```bash
npm install
npx playwright install --with-deps
```

### Run tests
- Headless (default):
```bash
yarn test
```
Or with npm:
```bash
npm run test
```
- Headed:
```bash
yarn test:headed
```
Or with npm:
```bash
npm run test:headed
```
- Headless explicitly:
```bash
yarn test:headless
```
Or with npm:
```bash
npm run test:headless
```
- View HTML report:
```bash
yarn report
```

### Custom reporter output
After a run, JSON results are written to:
```
test-results/custom-report.json
```

### Test data
- Site: `https://demowebshop.tricentis.com`
- Username: `test11nov@test.com`
- Password: `123456`

### Structure
```
playwright.config.ts
pages/
  LoginPage.ts
  BooksPage.ts
  CartPage.ts
  CheckoutPage.ts
reporters/
  json-reporter.ts
tests/
  e2e/
    ecommerce-flow.spec.ts
```
