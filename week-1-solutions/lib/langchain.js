// Reusable LangChain Gemini chat model and helpers (Assignments 02-06).
import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
});

// Text of an AI message: content can be a string or an array of parts.
export function messageText(message) {
  if (!message) return "";
  const { content } = message;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

// Print the tools the agent actually called (for terminal evidence only).
export function logToolCalls(messages) {
  for (const message of messages) {
    for (const call of message.tool_calls ?? []) {
      console.log(`[tool call] ${call.name}`, JSON.stringify(call.args));
    }
  }
}

export const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;
