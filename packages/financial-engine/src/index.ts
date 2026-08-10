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
