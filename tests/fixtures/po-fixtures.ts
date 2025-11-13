import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { BooksPage } from '../../pages/BooksPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';

type POMFixtures = {
  loginPage: LoginPage;
  booksPage: BooksPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<POMFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  booksPage: async ({ page }, use) => {
    await use(new BooksPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect };


