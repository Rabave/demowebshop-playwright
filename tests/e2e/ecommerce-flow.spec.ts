import { test, expect } from '../fixtures/po-fixtures';
import { USER_EMAIL, USER_PASSWORD } from '../data/credentials';

test.describe('E-commerce flow - Demo Web Shop', () => {
  test('Login, add items, verify cart, and checkout successfully', async ({ page, loginPage, booksPage, cartPage, checkoutPage }) => {

    await test.step('Login with valid credentials', async () => {
      await loginPage.goto();
      await loginPage.login(USER_EMAIL, USER_PASSWORD);
    });

    await test.step('Ensure cart is empty', async () => {
      await cartPage.goto();
      await cartPage.clearCart();
    });

    await test.step('Add two products to cart from Books category', async () => {
      await booksPage.goto();
      // Choose two simple products that do not require configuration
      await booksPage.addProductToCartByName('Computing and Internet');
      await booksPage.addProductToCartByName('Fiction');
    });

    await test.step('Verify cart quantity and product details', async () => {
      await cartPage.goto();
      await expect
        .poll(async () => cartPage.getCartQuantity(), {
          message: 'Expected cart quantity to be 2 after adding two products',
          intervals: [500, 1000],
          timeout: 10000,
        })
        .toBe(2);
      await cartPage.assertProductInCart('Computing and Internet');
      await cartPage.assertProductInCart('Fiction');
    });

    await test.step('Complete checkout and assert success message', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.confirmOrder();
      await expect(page.locator('.order-completed .title strong')).toHaveText(
        'Your order has been successfully processed!'
      );
    });
  });
});


