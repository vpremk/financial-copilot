import { describe, expect, it } from 'vitest';
import * as financialEngine from './index';

const { calculateMortgagePayment, calculateNetWorth, calculateRetirementPlan } =
  financialEngine;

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

describe('calculateRetirementPlan', () => {
  it('computes project balance and the required monthly contribution to hit a target', () => {
    const plan = calculateRetirementPlan(350000, 12000, 20, 7, 1500000);

    expect(plan.projectedBalance).toBeCloseTo(1846335.47, 2);
    expect(plan.annualContributionNeeded).toBeCloseTo(3551.86, 2);
    expect(plan.monthlyContributionNeeded).toBeCloseTo(295.99, 2);
  });

  it('returns zero values for invalid inputs', () => {
    const plan = calculateRetirementPlan(0, 0, 0, 0, 0);

    expect(plan.projectedBalance).toBe(0);
    expect(plan.monthlyContributionNeeded).toBe(0);
  });

  it('projects the future value of retirement savings with annual contributions', () => {
    const futureValue = calculateRetirementPlan(200000, 12000, 7, 20);
    expect(futureValue).toBeCloseTo(1028370.83, 2);
  });

  it('returns zero when inputs are invalid', () => {
    expect(calculateRetirementPlan(-1, 12000, 7, 20)).toBe(0);
    expect(calculateRetirementPlan(200000, -1, 7, 20)).toBe(0);
    expect(calculateRetirementPlan(200000, 12000, 7, 0)).toBe(0);
  });
});
