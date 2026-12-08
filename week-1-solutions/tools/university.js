// Assignment 04 data, lookup function and custom tool.
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fictional university data from the assignment.
export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

export const availableTopics = universityInformation.map((item) => item.topic);

// Case- and space-insensitive lookup; also accepts close forms such as "exam" or "fee".
export function getUniversityInformation(topic) {
  const wanted = topic.trim().toLowerCase();
  const stem = wanted.replace(/s$/, ""); // "exams" -> "exam", "fee" stays "fee"
  const match =
    universityInformation.find((item) => item.topic === wanted) ??
    (stem.length >= 3
      ? universityInformation.find((item) => {
          const itemStem = item.topic.replace(/s$/, "");
          return item.topic.startsWith(stem) || stem.startsWith(itemStem);
        })
      : undefined);

  if (!match) {
    return { found: false, topic: wanted, message: "No university information is available for this topic." };
  }
  return { found: true, topic: match.topic, information: match.information };
}

export const universityTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`[tool executed] get_university_information topic="${topic}" found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Look up the official university policy or deadline for ONE topic. Call it once per topic when a question covers several topics.",
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe(`One topic keyword, for example: ${availableTopics.join(", ")}`),
    }),
  },
);
