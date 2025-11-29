import { ArrowLeft, TrendingUp, Target, Award, Calendar, Flame, Code2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProfilePageProps {
  onBack: () => void;
}

const STATS = {
  totalProblems: 127,
  solvedProblems: 48,
  accuracy: 82,
  streak: 7,
  timeSpent: 1240,
  rank: 1247,
};

const SKILL_TAGS = [
  { name: 'Arrays', level: 85, color: 'blue' },
  { name: 'Strings', level: 72, color: 'green' },
  { name: 'Algorithms', level: 68, color: 'purple' },
  { name: 'Data Structures', level: 75, color: 'orange' },
  { name: 'Dynamic Programming', level: 45, color: 'red' },
  { name: 'Recursion', level: 60, color: 'yellow' },
];

const RECENT_ACTIVITY = [
  { title: 'Two Sum Problem', language: 'JavaScript', status: 'passed', date: '2 hours ago' },
  { title: 'Binary Search', language: 'Python', status: 'passed', date: '5 hours ago' },
  { title: 'Merge Sorted Arrays', language: 'JavaScript', status: 'failed', date: '1 day ago' },
  { title: 'Valid Parentheses', language: 'TypeScript', status: 'passed', date: '1 day ago' },
  { title: 'Longest Substring', language: 'Java', status: 'passed', date: '2 days ago' },
];

const RECOMMENDATIONS = [
  'Try more Dynamic Programming problems to improve your skills',
  'Practice Recursion to strengthen your foundation',
  'Review your failed attempts on array problems',
];

export default function ProfilePage({ onBack }: ProfilePageProps) {
  const { user, userProfile } = useAuth();

  // Get user display name - prefer userProfile, then user metadata, then email
  const displayName =
    userProfile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'User';

  // Get user email
  const userEmail = user?.email || userProfile?.email || '';

  // Get avatar URL - prefer userProfile, then user metadata
  const avatarUrl = userProfile?.avatar_url || user?.user_metadata?.avatar_url;

  // Generate initials from name or email
  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const initials = displayName.includes('@')
    ? displayName.substring(0, 2).toUpperCase()
    : getInitials(displayName);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-20 h-20 rounded-full object-cover border-2 border-blue-600 dark:border-blue-400"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {initials}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{displayName}</h1>
              {userEmail && (
                <p className="text-gray-600 dark:text-gray-400">{userEmail}</p>
              )}
              <p className="text-gray-500 dark:text-gray-500 text-sm mt-1">
                Rank #{STATS.rank.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-3xl font-bold text-gray-900 dark:text-white">{STATS.solvedProblems}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Problems Solved</p>
            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${(STATS.solvedProblems / STATS.totalProblems) * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {STATS.solvedProblems} / {STATS.totalProblems}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-3xl font-bold text-gray-900 dark:text-white">{STATS.accuracy}%</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Accuracy Rate</p>
            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: `${STATS.accuracy}%` }} />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <span className="text-3xl font-bold text-gray-900 dark:text-white">{STATS.streak}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Day Streak</p>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Keep it up!</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                {Math.floor(STATS.timeSpent / 60)}h
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Time Spent</p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              {STATS.timeSpent % 60}m this month
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Skill Map</h2>
            </div>
            <div className="space-y-4">
              {SKILL_TAGS.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {skill.name}
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {skill.level}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`bg-${skill.color}-600 h-2 rounded-full transition-all`}
                      style={{
                        width: `${skill.level}%`,
                        backgroundColor: getColorValue(skill.color),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                AI Recommendations
              </h2>
            </div>
            <div className="space-y-3">
              {RECOMMENDATIONS.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-300">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="w-5 h-5 text-green-600 dark:text-green-400" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {RECENT_ACTIVITY.map((activity, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      activity.status === 'passed'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                  />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {activity.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {activity.language}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      activity.status === 'passed'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}
                  >
                    {activity.status}
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {activity.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getColorValue(color: string): string {
  const colors: { [key: string]: string } = {
    blue: '#2563eb',
    green: '#16a34a',
    purple: '#9333ea',
    orange: '#ea580c',
    red: '#dc2626',
    yellow: '#ca8a04',
  };
  return colors[color] || colors.blue;
}
