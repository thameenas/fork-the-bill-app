import { expect, type Page } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Given, When, Then } from '../support/fixtures';
import { blurryPhoto, makeBill, photoOf, type BillItem } from '../support/photo';
import type { Charge } from '../support/bill-page';

type Photo = ReturnType<typeof photoOf>;

async function upload(page: Page, payer: string, photo: Photo) {
  await page.goto('/');
  // Retried because typing before the page is ready is lost.
  await expect(async () => {
    await page.getByLabel('Who paid the bill?').fill('');
    await page.getByLabel('Who paid the bill?').fill(payer);
    await expect(page.getByRole('button', { name: 'Select File' })).toBeEnabled({ timeout: 500 });
  }).toPass();
  await page.locator('input[type="file"]').setInputFiles(photo);
  await page.getByRole('button', { name: 'Submit Receipt' }).click();
}

async function uploadBill(page: Page, payer: string, photo: Photo) {
  await upload(page, payer, photo);
  await page.waitForURL(/\/[a-z]+-[a-z]+-[a-z]+/);
  return page.url();
}

// --- uploading ---
Given(
  '{word} uploads a bill from {string} with tax {string} and service charge {string}:',
  async ({ page, world }, payer: string, restaurant: string, tax: string, service: string, table: DataTable) => {
    const items = table.hashes() as unknown as BillItem[];
    world.billUrl = await uploadBill(page, payer, photoOf(makeBill(restaurant, items, tax, service)));
  },
);
Given(
  'a bill with {string} for {string} and {string} for {string}',
  async ({ page, world }, item1: string, price1: string, item2: string, price2: string) => {
    const items = [
      { name: item1, price: price1, quantity: '1' },
      { name: item2, price: price2, quantity: '1' },
    ];
    world.billUrl = await uploadBill(page, 'Priya', photoOf(makeBill('Test Cafe', items, '40.00', '20.00')));
  },
);
Given(
  'a bill without tax for {int} {string} costing {string}',
  async ({ page, world }, quantity: number, name: string, price: string) => {
    const items = [{ name, price, quantity: String(quantity) }];
    world.billUrl = await uploadBill(page, 'Priya', photoOf(makeBill('Test Cafe', items)));
  },
);
When('Priya uploads a photo that cannot be read', async ({ page }) => {
  await upload(page, 'Priya', blurryPhoto());
});
Then('Priya is told the receipt could not be processed', async ({ page }) => {
  await expect(page.getByText(/failed to process/i)).toBeVisible();
});

// --- opening ---
When('someone opens a link to a bill that does not exist', async ({ page }) => {
  await page.goto('/no-such-bill');
});
Then('they see an error and a way back home', async ({ page }) => {
  await expect(page.getByText(/error|not found/i).first()).toBeVisible();
  await page.getByRole('button', { name: 'Go Home' }).click();
  await expect(page.getByRole('heading', { name: 'Fork The Bill' })).toBeVisible();
});
When('{word} opens the bill', async ({ friend }, who: string) => {
  await friend(who);
});
When('{word} refreshes the page', async ({ friend }, who: string) => {
  await (await friend(who)).refresh();
});

// --- joining ---
When('{word} joins the bill', async ({ friend }, who: string) => {
  await (await friend(who)).join(who);
});
Then('{word} is still joined', async ({ friend }, who: string) => {
  const bill = await friend(who);
  await expect(bill.page.getByLabel('Your name')).toHaveValue(who);
  await expect(bill.page.getByText("You've joined this expense")).toBeVisible();
  await expect(bill.status(who)).toBeVisible();
});

// --- claiming ---
When('{word} claims {string}', async ({ friend }, who: string, item: string) => {
  await (await friend(who)).claim(item);
});
When('{word} claims portion {string} of {string}', async ({ friend }, who: string, portion: string, item: string) => {
  await (await friend(who)).claim(item, portion);
});
When('{word} claims all {int} portions of {string}', async ({ friend }, who: string, count: number, item: string) => {
  const bill = await friend(who);
  for (let n = 1; n <= count; n++) await bill.claim(item, `${n} of ${count}`);
});
When('{word} unclaims {string}', async ({ friend }, who: string, item: string) => {
  await (await friend(who)).unclaim(item);
});
Then('{word} sees {string} claimed by {string}', async ({ friend }, who: string, item: string, names: string) => {
  const card = (await friend(who)).item(item);
  for (const name of names.split(', ')) {
    await expect(card.getByText(name, { exact: true })).toBeVisible();
  }
});
Then('{word} sees {string} claimed by nobody', async ({ friend }, who: string, item: string) => {
  await expect((await friend(who)).item(item).getByText('Claimed by:')).toHaveCount(0);
});
Then(
  '{word} sees {string} claimed by {string} within {int} seconds without refreshing',
  async ({ friend }, who: string, item: string, name: string, seconds: number) => {
    const card = (await friend(who)).item(item);
    await expect(card.getByText(name, { exact: true })).toBeVisible({ timeout: seconds * 1000 });
  },
);

