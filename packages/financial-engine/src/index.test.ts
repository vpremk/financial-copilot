import { describe, expect, it } from 'vitest';
import { calculateMortgagePayment, calculateNetWorth } from './index';

describe('calculateMortgagePayment', () => {
  it('calculates a standard 30-year fixed mortgage payment', () => {
    const payment = calculateMortgagePayment(400000, 6, 30);
    expect(payment).toBeCloseTo(2398.20, 2);
  });

  it('returns zero when principal or term is invalid', () => {
    expect(calculateMortgagePayment(0, 6, 30)).toBe(0);
    expect(calculateMortgagePayment(400000, 6, 0)).toBe(0);
  });
});

describe('calculateNetWorth', () => {
  it('calculates net worth from income, savings, retirement, and mortgage balance', () => {
    const netWorth = calculateNetWorth(150000, 50000, 350000, 200000);
    expect(netWorth).toBe(350000);
  });

  it('supports negative balance scenarios', () => {
    const netWorth = calculateNetWorth(100000, 10000, 50000, 200000);
    expect(netWorth).toBe(-40000);
  });
});
