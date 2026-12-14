import mongoose from 'mongoose';
import { toMoneyUnits, unitsToDecimalString } from '../../shared/money.js';

export { calculateTaxUnits, divideRoundHalfUp, MONEY_SCALE, multiplyMoneyByQuantity, toMoneyUnits, unitsToDecimalString } from '../../shared/money.js';

export function decimal128FromUnits(units) {
  return mongoose.Types.Decimal128.fromString(unitsToDecimalString(units));
}

export function decimal128FromInput(value) {
  return mongoose.Types.Decimal128.fromString(unitsToDecimalString(toMoneyUnits(value)));
}

export function decimalToUnits(value) {
  if (value === null || value === undefined) return 0n;
  return toMoneyUnits(typeof value === 'object' && typeof value.toString === 'function' ? value.toString() : value);
}

export function serialize(value) {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return value.toISOString();
  if (value._bsontype === 'Decimal128' || value._bsontype === 'ObjectId') return value.toString();
  if (Array.isArray(value)) return value.map(serialize);

  const source = typeof value.toObject === 'function'
    ? value.toObject({ depopulate: true, virtuals: false })
    : value;
  const result = {};
  for (const [key, item] of Object.entries(source)) {
    if (['__v', 'businessId', 'password', 'idempotencyKey', 'requestHash'].includes(key)) continue;
    if (key === '_id') result.id = serialize(item);
    else if (item !== undefined) result[key] = serialize(item);
  }
  return result;
}
