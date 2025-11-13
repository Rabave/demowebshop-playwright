import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class CartPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart');
  }

  async getCartQuantity(): Promise<number> {
    const qtyText = await this.page.locator('.cart-qty').innerText();
    const match = qtyText.match(/\((\d+)\)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  async assertProductInCart(productName: string): Promise<void> {
    await expect(
      this.page.locator('.cart').getByRole('link', { name: productName }),
      `Expected product "${productName}" to be present in cart`
    ).toBeVisible();
  }

  async proceedToCheckout(): Promise<void> {
    const termsCheckbox = this.page.locator('#termsofservice');
    if (await termsCheckbox.isVisible()) {
      await termsCheckbox.check();
    }
    await this.page.getByRole('button', { name: 'Checkout' }).click();
  }

  async clearCart(): Promise<void> {
    const removeCheckboxes = this.page.locator('input[name="removefromcart"]');
    const count = await removeCheckboxes.count();
    if (count === 0) return;
    for (let i = 0; i < count; i += 1) {
      await removeCheckboxes.nth(i).check({ force: true });
    }
    const updateBtn =
      this.page.getByRole('button', { name: 'Update shopping cart' }).first() ??
      this.page.locator('input[value="Update shopping cart"]').first();
    await updateBtn.click();
    await expect
      .poll(async () => this.getCartQuantity(), {
        message: 'Cart should be empty after clearing',
        intervals: [250, 500, 750, 1000],
        timeout: 7000,
      })
      .toBe(0);
  }
}


