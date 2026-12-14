import { calculateTaxUnits, MONEY_DECIMAL_PATTERN, multiplyMoneyByQuantity, toMoneyUnits, unitsToDecimalString } from '../../../shared/money.js';

export function normalizeSale(record) {
  return {
    id: record.id,
    invoiceNumber: record.invoiceNumber,
    paymentMethod: record.paymentMethod,
    saleDate: record.saleDate,
    subtotal: record.subtotal,
    discount: record.discount,
    tax: record.tax,
    totalAmount: record.totalAmount,
    currency: record.currency,
    status: record.status,
    items: (record.items ?? []).map((item) => ({
      product: item.product,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      sellingPrice: item.sellingPrice,
      lineTotal: item.lineTotal,
    })),
  };
}

function previewMoneyUnits(value) {
  return MONEY_DECIMAL_PATTERN.test(value) ? toMoneyUnits(value) : 0n;
}

export function saleLineUnits({ sellingPrice, quantity }) {
  const count = Number(quantity);
  return Number.isSafeInteger(count) && count > 0 ? multiplyMoneyByQuantity(previewMoneyUnits(sellingPrice), count) : 0n;
}

export function saleTaxRateBps(value) {
  const percent = Math.min(Math.max(Number(value) || 0, 0), 100);
  return Math.round(percent * 100);
}

export function calculateSaleTotal(items, discount = '0', taxPercent = '0') {
  const subtotal = items.reduce((sum, item) => sum + saleLineUnits(item), 0n);
  const requestedDiscount = previewMoneyUnits(discount);
  const discountAmount = requestedDiscount > subtotal ? subtotal : requestedDiscount;
  const taxable = subtotal - discountAmount;
  const tax = calculateTaxUnits(taxable, saleTaxRateBps(taxPercent));
  return {
    subtotal: unitsToDecimalString(subtotal),
    discount: unitsToDecimalString(discountAmount),
    tax: unitsToDecimalString(tax),
    total: unitsToDecimalString(taxable + tax),
  };
}

export function paymentMethodLabel(method) {
  const labels = {
    cash: 'Cash',
    card: 'Card',
    bank_transfer: 'Bank transfer',
    mobile_money: 'Mobile money',
    credit: 'Credit',
    other: 'Other',
  };
  return labels[method] ?? 'Other';
}
