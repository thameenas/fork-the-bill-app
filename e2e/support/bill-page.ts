import { expect, type Page } from '@playwright/test';

export type Charge = 'tax' | 'service charge' | 'discount';

/** Everything a person can see and do on the bill page. */
export class BillPage {
  constructor(readonly page: Page) {}

  // --- finding things ---
  item(name: string, portion?: string) {
    const card = this.page
      .getByTestId('item')
      .filter({ has: this.page.getByRole('heading', { name, exact: true }) });
    return portion ? card.filter({ hasText: portion }) : card;
  }
  /** An item while the bill is being edited, when its name is in a text box. */
  private editableItem(name: string) {
    return this.page
      .getByTestId('item')
      .filter({ has: this.page.locator(`input[type="text"][value="${name}"]`) });
  }
  charge(charge: Charge) {
    return this.page.getByTestId(`${charge.replace(' ', '-')}-row`);
  }
  status(person: string) {
    return this.page
      .getByTestId('status-person')
      .filter({ has: this.page.getByText(person, { exact: true }) });
  }
  share(person: string) {
    return this.page
      .getByTestId('summary-person')
      .filter({ has: this.page.getByRole('heading', { name: person, exact: true }) });
  }
  get splitTotal() {
    return this.page.getByTestId('summary-total');
  }
  get billTotal() {
    return this.page.getByText(/^Total: ₹/);
  }

  // --- doing things ---
  async open(url: string) {
    await this.page.goto(url);
    await this.loaded();
  }
  async refresh() {
    await this.page.reload();
    await this.loaded();
  }
  async loaded() {
    await expect(this.billTotal).toBeVisible();
  }
  async enterName(name: string) {
    await this.page.getByLabel('Your name').fill(name);
  }
  async pressJoin() {
    await this.page.getByRole('button', { name: 'Join', exact: true }).click();
  }
  async join(name: string) {
    await this.enterName(name);
    await this.pressJoin();
    await expect(this.status(name)).toBeVisible();
  }
  async pressClaim(name: string, portion?: string) {
    await this.item(name, portion).getByRole('button', { name: 'Claim', exact: true }).click();
  }
  async claim(name: string, portion?: string) {
    await this.pressClaim(name, portion);
    await expect(this.item(name, portion).getByRole('button', { name: 'Unclaim' })).toBeVisible();
  }
  async unclaim(name: string) {
    await this.item(name).getByRole('button', { name: 'Unclaim', exact: true }).click();
    await expect(this.item(name).getByRole('button', { name: 'Claim', exact: true })).toBeVisible();
  }

  async startEditing() {
    await this.page.getByRole('button', { name: 'Add/Edit Items' }).click();
  }
  async pressSave() {
    await this.page.getByRole('button', { name: 'Save Changes' }).click();
  }
  async save() {
    await this.pressSave();
    // The edit button comes back only once the save has worked.
    await expect(this.page.getByRole('button', { name: 'Add/Edit Items' })).toBeVisible();
  }
  async editItem(name: string, newName: string, newPrice: string) {
    await this.startEditing();
    const card = this.editableItem(name);
    await card.locator('input[type="number"]').fill(newPrice);
    await card.locator('input[type="text"]').fill(newName); // last: the card is found by name
    await this.save();
  }
  async addItem(name: string, price: string, quantity: string) {
    await this.startEditing();
    await this.page.getByPlaceholder('Enter new item name').fill(name);
    await this.page.getByPlaceholder('Price').fill(price);
    await this.page.getByPlaceholder('Qty').fill(quantity);
    await this.page.getByRole('button', { name: 'Add', exact: true }).click();
    await this.save();
  }
  async deleteItem(name: string) {
    await this.startEditing();
    await this.editableItem(name).getByRole('button', { name: '×' }).click();
    await expect(this.editableItem(name)).toHaveCount(0);
    await this.save();
  }
  async changeCharge(charge: Charge, amount: string) {
    const row = this.charge(charge);
    await row.getByRole('button', { name: 'Edit' }).click();
    await row.locator('input').fill(amount);
    await row.getByRole('button', { name: '✓' }).click();
  }
}
