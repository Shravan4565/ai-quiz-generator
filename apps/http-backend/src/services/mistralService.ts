import dotenv from "dotenv";
dotenv.config({ path: ".env" });

import axios from "axios";
import masterPrompt from "../prompts/master-prompt";
import { cleanJsonString } from "../utils/helper";
import type { Mode } from "../types";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MODEL = "codestral-latest"; // Codestral model

if (!MISTRAL_API_KEY) {
  console.error("❌ MISTRAL_API_KEY is not set in environment variables");
}

// ========== QUIZ GENERATION (MCQ / CODING PROBLEM) ==========

export async function getQuizFromAI(
  topic: string,
  difficulty: string,
  mode: string, // or Mode if you want strict typing
  language: string
) {
  if (!MISTRAL_API_KEY) {
    throw new Error("MISTRAL_API_KEY is not set in environment variables");
  }

  try {
    const response = await axios.post(
      // 👇 IMPORTANT: use Codestral endpoint (this worked for you before)
      "https://codestral.mistral.ai/v1/chat/completions",
      {
        model: MODEL,
        messages: [
          {
            role: "system",
            content: masterPrompt(mode, difficulty, language),
          },
          {
            role: "user",
            content: topic,
          },
        ],
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${MISTRAL_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const raw = response.data.choices[0].message.content;
    return cleanJsonString(raw);
  } catch (error: any) {
    console.error(
      "❌ Error in getQuizFromAI:",
      error.response?.data || error.message || error
    );
    throw error;
  }
}

// ========== AI "CODE RUNNER" / JUDGE ==========

interface AiRunPayload {
  mode: "run" | "submit";
  language: string;
  code: string;
  problem: any; // same shape as your CodingProblem; you can type it later
}

export async function runCodeWithAI(payload: AiRunPayload) {
  if (!MISTRAL_API_KEY) {
    throw new Error("MISTRAL_API_KEY is not set in environment variables");
  }

  const systemPrompt = `
You are an AI code execution engine and judge.

You will receive:
- mode: "run" or "submit"
- programming language (e.g. "javascript")
- coding problem description (with examples, constraints, testCases)
- the user's solution code as a string

Your tasks:

1) If mode == "run":
   - Mentally execute the code in the given language.
   - Use the problem examples or obvious sample inputs.
   - Produce a rough but reasonable simulation of what would appear in the console output.
   - If the code clearly has syntax/runtime issues, reflect that as an error.

2) If mode == "submit":
   - Mentally execute the code against EACH test case in problem.testCases.
   - For each test case:
       * Decide if it PASSES or FAILS.
       * Include:
         - name: "Test 1", "Test 2", etc.
         - input: stringified input
         - expected: stringified expected value
         - actual: what the user's code would output/return
         - message: short explanation (especially if failed).
   - Also produce a combined console output summary.

IMPORTANT RULES:
- You are ONLY SIMULATING execution; use your reasoning to infer outputs.
- STRICTLY return VALID JSON ONLY. No markdown, no extra commentary.
- Use this exact JSON shape:

{
  "status": "success" | "error",
  "mode": "run" | "submit",
  "console": string[],
  "errorMessage": string | null,
  "tests": [
    {
      "name": string,
      "passed": boolean,
      "input": string,
      "expected": string,
      "actual": string,
      "message": string
    }
  ]
}

- If mode == "run", you can set tests to an empty array.
- If mode == "submit", always fill tests; if a global error happens, mark all tests as failed with a suitable message.
- If there's no error, errorMessage must be null.
`;

  const userContent = {
    mode: payload.mode,
    language: payload.language,
    code: payload.code,
    problem: payload.problem,
  };

  try {
    const response = await axios.post(
      // 👇 ALSO use Codestral endpoint here
      "https://codestral.mistral.ai/v1/chat/completions",
      {
        model: MODEL,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: JSON.stringify(userContent),
          },
        ],
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: `Bearer ${MISTRAL_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const raw = response.data.choices[0].message.content;
    const cleaned = cleanJsonString(raw);
    return cleaned;
  } catch (error: any) {
    console.error(
      "❌ Error in runCodeWithAI:",
      error.response?.data || error.message || error
    );
    throw error;
  }
}
