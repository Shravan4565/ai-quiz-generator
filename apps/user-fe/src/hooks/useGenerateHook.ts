import { apiCall } from "../utils/apiCall";

export const useCodingpratice({ userInput, difficulty, language }) {

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                // setLoading(true);
                // setError(null);

                const result = await apiCall("generateQuiz", {
                    topic: userInput,
                    difficulty: difficulty || "medium",
                    mode: "coding",
                    language: language,
                });

                if (result.success && result.data && (result.data as any).quiz) {
                    setQuestions((result.data as any).quiz);
                } else {
                    setError(result.error || "Failed to fetch quiz questions.");
                }
            } catch (err) {
                console.error('Error fetching quiz:', err);
                setError('Something went wrong while fetching quiz.');
            } finally {
                setLoading(false);
            }
        };
    }
    )
}