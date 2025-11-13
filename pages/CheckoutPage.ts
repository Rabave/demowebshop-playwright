import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class CheckoutPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private async clickStep(options: {
    buttonOnclick: string;
    nextButtonOnclick?: string;
    addressSelectSelector?: string;
    ensureRadioName?: string;
  }): Promise<void> {
    const { buttonOnclick, nextButtonOnclick, addressSelectSelector, ensureRadioName } = options;
    if (nextButtonOnclick) {
      const nextVisible = await this.page
        .locator(`input[type="button"][onclick="${nextButtonOnclick}"]`)
        .isVisible()
        .catch(() => false);
      if (nextVisible) return;
    }
    if (addressSelectSelector) {
      if (await this.page.locator(addressSelectSelector).isVisible().catch(() => false)) {
        const current = await this.page.locator(addressSelectSelector).inputValue().catch(() => '');
        if (!current) {
          await this.page.locator(addressSelectSelector).selectOption({ index: 1 }).catch(() => {});
        }
      }
    }
    if (ensureRadioName) {
      const radios = this.page.locator(`input[name="${ensureRadioName}"]`);
      if ((await radios.count()) > 0) {
        const anyChecked = await radios
          .evaluateAll(inputs => inputs.some(i => (i as HTMLInputElement).checked))
          .catch(() => false);
        if (!anyChecked) {
          await radios.first().check().catch(() => {});
        }
      }
    }
    const btn = this.page.locator(`input[type="button"][onclick="${buttonOnclick}"]`);
    await btn.scrollIntoViewIfNeeded().catch(() => {});
    const enabledBtn = btn.locator(':not([disabled])');
    const enabled = await enabledBtn.isVisible().catch(() => false);
    if (enabled) {
      await expect(enabledBtn).toBeEnabled({ timeout: 15000 });
      await enabledBtn.click();
    } else {
      await btn.click({ force: true });
    }
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  private async clickBillingContinue(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'Billing.save()',
      nextButtonOnclick: 'Shipping.save()',
      addressSelectSelector: '#billing-address-select',
    });
  }

  private async clickShippingContinue(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'Shipping.save()',
      nextButtonOnclick: 'ShippingMethod.save()',
      addressSelectSelector: '#shipping-address-select',
    });
  }

  private async clickShippingMethodContinue(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'ShippingMethod.save()',
      nextButtonOnclick: 'PaymentMethod.save()',
      ensureRadioName: 'shippingoption',
    });
  }

  private async clickPaymentMethodContinue(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'PaymentMethod.save()',
      nextButtonOnclick: 'PaymentInfo.save()',
      ensureRadioName: 'paymentmethod',
    });
  }

  private async clickPaymentInfoContinue(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'PaymentInfo.save()',
      nextButtonOnclick: 'ConfirmOrder.save()',
    });
  }

  private async clickConfirmOrder(): Promise<void> {
    await this.clickStep({
      buttonOnclick: 'ConfirmOrder.save()',
    });
  }

  private async clickContinue(): Promise<void> {
    const candidates = this.page.locator('button:has-text("Continue"), input[type="button"][value="Continue"]');
    const enabledBtn = candidates.locator(':not([disabled])').first();
    await enabledBtn.waitFor({ state: 'visible', timeout: 30000 });
    await expect(enabledBtn).toBeEnabled({ timeout: 30000 });
    await enabledBtn.click();
    // Allow DOM/network to settle between steps
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async confirmOrder(): Promise<void> {
    // Default addresses and methods are presumed to be preselected; just continue through steps.
    await this.clickBillingContinue();
    await this.clickShippingContinue();
    await this.clickShippingMethodContinue();
    await this.clickPaymentMethodContinue();
    await this.clickPaymentInfoContinue();
    await this.clickConfirmOrder();

    // Success assertion
    await expect(this.page.locator('.order-completed .title strong'), 'Order success message not visible').toHaveText(
      'Your order has been successfully processed!'
    );
  }
}


