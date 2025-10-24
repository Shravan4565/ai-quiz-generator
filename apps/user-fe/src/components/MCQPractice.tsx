import { useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, Award, RefreshCw } from 'lucide-react';

interface MCQPracticeProps {
  userInput: string;
  language: string;
  difficulty: string;
  onBack: () => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'Which method is used to merge two or more arrays in JavaScript?',
    options: ['concat()', 'merge()', 'combine()', 'join()'],
    correctAnswer: 0,
    explanation: 'The concat() method is used to merge two or more arrays. It does not change the existing arrays, but returns a new array.'
  },
  {
    id: 2,
    question: 'What will be the output of [1, 2, 3].map(x => x * 2)?',
    options: ['[1, 2, 3]', '[2, 4, 6]', '[1, 4, 9]', 'undefined'],
    correctAnswer: 1,
    explanation: 'The map() method creates a new array with the results of calling a function for every array element. Here, each element is multiplied by 2.'
  },
  {
    id: 3,
    question: 'Which method removes the last element from an array?',
    options: ['pop()', 'shift()', 'splice()', 'slice()'],
    correctAnswer: 0,
    explanation: 'The pop() method removes the last element from an array and returns that element. This method changes the length of the array.'
  },
  {
    id: 4,
    question: 'What does the filter() method return?',
    options: ['A modified original array', 'A new array with elements that pass the test', 'The first matching element', 'A boolean value'],
    correctAnswer: 1,
    explanation: 'The filter() method creates a new array with all elements that pass the test implemented by the provided function.'
  },
  {
    id: 5,
    question: 'Which method finds the index of the first element that satisfies a condition?',
    options: ['find()', 'indexOf()', 'findIndex()', 'search()'],
    correctAnswer: 2,
    explanation: 'The findIndex() method returns the index of the first element in the array that satisfies the provided testing function.'
  },
  {
    id: 6,
    question: 'What is the time complexity of accessing an array element by index?',
    options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
    correctAnswer: 2,
    explanation: 'Accessing an array element by index has O(1) constant time complexity because arrays provide direct access to elements.'
  },
  {
    id: 7,
    question: 'Which method adds one or more elements to the beginning of an array?',
    options: ['push()', 'unshift()', 'concat()', 'splice()'],
    correctAnswer: 1,
    explanation: 'The unshift() method adds one or more elements to the beginning of an array and returns the new length of the array.'
  },
  {
    id: 8,
    question: 'What does the reduce() method do?',
    options: ['Removes elements from array', 'Filters array elements', 'Executes a reducer function on each element, resulting in a single output value', 'Sorts the array'],
    correctAnswer: 2,
    explanation: 'The reduce() method executes a reducer function on each element of the array, resulting in a single output value.'
  },
  {
    id: 9,
    question: 'Which method checks if at least one element passes a test?',
    options: ['every()', 'some()', 'includes()', 'find()'],
    correctAnswer: 1,
    explanation: 'The some() method tests whether at least one element in the array passes the test implemented by the provided function.'
  },
  {
    id: 10,
    question: 'What is the result of [1, 2, 3].slice(1, 2)?',
    options: ['[1]', '[2]', '[2, 3]', '[1, 2]'],
    correctAnswer: 1,
    explanation: 'The slice() method returns a shallow copy of a portion of an array. slice(1, 2) extracts from index 1 up to (but not including) index 2.'
  }
];

export default function MCQPractice({ userInput, language, onBack }: MCQPracticeProps) {
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState<number | null>(null);

  const handleAnswerSelect = (questionId: number, optionIndex: number) => {
    if (!submitted) {
      setAnswers({ ...answers, [questionId]: optionIndex });
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setShowExplanation(null);
  };

  const calculateScore = () => {
    let correct = 0;
    SAMPLE_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) correct++;
    });
    return correct;
  };

  const score = submitted ? calculateScore() : 0;
  const percentage = submitted ? Math.round((score / SAMPLE_QUESTIONS.length) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6 border border-gray-200 dark:border-gray-700">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            MCQ Practice: {language.charAt(0).toUpperCase() + language.slice(1)}
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">Topic: {userInput}</p>
          {/* <p className="text-gray-600 dark:text-gray-300 mb-4">Difficulty: {difficulty.toUpperCase()}</p> */}

          {submitted && (
            <div className={`p-4 rounded-lg mb-6 ${percentage >= 70 ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800' : 'bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Award className={`w-8 h-8 ${percentage >= 70 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`} />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      Score: {score}/{SAMPLE_QUESTIONS.length}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {percentage}% - {percentage >= 70 ? 'Great job!' : 'Keep practicing!'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {SAMPLE_QUESTIONS.map((question, idx) => {
            const isAnswered = answers[question.id] !== undefined;
            const isCorrect = submitted && answers[question.id] === question.correctAnswer;
            const isWrong = submitted && answers[question.id] !== question.correctAnswer && isAnswered;

            return (
              <div
                key={question.id}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-2 transition-all ${
                  submitted
                    ? isCorrect
                      ? 'border-green-500 dark:border-green-600'
                      : isWrong
                      ? 'border-red-500 dark:border-red-600'
                      : 'border-gray-200 dark:border-gray-700'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-start gap-3 mb-4">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-semibold">
                    {idx + 1}
                  </span>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white flex-1">
                    {question.question}
                  </h3>
                  {submitted && isCorrect && <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />}
                  {submitted && isWrong && <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />}
                </div>

                <div className="space-y-2 ml-11">
                  {question.options.map((option, optionIdx) => {
                    const isSelected = answers[question.id] === optionIdx;
                    const isCorrectOption = optionIdx === question.correctAnswer;

                    return (
                      <button
                        key={optionIdx}
                        onClick={() => handleAnswerSelect(question.id, optionIdx)}
                        disabled={submitted}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          submitted
                            ? isCorrectOption
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20 dark:border-green-600'
                              : isSelected
                              ? 'border-red-500 bg-red-50 dark:bg-red-900/20 dark:border-red-600'
                              : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                            : isSelected
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-600'
                            : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                        } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        <span className="text-gray-900 dark:text-white">{option}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="ml-11 mt-4">
                    <button
                      onClick={() => setShowExplanation(showExplanation === question.id ? null : question.id)}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {showExplanation === question.id ? 'Hide' : 'Show'} explanation
                    </button>
                    {showExplanation === question.id && (
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        {question.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length !== SAMPLE_QUESTIONS.length}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              Submit Answers
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
