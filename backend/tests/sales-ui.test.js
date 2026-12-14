import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateSaleTotal, normalizeSale, paymentMethodLabel } from '../../src/features/sales/salesUtils.js';
import { formatAmount } from '../../src/features/products/productUtils.js';

test('sale totals apply discount before tax', () => {
  const totals = calculateSaleTotal([
    { sellingPrice: '12.50', quantity: 2 },
    { sellingPrice: '5.25', quantity: 1 },
  ], '2.50', '10');
  assert.deepEqual(totals, { subtotal: '30.25', discount: '2.5', tax: '2.775', total: '30.525' });
});

test('sale previews round half-up at four decimal places', () => {
  const totals = calculateSaleTotal([{ sellingPrice: '0.0003', quantity: '1' }], '0', '50');
  assert.deepEqual(totals, { subtotal: '0.0003', discount: '0', tax: '0.0002', total: '0.0005' });
});

test('sale previews and currency labels retain precision for large totals', () => {
  const { total } = calculateSaleTotal([{ sellingPrice: '9007199254740993.0001', quantity: 2 }]);
  const formattedWhole = formatAmount(18014398509481986n, 'USD');
  const fraction = new Intl.NumberFormat(undefined, { minimumFractionDigits: 4 }).formatToParts(0.0002)
    .find(({ type }) => type === 'fraction').value;
  assert.equal(total, '18014398509481986.0002');
  assert.equal(formatAmount(total, 'USD'), formattedWhole.replace(/\p{Decimal_Number}{2}(?=\D*$)/u, fraction));
});

test('sale totals clamp invalid discount and tax values', () => {
  const totals = calculateSaleTotal([{ sellingPrice: '10', quantity: 1 }], '20', '125');
  assert.equal(totals.discount, '10');
  assert.equal(totals.tax, '0');
  assert.equal(totals.total, '0');
});

test('sales normalize API records and format payment methods', () => {
  const sale = normalizeSale({
    id: 'sale-1',
    invoiceNumber: 'INV-1',
    paymentMethod: 'bank_transfer',
    items: [{ product: 'p1', name: 'Notebook', sku: 'NB-1', quantity: 2, sellingPrice: '4.50', lineTotal: '9.00' }],
  });
  assert.equal(sale.invoiceNumber, 'INV-1');
  assert.equal(sale.items[0].quantity, 2);
  assert.equal(paymentMethodLabel(sale.paymentMethod), 'Bank transfer');
});
