import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  Play,
  Send,
  Lightbulb,
  CheckCircle,
  XCircle,
  Terminal,
} from 'lucide-react';
import CodeEditor from './CodeEditor';
import { apiCall } from '../utils/apiCall';

interface CodingPracticeProps {
  userInput: string;
  language: string;
  difficulty: string;
  onBack: () => void;
}

// ---------- Types synced with quiz response ----------

interface Example {
  input: string;
  output: string;
  explanation?: string;
}

interface TestCase {
  input: any;
  expected: any;
}

interface CodingProblem {
  title: string;
  difficulty: string;
  description: string;
  examples: Example[];
  constraints: string[];
  hints: string[];
  starterCode: string;
  testCases: TestCase[];
}

interface GenerateQuizResponse {
  success: boolean;
  quiz: CodingProblem;
}

// ---------- Types for /execute response ----------

interface ExecutionTestResult {
  name: string;
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  message: string;
}

interface ExecutionResult {
  status: 'success' | 'error';
  mode: 'run' | 'submit';
  console: string[];
  errorMessage: string | null;
  tests: ExecutionTestResult[];
}

interface ExecuteCodeApiResponse {
  success: boolean;
  result: ExecutionResult;
}

export default function CodingPractice({
  userInput,
  language,
  difficulty,
  onBack,
}: CodingPracticeProps) {
  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<string[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [visibleHints, setVisibleHints] = useState(0);
  const [testResults, setTestResults] = useState<
    { passed: boolean; message: string }[]
  >([]);
  const [isRunning, setIsRunning] = useState(false);
  const [loadingProblem, setLoadingProblem] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmitAllPassed, setLastSubmitAllPassed] = useState(false);

  // 🔹 Ref for left scrollable panel (question + test results + next button)
  const leftPanelRef = useRef<HTMLDivElement | null>(null);

  // 🔹 Common function to fetch a problem (initial + next)
  const fetchProblem = useCallback(
    async (previousTitle?: string) => {
      if (!userInput.trim()) return;

      setLoadingProblem(true);
      setError(null);
      setProblem(null);
      setOutput([]);
      setTestResults([]);
      setShowHints(false);
      setVisibleHints(0);
      setLastSubmitAllPassed(false);

      // For next question, tell AI not to repeat the previous one
      const topicPayload = previousTitle
        ? `Topic: ${userInput}. Previously solved problem title: "${previousTitle}". Generate a new, different coding problem on the same topic.`
        : userInput;

      const res = await apiCall<GenerateQuizResponse>('generateQuiz', {
        topic: topicPayload,
        difficulty: difficulty,
        mode: 'Coding',
        language,
      });

      if (!res.success || !res.data?.success) {
        setError('Failed to generate coding problem. Please try again.');
        setLoadingProblem(false);
        return;
      }

      const p = res.data.quiz;
      setProblem(p);

      const storageKey = `code_${p.title}_${language}`;
      const savedCode = localStorage.getItem(storageKey);
      if (savedCode) {
        setCode(savedCode);
      } else {
        setCode(p.starterCode || '');
      }

      setLoadingProblem(false);
    },
    [userInput, language, difficulty]
  );

  // 🔹 Initial load
  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  // 🔹 Save code to localStorage
  useEffect(() => {
    if (!problem) return;
    const storageKey = `code_${problem.title}_${language}`;
    localStorage.setItem(storageKey, code);
  }, [code, language, problem]);

  // 🔹 Generic executor calling /execute
  const execute = async (mode: 'run' | 'submit') => {
    if (!problem) return;

    setIsRunning(true);
    setOutput([mode === 'run' ? 'Running code...' : 'Running all test cases...']);
    setLastSubmitAllPassed(false);

    if (mode === 'submit') {
      setTestResults([]);
    }

    const res = await apiCall<ExecuteCodeApiResponse>('executeCode', {
      mode,
      language,
      code,
      problem,
    });

    if (!res.success || !res.data?.success) {
      setOutput(['Error: Failed to execute code. Please try again.']);
      setIsRunning(false);
      return;
    }

    const result = res.data.result;
    const consoleLines: string[] = [];

    if (result.console && result.console.length > 0) {
      consoleLines.push(...result.console);
    }

    if (result.status === 'error' && result.errorMessage) {
      consoleLines.push('');
      consoleLines.push('Error:');
      consoleLines.push(result.errorMessage);
    }

    if (mode === 'submit' && result.tests && result.tests.length > 0) {
      consoleLines.push('');
      consoleLines.push('Test case results:');

      const mapped = result.tests.map((t, index) => {
        const prefix = t.passed ? '✓' : '✗';
        const baseLine = `${prefix} ${t.name || `Test ${index + 1}`}`;
        const detailLine = `  input=${t.input}, expected=${t.expected}, actual=${t.actual}`;
        const msgLine = t.message ? `  ${t.message}` : '';
        consoleLines.push(baseLine);
        consoleLines.push(detailLine);
        if (msgLine) consoleLines.push(msgLine);

        return {
          passed: t.passed,
          message: `${t.name || `Test ${index + 1}`}: input=${t.input}, expected=${t.expected}, actual=${t.actual} — ${t.message}`,
        };
      });

      const passedCount = mapped.filter((m) => m.passed).length;
      consoleLines.push('');
      consoleLines.push(
        passedCount === result.tests.length
          ? `All tests passed (${passedCount}/${result.tests.length}) 🎉`
          : `Passed ${passedCount}/${result.tests.length} tests. Keep trying!`
      );

      setTestResults(mapped);
      setLastSubmitAllPassed(
        passedCount === result.tests.length && result.tests.length > 0
      );
    }

    setOutput(consoleLines.length ? consoleLines : ['(no output)']);
    setIsRunning(false);
  };

  const handleRun = () => execute('run');
  const handleSubmit = () => execute('submit');

  const handleNextQuestion = () => {
    if (!problem) return;
    fetchProblem(problem.title);
  };

  const showNextHint = () => {
    if (!problem) return;
    if (visibleHints < problem.hints.length) {
      setVisibleHints((prev) => prev + 1);
    }
  };

  // Keyboard shortcuts: Ctrl+Enter (run), Ctrl+Shift+Enter (submit)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          handleSubmit();
        } else {
          handleRun();
        }
      }
    },
    [handleRun, handleSubmit]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // 🔹 Auto-scroll left panel to bottom whenever testResults or "Next Question" state changes
  useEffect(() => {
    if (leftPanelRef.current) {
      leftPanelRef.current.scrollTo({
        top: leftPanelRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [testResults, lastSubmitAllPassed]);

  const difficultyBadgeClass = (() => {
    const level = problem?.difficulty?.toLowerCase();
    if (level === 'easy') {
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    }
    if (level === 'medium') {
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
    if (level === 'hard') {
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    }
    return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300';
  })();

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Top bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRun}
              disabled={isRunning || !problem}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Run Code (Ctrl+Enter)"
            >
              <Play className="w-4 h-4" />
              Run
            </button>
            <button
              onClick={handleSubmit}
              disabled={isRunning || !problem}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Submit (Ctrl+Shift+Enter)"
            >
              <Send className="w-4 h-4" />
              Submit
            </button>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: Problem section */}
        <div
          ref={leftPanelRef}
          className="w-1/2 border-r border-gray-200 dark:border-gray-700 overflow-y-auto bg-white dark:bg-gray-800"
        >
          <div className="p-6">
            {loadingProblem && (
              <p className="text-gray-500 dark:text-gray-400">Loading problem...</p>
            )}

            {error && !loadingProblem && (
              <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            )}

            {problem && !loadingProblem && (
              <>
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {problem.title}
                    </h1>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyBadgeClass}`}
                    >
                      {problem.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Topic: {userInput} | Language:{' '}
                    {language.charAt(0).toUpperCase() + language.slice(1)}
                  </p>
                </div>

                <div className="prose dark:prose-invert max-w-none mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Description
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {problem.description}
                  </p>
                </div>

                {problem.examples?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Examples
                    </h3>
                    {problem.examples.map((example, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-3 font-mono text-sm"
                      >
                        <div className="mb-2">
                          <span className="text-gray-600 dark:text-gray-400">
                            Input:
                          </span>{' '}
                          <span className="text-gray-900 dark:text-white">
                            {example.input}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">
                            Output:
                          </span>{' '}
                          <span className="text-gray-900 dark:text-white">
                            {example.output}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {problem.constraints?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Constraints
                    </h3>
                    <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      {problem.constraints.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mb-6">
                  <button
                    onClick={() => setShowHints(!showHints)}
                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline mb-3"
                  >
                    <Lightbulb className="w-5 h-5" />
                    {showHints ? 'Hide Hints' : 'Show Hints'}
                  </button>

                  {showHints && problem.hints?.length > 0 && (
                    <div className="space-y-2">
                      {problem.hints.slice(0, visibleHints).map((hint, idx) => (
                        <div
                          key={idx}
                          className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3"
                        >
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <span className="font-semibold">Hint {idx + 1}:</span>{' '}
                            {hint}
                          </p>
                        </div>
                      ))}
                      {visibleHints < problem.hints.length && (
                        <button
                          onClick={showNextHint}
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Show next hint ({visibleHints}/{problem.hints.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {testResults.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Test Results
                    </h3>
                    <div className="space-y-2">
                      {testResults.map((result, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 p-3 rounded-lg ${
                            result.passed
                              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                              : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                          }`}
                        >
                          {result.passed ? (
                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                          )}
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {result.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 🔥 Next Question button, only when all tests passed */}
                {lastSubmitAllPassed && !loadingProblem && (
                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-colors"
                    >
                      Next Question →
                    </button>
                  </div>
                )}

              </>
            )}
          </div>
        </div>

        {/* RIGHT: Editor + console */}
        <div className="w-1/2 flex flex-col bg-gray-900">
          <div className="flex-1 overflow-hidden">
            <CodeEditor value={code} onChange={setCode} language={language} />
          </div>

          <div className="h-48 border-t border-gray-700 bg-gray-950 overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Terminal className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold text-gray-300">
                  Console Output
                </span>
              </div>
              <div className="font-mono text-sm text-gray-300 space-y-1">
                {output.length === 0 ? (
                  <p className="text-gray-500">
                    Run or submit your code to see output here...
                  </p>
                ) : (
                  output.map((line, idx) => (
                    <div
                      key={idx}
                      className={
                        line.startsWith('✓')
                          ? 'text-green-400'
                          : line.startsWith('✗')
                          ? 'text-red-400'
                          : ''
                      }
                    >
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
