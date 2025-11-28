import { useState } from 'react';
import LandingPage from './components/LandingPage';
import MCQPractice from './components/MCQPractice';
import CodingPractice from './components/CodingPractice';
import ProfilePage from './components/ProfilePage';
import { Moon, Sun } from 'lucide-react';

function App() {
  const [page, setPage] = useState<'landing' | 'mcq' | 'Coding' | 'profile'>('landing');
  const [userInput, setUserInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [difficulty, setDifficulty] = useState('easy');

  const [darkMode, setDarkMode] = useState(false);

  const handleStartPractice = (input: string, mode: 'mcq' | 'Coding', language: string, difficulty : string) => {
    setUserInput(input);
    setSelectedLanguage(language);
    setPage(mode === 'mcq' ? 'mcq' : 'Coding');
    setDifficulty(difficulty);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 transition-colors">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button
                onClick={() => setPage('landing')}
                className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              >
                CodeMaster AI
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-600" />}
                </button>
                <button
                  onClick={() => setPage('profile')}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Profile
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main>
          {page === 'landing' && <LandingPage onStartPractice={handleStartPractice} />}
          {page === 'mcq' && <MCQPractice userInput={userInput} language={selectedLanguage} difficulty={difficulty}  onBack={() => setPage('landing')} />}
          {page === 'Coding' && <CodingPractice userInput={userInput} language={selectedLanguage} difficulty={difficulty} onBack={() => setPage('landing')} />}
          {page === 'profile' && <ProfilePage onBack={() => setPage('landing')} />}
        </main>
      </div>
    </div>
  );
}

export default App;
