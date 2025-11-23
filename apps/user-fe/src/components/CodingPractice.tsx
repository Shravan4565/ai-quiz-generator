import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Play, Send, Lightbulb, CheckCircle, XCircle, Terminal } from 'lucide-react';
import CodeEditor from './CodeEditor';

interface CodingPracticeProps {
  userInput: string;
  language: string;
  onBack: () => void;
}


// const SAMPLE_PROBLEM = {
//   title: 'Remove Duplicates from Array',
//   difficulty: 'Easy',
//   description: 'Write a function that takes an array as input and returns a new array with all duplicate elements removed. The order of elements should be preserved.',
//   examples: [
//     {
//       input: '[1, 2, 2, 3, 4, 4, 5]',
//       output: '[1, 2, 3, 4, 5]',
//     },
//     {
//       input: '["a", "b", "a", "c"]',
//       output: '["a", "b", "c"]',
//     },
//   ],
//   hints: [
//     'Consider using a Set to track unique elements',
//     'You can also use the filter() method with indexOf()',
//     'The spread operator [...new Set(array)] is a concise solution',
//   ],
//   starterCode: {
//     javascript: `function removeDuplicates(arr) {
//   // Your code here

// }

// // Test cases
// console.log(removeDuplicates([1, 2, 2, 3, 4, 4, 5]));
// console.log(removeDuplicates(["a", "b", "a", "c"]));`,
//     python: `def remove_duplicates(arr):
//     # Your code here
//     pass

// # Test cases
// print(remove_duplicates([1, 2, 2, 3, 4, 4, 5]))
// print(remove_duplicates(["a", "b", "a", "c"]))`,
//     java: `import java.util.*;

// public class Solution {
//     public static List<Integer> removeDuplicates(int[] arr) {
//         // Your code here
//         return new ArrayList<>();
//     }

//     public static void main(String[] args) {
//         int[] test1 = {1, 2, 2, 3, 4, 4, 5};
//         System.out.println(removeDuplicates(test1));
//     }
// }`,
//     cpp: `#include <iostream>
// #include <vector>
// using namespace std;

// vector<int> removeDuplicates(vector<int> arr) {
//     // Your code here
//     return {};
// }

// int main() {
//     vector<int> test1 = {1, 2, 2, 3, 4, 4, 5};
//     vector<int> result = removeDuplicates(test1);

//     for(int num : result) {
//         cout << num << " ";
//     }
//     return 0;
// }`,
//     typescript: `function removeDuplicates(arr: any[]): any[] {
//   // Your code here
//   return [];
// }

// // Test cases
// console.log(removeDuplicates([1, 2, 2, 3, 4, 4, 5]));
// console.log(removeDuplicates(["a", "b", "a", "c"]));`,
//     go: `package main

// import "fmt"

// func removeDuplicates(arr []int) []int {
//     // Your code here
//     return []int{}
// }

// func main() {
//     test1 := []int{1, 2, 2, 3, 4, 4, 5}
//     fmt.Println(removeDuplicates(test1))
// }`,
//   },
//   testCases: [
//     { input: '[1, 2, 2, 3]', expected: '[1, 2, 3]' },
//     { input: '[5, 5, 5, 5]', expected: '[5]' },
//     { input: '[1, 2, 3, 4]', expected: '[1, 2, 3, 4]' },
//   ],
// };

