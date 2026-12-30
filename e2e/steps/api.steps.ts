import { expect } from '@playwright/test';
import { API, Given, When, Then } from '../support/fixtures';

const validBill = {
  payerName: 'Priya',
  restaurantName: 'Test Cafe',
  subtotal: 100,
  tax: 10,
  serviceCharge: 0,
  totalAmount: 110,
  items: [{ name: 'Pizza', price: 100, quantity: 1, totalQuantity: 1 }],
};

Given('a bill already exists', async ({ request, world }) => {
  world.response = await request.post(`${API}/expense`, { data: validBill });
  expect(world.response.status()).toBe(201);
});
When('the app sends a bill without a payer name', async ({ request, world }) => {
  world.response = await request.post(`${API}/expense`, { data: { ...validBill, payerName: '' } });
});
When('the app sends a bill without items', async ({ request, world }) => {
  world.response = await request.post(`${API}/expense`, { data: { ...validBill, items: [] } });
});
When('the same person claims the same item twice', async ({ request, world }) => {
  const { slug, items } = await world.response!.json();
  const joined = await request.post(`${API}/expense/${slug}/people`, { data: { name: 'Asha' } });
  const personId = (await joined.json()).people[0].id;
  const claim = () => request.post(`${API}/expense/${slug}/items/${items[0].id}/claim`, { data: { personId } });
  expect((await claim()).status()).toBe(200);
  world.response = await claim();
});
Then('it is refused with status {int} and a reason', async ({ world }, status: number) => {
  expect(world.response!.status()).toBe(status);
  expect((await world.response!.json()).message).toBeTruthy();
});
