"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateMortgagePayment = calculateMortgagePayment;
exports.calculateNetWorth = calculateNetWorth;
function calculateMortgagePayment(principal, annualInterestRate, years) {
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
    const discountFactor = (1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments)) / monthlyInterestRate;
    return Number((principal / discountFactor).toFixed(2));
}
function calculateNetWorth(annualIncome, savings, retirementBalance, mortgageBalance) {
    const value = annualIncome + savings + retirementBalance - mortgageBalance;
    return Number(value.toFixed(2));
}
//# sourceMappingURL=index.js.map