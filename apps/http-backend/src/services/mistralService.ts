import dotenv from "dotenv";
dotenv.config({ path: ".env" });


import axios from "axios";
import masterPrompt from "../prompts/master-prompt";
import { cleanJsonString } from "../utils/helper";
import type { Mode } from "../types";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MODEL = "codestral-latest"; // latest model name

export async function getQuizFromAI(topic: string, difficulty: string, mode : string, language: string) {
//     const prompt = `Create 5 ${difficulty} level quiz questions for topic requested by user. 
//   Each question should have 4 options and one correct answer. 
//   Format output as pure JSON only (no extra text, explanations, or markdown).`;

    const response = await axios.post(
        "https://codestral.mistral.ai/v1/chat/completions",
        {
            model: MODEL,
            messages: [{ role: "system", content: masterPrompt(mode, difficulty, language) },
                { role: "user", content: topic}
            ],
        },
        {
            headers: {
                Authorization: `Bearer ${MISTRAL_API_KEY}`,
                "Content-Type": "application/json",
            },
        }
    );

    try {
        console.log(response.data);
        const res = response.data.choices[0].message.content;
        // console.log(res);
        return cleanJsonString(res);
    } catch (e) {
        console.error("❌ Error parsing JSON:", e);
        // console.log("Raw text:", text);
        throw e;
    }

    //   return JSON.parse(text);
}
