'use client';

import { useMemo, useState } from 'react';
import {
  calculateMortgagePayment,
  calculateNetWorth,
} from 'financial-engine';

const initialProfile = {
  annualIncome: 150000,
  savings: 45000,
  retirementBalance: 350000,
  mortgageBalance: 220000,
  mortgageInterestRate: 6.2,
  mortgageRemainingYears: 22,
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const formatMoneyWithCents = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export default function HomePage() {
  const [profile, setProfile] = useState(initialProfile);
  const [chatInput, setChatInput] = useState(
    'Should I pay down my mortgage or save more for retirement?',
  );
  const [chatResponse, setChatResponse] = useState<null | {
    reasoning?: string;
    deterministicCalculations?: Record<string, number>;
    finalAnswer?: string;
    recommendation?: string;
  }>(null);
  const [chatLoading, setChatLoading] = useState(false);

  const netWorth = useMemo(
    () =>
      calculateNetWorth(
        profile.annualIncome,
        profile.savings,
        profile.retirementBalance,
        profile.mortgageBalance,
      ),
    [profile],
  );

  const mortgagePayment = useMemo(
    () =>
      calculateMortgagePayment(
        profile.mortgageBalance,
        profile.mortgageInterestRate,
        profile.mortgageRemainingYears,
      ),
    [profile],
  );

  const handleChange = (field: keyof typeof initialProfile, value: string) => {
    const numberValue = Number(value);
    setProfile((current) => ({
      ...current,
      [field]:
        field === 'mortgageRemainingYears'
          ? Math.max(1, Number(value || 1))
          : numberValue,
    }));
  };

  const askQuestion = async () => {
    setChatLoading(true);

    try {
      const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: chatInput,
          profile,
        }),
      });

      const payload = await response.json();
      setChatResponse(payload.response || payload);
    } catch (error) {
      setChatResponse({
        reasoning: 'Client-side error while calling the chat API.',
        finalAnswer: 'Unable to reach the API at http://localhost:3001/chat.',
        recommendation: 'Make sure the NestJS API is running.',
      });
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-brand-300">Financial Copilot</p>
            <h1 className="mt-2 text-3xl font-semibold">Scenario dashboard</h1>
          </div>
          <div className="rounded-full border border-brand-500/40 bg-brand-500/10 px-4 py-2 text-sm text-brand-200">
            MVP foundation
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-slate-950/20">
            <h2 className="mb-5 text-xl font-semibold text-white">Personal finance inputs</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Annual income</span>
                <input
                  type="number"
                  value={profile.annualIncome}
                  onChange={(event) => handleChange('annualIncome', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Savings</span>
                <input
                  type="number"
                  value={profile.savings}
                  onChange={(event) => handleChange('savings', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Retirement balance</span>
                <input
                  type="number"
                  value={profile.retirementBalance}
                  onChange={(event) => handleChange('retirementBalance', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Mortgage balance</span>
                <input
                  type="number"
                  value={profile.mortgageBalance}
                  onChange={(event) => handleChange('mortgageBalance', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Mortgage interest rate (%)</span>
                <input
                  type="number"
                  step="0.1"
                  value={profile.mortgageInterestRate}
                  onChange={(event) => handleChange('mortgageInterestRate', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Mortgage remaining years</span>
                <input
                  type="number"
                  value={profile.mortgageRemainingYears}
                  onChange={(event) => handleChange('mortgageRemainingYears', event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
                />
              </label>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
              <p className="text-sm uppercase tracking-[0.16em] text-emerald-200">Net worth</p>
              <div className="mt-4 text-4xl font-semibold text-white">{formatCurrency(netWorth)}</div>
              <p className="mt-2 text-sm text-emerald-100">Assets minus mortgage balance</p>
            </div>

            <div className="rounded-2xl border border-brand-500/30 bg-brand-500/10 p-6">
              <p className="text-sm uppercase tracking-[0.16em] text-brand-200">Monthly mortgage payment</p>
              <div className="mt-4 text-4xl font-semibold text-white">
                {formatMoneyWithCents(mortgagePayment)}
              </div>
              <p className="mt-2 text-sm text-brand-100">Estimated based on current mortgage terms</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-semibold text-white">Current snapshot</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center justify-between">
                  <span>Annual income</span>
                  <span>{formatCurrency(profile.annualIncome)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Cash reserve</span>
                  <span>{formatCurrency(profile.savings)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Retirement</span>
                  <span>{formatCurrency(profile.retirementBalance)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Mortgage balance</span>
                  <span>{formatCurrency(profile.mortgageBalance)}</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-xl font-semibold text-white">Ask the co-pilot</h2>

          <div className="flex gap-3">
            <input
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white outline-none transition focus:border-brand-400"
              placeholder="Should I pay down my mortgage or save more for retirement?"
            />
            <button
              onClick={askQuestion}
              disabled={chatLoading}
              className="rounded-xl bg-brand-500 px-5 py-2.5 font-medium text-slate-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {chatLoading ? 'Thinking...' : 'Ask'}
            </button>
          </div>

          {chatResponse && (
            <div className="mt-6 space-y-4 rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-200">
              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-400">AI reasoning</p>
                <p>{chatResponse.reasoning || 'No reasoning provided.'}</p>
              </div>

              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-400">Deterministic calculations</p>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-slate-900 p-3 text-xs text-emerald-200">
                  {JSON.stringify(
                    chatResponse.deterministicCalculations ?? {
                      netWorth,
                      mortgagePayment,
                    },
                    null,
                    2,
                  )}
                </pre>
              </div>

              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-400">Final answer</p>
                <p>{chatResponse.finalAnswer || 'No final answer provided.'}</p>
              </div>

              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.2em] text-slate-400">Recommendation</p>
                <p>{chatResponse.recommendation || 'No recommendation provided.'}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
