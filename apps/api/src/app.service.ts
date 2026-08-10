import { Injectable } from '@nestjs/common';
import type OpenAI from 'openai';
import { calculateMortgagePayment, calculateNetWorth } from 'financial-engine';
import { PrismaService } from './prisma.service';

type FinancialProfile = {
  annualIncome: number;
  savings: number;
  retirementBalance: number;
  mortgageBalance: number;
  mortgageInterestRate: number;
  mortgageRemainingYears: number;
};

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  private getDefaultProfile(): FinancialProfile {
    return {
      annualIncome: 150000,
      savings: 45000,
      retirementBalance: 350000,
      mortgageBalance: 220000,
      mortgageInterestRate: 6.2,
      mortgageRemainingYears: 22,
    };
  }

  async getProfile() {
    const profile = await this.prisma.financialProfile.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    if (profile) {
      return profile;
    }

    return this.getDefaultProfile();
  }

  async postChat(message: string, profileInput?: Partial<FinancialProfile>) {
    const profile = {
      ...this.getDefaultProfile(),
      ...profileInput,
    };

    const deterministicCalculations = {
      netWorth: calculateNetWorth(
        profile.annualIncome,
        profile.savings,
        profile.retirementBalance,
        profile.mortgageBalance,
      ),
      mortgagePayment: calculateMortgagePayment(
        profile.mortgageBalance,
        profile.mortgageInterestRate,
        profile.mortgageRemainingYears,
      ),
    };

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return {
        message,
        profile,
        response: {
          reasoning:
            'OpenAI API key is not configured. The deterministic financial calculations are still available locally.',
          deterministicCalculations,
          finalAnswer:
            'Configure OPENAI_API_KEY in the API environment to enable AI-powered financial guidance.',
          recommendation: 'Add the OpenAI API key to continue with AI analysis.',
        },
      };
    }

    const client = new (await import('openai')).default({ apiKey });

    const tools = [
      {
        type: 'function' as const,
        function: {
          name: 'calculateMortgagePayment',
          description: 'Calculate the monthly mortgage payment for a loan amount, interest rate, and remaining term.',
          parameters: {
            type: 'object',
            properties: {
              principal: { type: 'number' },
              annualInterestRate: { type: 'number' },
              years: { type: 'number' },
            },
            required: ['principal', 'annualInterestRate', 'years'],
          },
        },
      },
      {
        type: 'function' as const,
        function: {
          name: 'calculateNetWorth',
          description: 'Calculate net worth from annual income, savings, retirement balance, and mortgage balance.',
          parameters: {
            type: 'object',
            properties: {
              annualIncome: { type: 'number' },
              savings: { type: 'number' },
              retirementBalance: { type: 'number' },
              mortgageBalance: { type: 'number' },
            },
            required: ['annualIncome', 'savings', 'retirementBalance', 'mortgageBalance'],
          },
        },
      },
    ];

    const systemMessage =
      'You are a cautious financial co-pilot. Use deterministic calculations from tools for numbers. Clearly separate AI reasoning from deterministic calculations. Return JSON only with: reasoning, deterministicCalculations, finalAnswer, recommendation.';

    let messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemMessage },
      {
        role: 'user',
        content: JSON.stringify({
          question: message,
          financialProfile: profile,
          instructions:
            'Use the provided tools when relevant. Provide a concise, professional answer. Keep numeric values grounded in the deterministic calculations.',
        }),
      },
    ];

    let completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      tools,
      tool_choice: 'auto',
      response_format: { type: 'json_object' },
    });

    const firstMessage = completion.choices[0]?.message;

    if (firstMessage?.tool_calls?.length) {
      messages = [...messages, { role: 'assistant', tool_calls: firstMessage.tool_calls, content: null }];

      for (const toolCall of firstMessage.tool_calls) {
        if (toolCall.type !== 'function') {
          continue;
        }

        let toolResult: unknown;

        if (toolCall.function.name === 'calculateMortgagePayment') {
          const args = JSON.parse(toolCall.function.arguments || '{}');
          toolResult = calculateMortgagePayment(
            Number(args.principal),
            Number(args.annualInterestRate),
            Number(args.years),
          );
        }

        if (toolCall.function.name === 'calculateNetWorth') {
          const args = JSON.parse(toolCall.function.arguments || '{}');
          toolResult = calculateNetWorth(
            Number(args.annualIncome),
            Number(args.savings),
            Number(args.retirementBalance),
            Number(args.mortgageBalance),
          );
        }

        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify({
            functionName: toolCall.function.name,
            result: toolResult,
          }),
        });
      }

      completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        response_format: { type: 'json_object' },
      });
    }

    const content = completion.choices[0]?.message?.content ?? '{}';

    let parsedResponse: {
      reasoning?: string;
      deterministicCalculations?: Record<string, number>;
      finalAnswer?: string;
      recommendation?: string;
    };

    try {
      parsedResponse = JSON.parse(content) as {
        reasoning?: string;
        deterministicCalculations?: Record<string, number>;
        finalAnswer?: string;
        recommendation?: string;
      };
    } catch {
      parsedResponse = {
        reasoning: 'The model returned non-JSON content.',
        deterministicCalculations,
        finalAnswer: content,
        recommendation: 'Please retry the question.',
      };
    }

    const structuredCalculations = {
      ...(parsedResponse.deterministicCalculations ?? {}),
      ...deterministicCalculations,
    };

    return {
      message,
      profile,
      response: {
        reasoning: parsedResponse.reasoning ?? 'AI reasoning unavailable.',
        deterministicCalculations: structuredCalculations,
        finalAnswer:
          parsedResponse.finalAnswer ??
          'I could not generate a clear recommendation right now.',
        recommendation:
          parsedResponse.recommendation ?? 'Review your plan with a financial professional.',
      },
    };
  }
}
