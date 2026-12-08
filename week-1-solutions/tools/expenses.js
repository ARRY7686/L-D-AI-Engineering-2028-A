// Assignment 05 data, deterministic calculations and four custom tools.
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Simulated month of expenses (INR) from the assignment.
export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;

export function getTotalExpenses() {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

export function getExpenseBreakdown() {
  const breakdown = {};
  for (const { category, amount } of expenses) {
    breakdown[category] = (breakdown[category] ?? 0) + amount;
  }
  return breakdown;
}

export function getCategoryExpenses(category) {
  const wanted = category.trim().toLowerCase();
  const matching = expenses.filter((expense) => expense.category === wanted);
  if (matching.length === 0) {
    return {
      found: false,
      category: wanted,
      message: "No expenses are recorded in this category.",
      knownCategories: Object.keys(getExpenseBreakdown()),
    };
  }
  const total = matching.reduce((sum, expense) => sum + expense.amount, 0);
  return { found: true, category: wanted, totalINR: total, transactions: matching.length };
}

export function getBudgetStatus(proposedAmount) {
  const total = getTotalExpenses();
  const remaining = monthlyBudget - total;
  const status = { budgetINR: monthlyBudget, totalSpentINR: total, remainingINR: remaining };
  if (proposedAmount !== undefined) {
    const after = remaining - proposedAmount;
    status.proposedAmountINR = proposedAmount;
    status.remainingAfterProposedINR = after;
    status.fitsInBudget = after >= 0;
    if (after < 0) status.exceedsBudgetByINR = -after;
  }
  return status;
}

const logRun = (name, input) =>
  console.log(`[tool executed] ${name}`, JSON.stringify(input ?? {}));

export const totalExpensesTool = tool(
  async () => {
    logRun("get_total_expenses");
    return JSON.stringify({ totalSpentINR: getTotalExpenses() });
  },
  {
    name: "get_total_expenses",
    description: "Get the total amount spent this month across all categories (INR).",
    schema: z.object({}),
  },
);

export const categoryExpensesTool = tool(
  async ({ category }) => {
    logRun("get_category_expenses", { category });
    return JSON.stringify(getCategoryExpenses(category));
  },
  {
    name: "get_category_expenses",
    description: "Get the amount spent this month in one category (INR), or not-found if no such category is recorded.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category, e.g. food, travel, shopping"),
    }),
  },
);

export const breakdownTool = tool(
  async () => {
    logRun("get_expense_breakdown");
    return JSON.stringify(getExpenseBreakdown());
  },
  {
    name: "get_expense_breakdown",
    description: "Get spending grouped by category (INR). Use it to find the highest or lowest category or to suggest savings.",
    schema: z.object({}),
  },
);

export const budgetStatusTool = tool(
  async ({ proposedAmount }) => {
    logRun("get_budget_status", { proposedAmount });
    return JSON.stringify(getBudgetStatus(proposedAmount));
  },
  {
    name: "get_budget_status",
    description:
      "Get the monthly budget, total spent and remaining balance (INR). Pass proposedAmount to check whether an extra purchase fits and by how much it would exceed the budget.",
    schema: z.object({
      proposedAmount: z
        .number()
        .positive()
        .finite()
        .optional()
        .describe("Optional extra amount in INR the user wants to spend"),
    }),
  },
);

export const expenseTools = [totalExpensesTool, categoryExpensesTool, breakdownTool, budgetStatusTool];