// --- editing ---
When(
  '{word} changes {string} to {string} costing {string}',
  async ({ friend }, who: string, item: string, newName: string, price: string) => {
    await (await friend(who)).editItem(item, newName, price);
  },
);
When(
  '{word} adds {int} {string} costing {string} in total',
  async ({ friend }, who: string, quantity: number, item: string, price: string) => {
    await (await friend(who)).addItem(item, price, String(quantity));
  },
);
When('{word} deletes {string}', async ({ friend }, who: string, item: string) => {
  await (await friend(who)).deleteItem(item);
});
When(
  /^(\w+) changes the (tax|service charge|discount) to "([^"]+)"$/,
  async ({ friend }, who: string, charge: string, amount: string) => {
    await (await friend(who)).changeCharge(charge as Charge, amount);
  },
);
Then(
  /^(\w+) sees the (tax|service charge|discount) as "([^"]+)"$/,
  async ({ friend }, who: string, charge: string, amount: string) => {
    await expect((await friend(who)).charge(charge as Charge)).toContainText(`₹${amount}`);
  },
);

// --- what people see ---
Then('{word} sees the restaurant {string} paid by {string}', async ({ friend }, who: string, place: string, payer: string) => {
  const { page } = await friend(who);
  await expect(page.getByRole('heading', { name: place, exact: true })).toBeVisible();
  await expect(page.getByText(`Paid by ${payer}`)).toBeVisible();
});
Then('{word} sees these items:', async ({ friend }, who: string, table: DataTable) => {
  const bill = await friend(who);
  await expect(bill.page.getByTestId('item')).toHaveCount(table.hashes().length);
  for (const { name, price, portion } of table.hashes()) {
    await expect(bill.item(name, portion || undefined)).toContainText(`₹${price}`);
  }
});
Then('{word} does not see {string}', async ({ friend }, who: string, item: string) => {
  await expect((await friend(who)).item(item)).toHaveCount(0);
});
Then('{word} sees the bill total {string}', async ({ friend }, who: string, total: string) => {
  await expect((await friend(who)).billTotal).toHaveText(`Total: ₹${total}`);
});
Then('{word} sees that {word} owes {string}', async ({ friend }, who: string, person: string, amount: string) => {
  await expect((await friend(who)).share(person)).toContainText(`₹${amount}`);
});
Then('{word} sees the shares add up to {string}', async ({ friend }, who: string, total: string) => {
  await expect((await friend(who)).splitTotal).toHaveText(`₹${total}`);
});

// --- done / pending ---
When('{word} marks themselves as {word}', async ({ friend }, who: string, state: string) => {
  await (await friend(who)).page.getByRole('button', { name: `Mark as ${state}` }).click();
});
Then('{word} sees that {word} is {word}', async ({ friend }, who: string, person: string, state: string) => {
  await expect((await friend(who)).status(person).getByText(state, { exact: true })).toBeVisible();
});

// --- sharing ---
When('{word} copies the link', async ({ friend }, who: string) => {
  const { page } = await friend(who);
  await page.getByRole('button', { name: 'Copy Link' }).click();
  await expect(page.getByRole('button', { name: 'Link Copied!' })).toBeVisible();
});
Then('the copied link by {word} opens the same bill', async ({ friend, world }, who: string) => {
  const { page } = await friend(who);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(world.billUrl);
});
Then('{word} can show a QR code', async ({ friend }, who: string) => {
  const { page } = await friend(who);
  await page.getByRole('button', { name: 'Show QR' }).click();
  await expect(page.getByText('Scan to join this bill')).toBeVisible();
});

// --- when things go wrong ---
When('saving stops working for {word}', async ({ friend }, who: string) => {
  const { page } = await friend(who);
  // Reading the bill still works; anything that changes it fails.
  await page.route('**/expense/**', (route) =>
    route.request().method() === 'GET' ? route.fallback() : route.abort(),
  );
});
When(/^(\w+) tries to (join|claim|save)$/, async ({ friend }, who: string, action: string) => {
  const bill = await friend(who);
  const failed = bill.page.waitForEvent('requestfailed');
  if (action === 'join') {
    await bill.enterName('Somebody New');
    await bill.pressJoin();
  } else if (action === 'claim') {
    await bill.pressClaim('Pizza');
  } else {
    await bill.changeCharge('tax', '99');
  }
  await failed;
});
Then('{word} sees an error message', async ({ friend }, who: string) => {
  const { page } = await friend(who);
  await expect(page.getByText(/fail|couldn.t|could not|try again|went wrong|error/i).first()).toBeVisible();
});
