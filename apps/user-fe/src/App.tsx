import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import MCQPractice from './components/MCQPractice';
import CodingPractice from './components/CodingPractice';
import ProfilePage from './components/ProfilePage';
import LoginPage from './components/LoginPage';
import { Moon, Sun, LogOut } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { signOut } from './lib/auth';

type PageType = 'landing' | 'mcq' | 'coding' | 'profile' | 'auth-callback';

function App() {
  const [page, setPage] = useState<'landing' | 'mcq' | 'Coding' | 'profile'>('landing');
  const [userInput, setUserInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [difficulty, setDifficulty] = useState('easy');

  const [darkMode, setDarkMode] = useState(() => {
    // Check localStorage first, then system preference
    const saved = localStorage.getItem('darkMode');
    let isDark = false;

    if (saved !== null) {
      isDark = saved === 'true';
    } else {
      // Check system preference
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    // Apply immediately to prevent flash
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    return isDark;
  });
  const { isLoading, isAuthenticated, userProfile } = useAuth();

  // Apply dark mode to document root and persist to localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  useEffect(() => {
    const handleAuthCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const error = params.get('error');
      const errorDescription = params.get('error_description');

      if (code || error) {
        console.log('[App] OAuth callback detected:', { hasCode: !!code, hasError: !!error });
        setPage('auth-callback');

        if (error) {
          console.error('[App] OAuth error:', error, errorDescription);
          // Clear query params and redirect to landing
          window.history.replaceState({}, '', window.location.pathname);
          // Wait a bit for auth state to update, then redirect
          setTimeout(() => {
            setPage('landing');
          }, 500);
          return;
        }

        // Supabase with detectSessionInUrl: true will automatically process the code
        // We need to wait for it to complete before clearing the URL
        // The onAuthStateChange in AuthContext will handle the session
        // Wait a bit longer to ensure Supabase processes the callback
        setTimeout(() => {
          // Only clear if we're still on auth-callback page
          if (window.location.search.includes('code=')) {
            window.history.replaceState({}, '', window.location.pathname);
            console.log('[App] Cleared OAuth callback URL params');
          }
        }, 2000);
      }
    };

    handleAuthCallback();
  }, []);

  // Redirect from auth-callback to landing once authenticated
  useEffect(() => {
    if (page === 'auth-callback' && isAuthenticated && !isLoading) {
      // Small delay to ensure everything is settled
      const timer = setTimeout(() => {
        setPage('landing');
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [page, isAuthenticated, isLoading]);

  const handleStartPractice = (input: string, mode: 'mcq' | 'Coding', language: string, difficulty: string) => {
    setUserInput(input);
    setSelectedLanguage(language);
    setPage(mode === 'mcq' ? 'mcq' : 'Coding');
    setDifficulty(difficulty);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setPage('landing');
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onAuthSuccess={() => setPage('landing')} />;
  }

  if (page === 'auth-callback') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Completing sign in...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 transition-colors">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button
                onClick={() => setPage('landing')}
                className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
              >
                CodeMaster AI
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    const newDarkMode = !darkMode;
                    console.log('Toggling dark mode:', { current: darkMode, new: newDarkMode });
                    setDarkMode(newDarkMode);
                    // Apply immediately to DOM
                    const root = document.documentElement;
                    if (newDarkMode) {
                      root.classList.add('dark');
                      console.log('Added dark class to html element');
                    } else {
                      root.classList.remove('dark');
                      console.log('Removed dark class from html element');
                    }
                    localStorage.setItem('darkMode', newDarkMode.toString());
                    console.log('Dark mode state:', {
                      state: newDarkMode,
                      htmlHasDark: root.classList.contains('dark'),
                      saved: localStorage.getItem('darkMode')
                    });
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
                </button>
                <button
                  onClick={() => setPage('profile')}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {userProfile?.full_name || 'Profile'}
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main>
          {page === 'landing' && <LandingPage onStartPractice={handleStartPractice} />}
          {page === 'mcq' && <MCQPractice userInput={userInput} language={selectedLanguage} difficulty={difficulty} onBack={() => setPage('landing')} />}
          {page === 'Coding' && <CodingPractice userInput={userInput} language={selectedLanguage} difficulty={difficulty} onBack={() => setPage('landing')} />}
          {page === 'profile' && <ProfilePage onBack={() => setPage('landing')} />}
        </main>
      </div>
    </>
  );
}

export default App;
