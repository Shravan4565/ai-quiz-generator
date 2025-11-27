import { Router } from "express";
import { generateQuiz, submitQuiz, executeCode } from "../../controllers/quizController";

const router: Router = Router()

router.get('/ping', async (req, res) => {
        res.json({
                "ping": process.env.PORT || 8080
        })
});

router.post("/generate", generateQuiz);

router.post("/submit", submitQuiz);

router.post("/execute", executeCode);


export default router
