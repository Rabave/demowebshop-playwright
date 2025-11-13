import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class BooksPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto('/books');
  }

  async addProductToCartByName(productName: string): Promise<void> {
    const beforeQty = await this.getHeaderCartQuantity();
    const item = this.page.locator('.product-item').filter({
      has: this.page.getByRole('link', { name: productName }),
    });
    await item.getByRole('button', { name: 'Add to cart' }).click();
    const toast = this.page.locator('.bar-notification.success');
    await toast.waitFor({ state: 'visible' });
    // Try to dismiss the toast if a close control exists, then ensure it hides
    await toast.locator('.close').click({ trial: false }).catch(() => {});
    await toast.waitFor({ state: 'hidden' }).catch(() => {});
    await expect
      .poll(async () => this.getHeaderCartQuantity(), {
        message: 'Cart quantity should increment after adding a product',
        intervals: [250, 500, 750, 1000],
        timeout: 7000,
      })
      .toBe(beforeQty + 1);
  }

  private async getHeaderCartQuantity(): Promise<number> {
    const qtyText = await this.page.locator('.cart-qty').innerText().catch(() => '(0)');
    const match = qtyText.match(/\((\d+)\)/);
    return match ? parseInt(match[1], 10) : 0;
  }
}