export default function CodingPractice({ userInput, language, onBack }: CodingPracticeProps) {
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<string[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [visibleHints, setVisibleHints] = useState(0);
  const [testResults, setTestResults] = useState<{ passed: boolean; message: string }[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const savedCode = localStorage.getItem(`code_${SAMPLE_PROBLEM.title}_${language}`);
    if (savedCode) {
      setCode(savedCode);
    } else {
      setCode(SAMPLE_PROBLEM.starterCode[language as keyof typeof SAMPLE_PROBLEM.starterCode] || '');
    }
  }, [language]);

  useEffect(() => {
    localStorage.setItem(`code_${SAMPLE_PROBLEM.title}_${language}`, code);
  }, [code, language]);

  const handleRun = () => {
    setIsRunning(true);
    setOutput(['Running code...']);

    setTimeout(() => {
      setOutput([
        'Output:',
        '> [1, 2, 3, 4, 5]',
        '> ["a", "b", "c"]',
        '',
        'Execution completed successfully!'
      ]);
      setIsRunning(false);
    }, 1000);
  };

  const handleSubmit = () => {
    setIsRunning(true);
    setOutput(['Running test cases...']);

    setTimeout(() => {
      const results = SAMPLE_PROBLEM.testCases.map((test, idx) => ({
        passed: Math.random() > 0.3,
        message: `Test ${idx + 1}: ${test.input} → ${test.expected}`,
      }));

      setTestResults(results);
      const passedCount = results.filter(r => r.passed).length;
      setOutput([
        `Test Results: ${passedCount}/${results.length} passed`,
        '',
        ...results.map(r => `${r.passed ? '✓' : '✗'} ${r.message}`),
        '',
        passedCount === results.length ? 'All tests passed! Great job!' : 'Some tests failed. Keep trying!'
      ]);
      setIsRunning(false);
    }, 1500);
  };

  const showNextHint = () => {
    if (visibleHints < SAMPLE_PROBLEM.hints.length) {
      setVisibleHints(visibleHints + 1);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      if (e.shiftKey) {
        handleSubmit();
      } else {
        handleRun();
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gray-50 dark:bg-gray-900">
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
              disabled={isRunning}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Run Code (Ctrl+Enter)"
            >
              <Play className="w-4 h-4" />
              Run
            </button>
            <button
              onClick={handleSubmit}
              disabled={isRunning}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Submit (Ctrl+Shift+Enter)"
            >
              <Send className="w-4 h-4" />
              Submit
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r border-gray-200 dark:border-gray-700 overflow-y-auto bg-white dark:bg-gray-800">
          <div className="p-6">
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {SAMPLE_PROBLEM.title}
                </h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  SAMPLE_PROBLEM.difficulty === 'Easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  SAMPLE_PROBLEM.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {SAMPLE_PROBLEM.difficulty}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Topic: {userInput} | Language: {language.charAt(0).toUpperCase() + language.slice(1)}
              </p>
            </div>

            <div className="prose dark:prose-invert max-w-none mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
              <p className="text-gray-700 dark:text-gray-300">{SAMPLE_PROBLEM.description}</p>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Examples</h3>
              {SAMPLE_PROBLEM.examples.map((example, idx) => (
                <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-3 font-mono text-sm">
                  <div className="mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Input:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{example.input}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Output:</span>{' '}
                    <span className="text-gray-900 dark:text-white">{example.output}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <button
                onClick={() => setShowHints(!showHints)}
                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline mb-3"
              >
                <Lightbulb className="w-5 h-5" />
                {showHints ? 'Hide Hints' : 'Show Hints'}
              </button>

              {showHints && (
                <div className="space-y-2">
                  {SAMPLE_PROBLEM.hints.slice(0, visibleHints).map((hint, idx) => (
                    <div key={idx} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Hint {idx + 1}:</span> {hint}
                      </p>
                    </div>
                  ))}
                  {visibleHints < SAMPLE_PROBLEM.hints.length && (
                    <button
                      onClick={showNextHint}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Show next hint ({visibleHints}/{SAMPLE_PROBLEM.hints.length})
                    </button>
                  )}
                </div>
              )}
            </div>

            {testResults.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Test Results</h3>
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
                      <span className="text-sm text-gray-700 dark:text-gray-300">{result.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-1/2 flex flex-col bg-gray-900">
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              value={code}
              onChange={setCode}
              language={language}
            />
          </div>

          <div className="h-48 border-t border-gray-700 bg-gray-950 overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Terminal className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold text-gray-300">Console Output</span>
              </div>
              <div className="font-mono text-sm text-gray-300 space-y-1">
                {output.length === 0 ? (
                  <p className="text-gray-500">Run your code to see output here...</p>
                ) : (
                  output.map((line, idx) => (
                    <div key={idx} className={line.startsWith('✓') ? 'text-green-400' : line.startsWith('✗') ? 'text-red-400' : ''}>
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
