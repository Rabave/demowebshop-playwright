import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.locator('#Email').fill(email);
    await this.page.locator('#Password').fill(password);
    await this.page.getByRole('button', { name: 'Log in' }).click();
    await expect(
      this.page.getByRole('link', { name: email }),
      'Login failed or account header not visible'
    ).toBeVisible();
  }
}


