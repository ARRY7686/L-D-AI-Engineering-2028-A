// Assignment 05 — AI Smart Expense Assistant (four custom tools)
// POST /expenses/chat  {"prompt"}
import express from "express";
import { createAgent } from "langchain";
import { isNonEmptyString, llm, logToolCalls, messageText } from "./lib/langchain.js";
import { expenseTools } from "./tools/expenses.js";

const agent = createAgent({
  model: llm,
  tools: expenseTools,
  systemPrompt: `You are a personal budgeting assistant. All amounts are in INR for one month.

Rules:
- Every number you state (totals, category amounts, remaining budget, overspend) must come from a tool result. Do not do arithmetic yourself; to check an extra purchase, call get_budget_status with proposedAmount.
- Use as many tool calls as the question needs.
- If a category is not recorded, say there are no recorded expenses in that category and list the recorded ones.
- Keep facts and advice separate: give saving suggestions only after looking at the breakdown, and base them on the actual highest categories.
Answer briefly in plain text, formatting amounts like INR 13,500.`,
});

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt } = req.body ?? {};
  if (!isNonEmptyString(prompt)) {
    return res.status(400).json({ error: "prompt must be a non-empty string" });
  }

  try {
    const result = await agent.invoke({
      messages: [{ role: "user", content: prompt.trim() }],
    });
    logToolCalls(result.messages);

    const text = messageText(result.messages.at(-1));
    if (!text) {
      return res.status(502).json({ error: "AI service returned an empty answer" });
    }
    return res.json({ response: text });
  } catch (error) {
    console.error("Agent call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Expense assistant API on port ${PORT}`));
