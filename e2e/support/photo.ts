export interface BillItem {
  name: string;
  price: string;
  quantity: string;
}

export interface Bill {
  restaurantName: string;
  subtotal: string;
  tax: string;
  serviceCharge: string;
  totalAmount: string;
  date: string;
  items: BillItem[];
}

// A real 1x1 JPEG. Anything after the image data is ignored by image readers,
// so the bill can travel inside it to the fake Gemini.
const JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

export const photoOf = (bill: Bill) => ({
  name: 'bill.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.concat([JPEG, Buffer.from('%%BILL%%' + JSON.stringify(bill))]),
});

export const blurryPhoto = () => ({ name: 'blurry.jpg', mimeType: 'image/jpeg', buffer: JPEG });

/** Fills in the totals so a scenario only has to list what it cares about. */
export const makeBill = (
  restaurantName: string,
  items: BillItem[],
  tax = '0.00',
  serviceCharge = '0.00',
): Bill => {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price), 0);
  return {
    restaurantName,
    items,
    tax,
    serviceCharge,
    subtotal: subtotal.toFixed(2),
    totalAmount: (subtotal + Number(tax) + Number(serviceCharge)).toFixed(2),
    date: '2026-01-01',
  };
};
