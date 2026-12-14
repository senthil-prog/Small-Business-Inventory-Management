export const MONEY_SCALE = 10_000n;
export const MONEY_DECIMAL_PATTERN = /^(0|[1-9]\d*)(?:\.(\d{1,4}))?$/;

export function toMoneyUnits(value) {
  const match = MONEY_DECIMAL_PATTERN.exec(String(value ?? ''));
  if (!match) throw new TypeError('Money values must be non-negative decimal strings with up to four fractional digits.');
  const whole = BigInt(match[1]);
  const fraction = BigInt((match[2] ?? '').padEnd(4, '0'));
  return whole * MONEY_SCALE + fraction;
}

export function unitsToDecimalString(units) {
  const value = BigInt(units);
  if (value < 0n) throw new RangeError('Money values cannot be negative.');
  const whole = value / MONEY_SCALE;
  const fractional = String(value % MONEY_SCALE).padStart(4, '0').replace(/0+$/, '');
  return fractional ? `${whole}.${fractional}` : String(whole);
}

export function multiplyMoneyByQuantity(amountUnits, quantity) {
  return BigInt(amountUnits) * BigInt(quantity);
}

export function divideRoundHalfUp(numerator, denominator) {
  const top = BigInt(numerator);
  const bottom = BigInt(denominator);
  if (bottom <= 0n) throw new RangeError('Denominator must be positive.');
  return (top + bottom / 2n) / bottom;
}

export function calculateTaxUnits(taxableUnits, taxRateBps) {
  return divideRoundHalfUp(taxableUnits * BigInt(taxRateBps), 10_000n);
}
