export function calculateMortgagePayment(
  principal: number,
  annualInterestRate: number,
  years: number,
): number {
  if (!Number.isFinite(principal) || principal <= 0) {
    return 0;
  }

  if (!Number.isFinite(years) || years <= 0) {
    return 0;
  }

  const monthlyInterestRate = annualInterestRate / 100 / 12;
  const numberOfPayments = years * 12;

  if (monthlyInterestRate === 0) {
    return Number((principal / numberOfPayments).toFixed(2));
  }

  const discountFactor =
    (1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments)) / monthlyInterestRate;

  return Number((principal / discountFactor).toFixed(2));
}

export function calculateNetWorth(
  annualIncome: number,
  savings: number,
  retirementBalance: number,
  mortgageBalance: number,
): number {
  const value = annualIncome + savings + retirementBalance - mortgageBalance;
  return Number(value.toFixed(2));
}

export type RetirementPlan = {
  currentBalance: number;
  annualContribution: number;
  yearsRemaining: number;
  annualRate: number;
  targetBalance: number;
  projectedBalance: number;
  annualContributionNeeded: number;
  monthlyContributionNeeded: number;
};

export function calculateRetirementPlan(
  currentBalance: number,
  annualContribution: number,
  yearsRemaining: number,
  annualRate: number,
  targetBalance: number,
): RetirementPlan {
  if (
    !Number.isFinite(currentBalance) ||
    !Number.isFinite(annualContribution) ||
    !Number.isFinite(yearsRemaining) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(targetBalance) ||
    yearsRemaining <= 0
  ) {
    return {
      currentBalance: 0,
      annualContribution: 0,
      yearsRemaining: 0,
      annualRate: 0,
      targetBalance: 0,
      projectedBalance: 0,
      annualContributionNeeded: 0,
      monthlyContributionNeeded: 0,
    };
  }

  const normalizedRate = annualRate > 1 ? annualRate / 100 : annualRate;
  const futureValueFactor = Math.pow(1 + normalizedRate, yearsRemaining);
  const annuityFactor =
    normalizedRate === 0
      ? yearsRemaining
      : (futureValueFactor - 1) / normalizedRate;

  const projectedBalance =
    currentBalance * futureValueFactor + annualContribution * annuityFactor;

  const additionalNeeded =
    projectedBalance >= targetBalance
      ? 0
      : (targetBalance - currentBalance * futureValueFactor) / annuityFactor;

  return {
    currentBalance: Number(currentBalance.toFixed(2)),
    annualContribution: Number(annualContribution.toFixed(2)),
    yearsRemaining: Number(yearsRemaining),
    annualRate: Number(normalizedRate.toFixed(4)),
    targetBalance: Number(targetBalance.toFixed(2)),
    projectedBalance: Number(projectedBalance.toFixed(2)),
    annualContributionNeeded: Number(Math.max(0, additionalNeeded).toFixed(2)),
    monthlyContributionNeeded: Number(
      (Math.max(0, additionalNeeded) / 12).toFixed(2),
    ),
  };
}

export function calculateRetirementProjection(
  currentBalance: number,
  annualContribution: number,
  annualRateOfReturn: number,
  years: number,
): number {
  if (!Number.isFinite(currentBalance) || currentBalance < 0) {
    return 0;
  }

  if (!Number.isFinite(annualContribution) || annualContribution < 0) {
    return 0;
  }

  if (!Number.isFinite(annualRateOfReturn)) {
    return 0;
  }

  if (!Number.isFinite(years) || years <= 0) {
    return 0;
  }

  const rate = annualRateOfReturn / 100;

  if (rate === 0) {
    return Number((currentBalance + annualContribution * years).toFixed(2));
  }

  const futureValue =
    currentBalance * Math.pow(1 + rate, years) +
    annualContribution * (((Math.pow(1 + rate, years) - 1) / rate));

  return Number(futureValue.toFixed(2));
}
