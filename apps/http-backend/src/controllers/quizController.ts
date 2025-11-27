import { Request, Response } from "express";
import { getQuizFromAI, runCodeWithAI } from "../services/mistralService";

export const generateQuiz = async (req: Request, res: Response) => {
        try {
                const { topic, difficulty, mode, language } = req.body;
                console.log(req.body);

                const quiz = await getQuizFromAI(topic, difficulty, mode, language);
                res.json({ success: true, quiz });
        } catch (error: any) {
                console.error("❌ Error in generateQuiz:", error.response?.data || error.message || error);
                res.status(500).json({ success: false, message: "Error generating quiz" });
        }
};

export const submitQuiz = async (req: Request, res: Response) => {
        try {
                const { answers, quizId } = req.body;
                // Logic for score calculation (later real-time)
                const score = answers.filter((ans: any) => ans.correct).length;
                res.json({ success: true, score });
        } catch (error) {
                res.status(500).json({ success: false, message: "Error submitting quiz" });
        }
};

export const executeCode = async (req: Request, res: Response) => {
  try {
    const { mode, language, code, problem } = req.body;

    if (!mode || !language || !code || !problem) {
      return res.status(400).json({
        success: false,
        message: "mode, language, code and problem are required",
      });
    }

    const result = await runCodeWithAI({ mode, language, code, problem });
    res.json({ success: true, result });
  } catch (error: any) {
    console.error(
      "❌ Error in executeCode:",
      error.response?.data || error.message || error
    );
    res.status(500).json({
      success: false,
      message: "Error executing code",
    });
  }
};