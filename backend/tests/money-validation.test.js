import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productUpdateSchema, purchaseCreateSchema, saleCreateSchema } from '../validators/schemas.js';

test('price and discount validators apply the same precision to numbers and strings', () => {
  const id = '0123456789abcdef01234567';
  const purchase = { purchaseNumber: 'PUR-1', supplier: id };
  const item = { product: id, quantity: 1 };

  for (const amount of [12.3456, '12.3456']) {
    assert.equal(productUpdateSchema.parse({ sellingPrice: amount }).sellingPrice, '12.3456');
    assert.equal(purchaseCreateSchema.parse({ ...purchase, items: [{ ...item, purchasePrice: amount }] }).items[0].purchasePrice, '12.3456');
    assert.equal(saleCreateSchema.parse({ items: [item], discount: amount }).discount, '12.3456');
  }

  for (const amount of [0.12345, '0.12345', 1e-7, -1]) {
    assert.equal(productUpdateSchema.safeParse({ sellingPrice: amount }).success, false);
    assert.equal(purchaseCreateSchema.safeParse({ ...purchase, items: [{ ...item, purchasePrice: amount }] }).success, false);
    assert.equal(saleCreateSchema.safeParse({ items: [item], discount: amount }).success, false);
  }
});
