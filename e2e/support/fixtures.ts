import type { APIResponse, BrowserContext } from '@playwright/test';
import { test as base, createBdd } from 'playwright-bdd';
import { BillPage } from './bill-page';

export const API = 'http://localhost:8180';

interface World {
  /** Link to this scenario's bill, once it has been uploaded. */
  billUrl: string;
  response?: APIResponse;
}

type Fixtures = {
  world: World;
  /** Gives each friend their own separate browser, opened on the bill. */
  friend: (who: string) => Promise<BillPage>;
};

export const test = base.extend<Fixtures>({
  world: async ({}, use) => {
    await use({ billUrl: '' });
  },
  friend: async ({ browser, world, baseURL }, use) => {
    const friends = new Map<string, BillPage>();
    const contexts: BrowserContext[] = [];
    await use(async (who) => {
      const known = friends.get(who);
      if (known) return known;
      const context = await browser.newContext({
        baseURL,
        permissions: ['clipboard-read', 'clipboard-write'],
      });
      contexts.push(context);
      const bill = new BillPage(await context.newPage());
      friends.set(who, bill);
      await bill.open(world.billUrl);
      return bill;
    });
    await Promise.all(contexts.map((context) => context.close()));
  },
});

export const { Given, When, Then } = createBdd(test);
