import React, { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import ContentCard from './components/ContentCard';

function App() {
  // Authentication States
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');

  // Dashboard States
  const [view, setView] = useState('ai-feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [contents, setContents] = useState([]);
  const [stats, setStats] = useState({ new_today: 0, total: 0 });
  const [savedArticles, setSavedArticles] = useState([]);
  const [showSaved, setShowSaved] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // YOUR BRANDING
  const APP_NAME = 'AI & Tech Trends';
  const APP_SUBHEADING = 'Live content aggregation';

  const feeds = [
    { id: 'ai-feed', name: 'AI Research', icon: '🧠', color: 'from-blue-600 to-blue-700', sources: 3 },
    { id: 'articles', name: 'Tech News', icon: '📰', color: 'from-emerald-600 to-emerald-700', sources: 4 },
    { id: 'papers', name: 'Papers', icon: '📄', color: 'from-purple-600 to-purple-700', sources: 2 },
    { id: 'repos', name: 'GitHub', icon: '💻', color: 'from-orange-600 to-orange-700', sources: 2 },
    { id: 'videos', name: 'Videos', icon: '🎬', color: 'from-rose-600 to-rose-700', sources: 1 }
  ];

  const LIVE_APIS = {
    'ai-feed': [
      'https://api.rss2json.com/v1/api.json?rss_url=https://export.arxiv.org/rss/cs.AI',
      'https://api.rss2json.com/v1/api.json?rss_url=https://export.arxiv.org/rss/cs.LG'
    ],
    articles: [
      'https://api.rss2json.com/v1/api.json?rss_url=https://feeds.feedburner.com/venturebeat',
      'https://api.rss2json.com/v1/api.json?rss_url=https://feeds.feedburner.com/TechCrunch'
    ]
  };

  // Check if user is already logged in
  useEffect(() => {
    const isLogged = localStorage.getItem('isLoggedIn') === 'true';
    const email = localStorage.getItem('currentUserEmail');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find((u) => u.email === email);

    if (isLogged && email && user) {
      setIsLoggedIn(true);
      setUserEmail(email);
      setUserName(user.name);
      setSavedArticles(user.savedArticles || []);
    }
  }, []);

  const fetchLiveContent = useCallback(
    async () => {
      setLoading(true);
      try {
        const apis = LIVE_APIS[view] || LIVE_APIS['ai-feed'];
        let allContent = [];

        for (const apiUrl of apis?.slice(0, 2) || []) {
          try {
            const res = await fetch(apiUrl);
            const data = await res.json();
            data.items?.slice(0, 6).forEach((item) => {
              allContent.push({
                id: item.pubDate + Math.random(),
                title: item.title,
                link: item.link,
                summary: item.description?.replace(/<[^>]*>/g, '').slice(0, 200) + '...',
                source: 'Live RSS',
                pub_date: item.pubDate,
                category: view
              });
            });
          } catch (e) {
            // silently ignore individual feed errors
          }
        }

        let filtered = allContent;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          filtered = allContent.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.summary.toLowerCase().includes(q)
          );
        }

        filtered.sort((a, b) => new Date(b.pub_date) - new Date(a.pub_date));
        setContents(filtered.slice(0, 12));
        setStats({ new_today: filtered.length, total: allContent.length });
      } catch (e) {
        setContents([]);
      }
      setLoading(false);
    },
    [view, searchQuery]
  );

  const toggleSaveArticle = (article) => {
    const isSaved = savedArticles.some((saved) => saved.id === article.id);
    let updatedSaved;

    if (isSaved) {
      updatedSaved = savedArticles.filter((saved) => saved.id !== article.id);
    } else {
      updatedSaved = [article, ...savedArticles];
    }

    setSavedArticles(updatedSaved);

    // Update user data in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex((u) => u.email === userEmail);
    if (userIndex !== -1) {
      users[userIndex].savedArticles = updatedSaved;
      localStorage.setItem('users', JSON.stringify(users));
    }
  };

  const handleLoginSuccess = (email) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find((u) => u.email === email);
    if (user) {
      setIsLoggedIn(true);
      setUserEmail(email);
      setUserName(user.name);
      setSavedArticles(user.savedArticles || []);
      setLoginOpen(false);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUserEmail', email);
      localStorage.setItem('loginTime', Date.now().toString());
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail('');
    setUserName('');
    setSavedArticles([]);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUserEmail');
    localStorage.removeItem('loginTime');
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchLiveContent();
      const interval = setInterval(fetchLiveContent, 3 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [fetchLiveContent, isLoggedIn]);

  // Choose which main view to render (landing vs dashboard)
  const mainView = !isLoggedIn ? (
    // LANDING PAGE (Not logged in)
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <header className="bg-white/80 backdrop-blur-xl shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl lg:text-4xl font-black bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text">
            {APP_NAME}
          </h1>
          <p className="text-lg text-gray-600 mt-1">{APP_SUBHEADING}</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold mb-8">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Real-time AI & Tech trends
            </div>

            <h2 className="text-5xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight">
              Stay ahead of the{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI revolution
              </span>
            </h2>

            <p className="text-xl text-gray-700 mb-8 leading-relaxed max-w-2xl">
              Your intelligent dashboard for AI news, research papers, GitHub repos, and tech videos - all summarized and personalized.
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-12">
              {[
                { icon: '⚡', title: 'Real-time trends', desc: 'Live Arxiv + TechCrunch' },
                { icon: '🤖', title: 'AI summaries', desc: 'Intelligent distillation' },
                { icon: '📚', title: 'Research papers', desc: 'Simplified access' },
                { icon: '⭐', title: 'Personalized', desc: 'Tailored recommendations' }
              ].map((feature, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-6 bg-white/50 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 hover:shadow-2xl transition-all"
                >
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg mt-0.5">
                    <span className="text-2xl">{feature.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-gray-600">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setLoginOpen(true)}
              className="px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xl rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1 w-fit"
            >
              🚀 Start Free Trial
            </button>
          </div>

          <div className="lg:pl-16">
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-10 lg:p-12 max-w-md mx-auto">
              <div className="text-center mb-10">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl border-4 border-white">
                  <span className="text-4xl font-black text-white">AI</span>
                </div>
                <h3 className="text-3xl font-black text-gray-900 mb-3">Welcome</h3>
                <p className="text-xl text-gray-600">Sign up or login to continue</p>
              </div>
              <button
                onClick={() => setLoginOpen(true)}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all mb-4"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    // DASHBOARD (Logged in)
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-2xl font-bold text-white">AI</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{APP_NAME}</h1>
                <p className="text-sm text-gray-500">{APP_SUBHEADING}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-blue-50 text-blue-800 text-sm font-semibold px-4 py-2 rounded-2xl border border-blue-200 hidden md:flex">
                {stats.new_today} new • Live
              </div>
              <button
                onClick={fetchLiveContent}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all text-sm"
              >
                🔄 Refresh
              </button>
              <button
                onClick={handleLogout}
                className="px-5 py-2.5 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-5rem)]">
        {/* Mobile overlay */}
        <div
          className={`lg:hidden fixed inset-0 z-40 bg-black/50 ${
            isMobileMenuOpen ? 'block' : 'hidden'
          }`}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Sidebar */}
        <aside
          className={`bg-white border-r border-gray-200 shadow-sm lg:w-72 w-64 transform transition-transform -translate-x-full lg:translate-x-0 z-50 h-[calc(100vh-5rem)] overflow-y-auto ${
            isMobileMenuOpen ? 'translate-x-0' : ''
          }`}
        >
          <div className="p-6 pt-8 space-y-4">
            <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-4">
              <h3 className="text-xl font-semibold text-gray-900">Content Sources</h3>
              <button
                onClick={() => setShowSaved(!showSaved)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-all flex items-center gap-1 text-sm font-medium"
              >
                <span className="text-lg">📌</span>
                <span>Saved ({savedArticles.length})</span>
              </button>
            </div>

            {!showSaved ? (
              feeds.map((feed) => {
                const isActive = view === feed.id;
                return (
                  <button
                    key={feed.id}
                    onClick={() => {
                      setView(feed.id);
                      setSearchQuery('');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:shadow-md ${
                      isActive
                        ? 'bg-gradient-to-r ' +
                          feed.color +
                          ' text-white shadow-lg border-2 border-white/20'
                        : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-900'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-all ${
                        isActive ? 'bg-white/20 scale-105' : 'bg-gray-50'
                      }`}
                    >
                      <span className="text-xl">{feed.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{feed.name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1.5">
                        {isActive && (
                          <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
                        )}
                        <span>{feed.sources} sources</span>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Saved Articles ({savedArticles.length})
                </h4>
                {savedArticles.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-4">📌</div>
                    <p className="text-sm">No saved articles yet</p>
                    <p className="text-xs">Click save button on articles to bookmark</p>
                  </div>
                ) : (
                  savedArticles.slice(0, 8).map((article) => (
                    <div
                      key={article.id}
                      className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-all cursor-pointer group"
                    >
                      <div className="font-semibold text-sm line-clamp-2 mb-1 group-hover:text-blue-600">
                        {article.title}
                      </div>
                      <div className="text-xs text-gray-500 line-clamp-1">
                        {article.summary}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="px-8 py-8 border-b border-gray-100 bg-white">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
              <div>
                <h1 className="text-4xl font-black text-gray-900">
                  {feeds.find((f) => f.id === view)?.name}
                </h1>
                <div className="flex items-center gap-3 text-sm text-gray-600 mt-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span>{stats.new_today} new today • Live</span>
                  <span>• Welcome, {userName.split(' ')[0]}</span>
                </div>
              </div>
              <input
                type="text"
                placeholder="Search content..."
                className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 lg:w-80"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {loading ? (
                Array(12)
                  .fill(0)
                  .map((_, i) => (
                    <div
                      key={i}
                      className="animate-pulse bg-gray-100 rounded-2xl p-6 h-72 shadow-sm border border-gray-200"
                    ></div>
                  ))
              ) : contents.length > 0 ? (
                contents.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    onSave={toggleSaveArticle}
                    isSaved={savedArticles.some((saved) => saved.id === item.id)}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-32">
                  <div className="text-7xl mb-8 animate-bounce">🚀</div>
                  <h2 className="text-3xl font-black text-gray-900 mb-4">
                    Loading live content...
                  </h2>
                  <p className="text-xl text-gray-600 mb-8">
                    Fetching real-time AI papers, news, and repos
                  </p>
                  <button
                    onClick={fetchLiveContent}
                    className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all"
                  >
                    🔄 Load Live Content
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );

  return (
    <>
      {mainView}

      {loginOpen && (
        <Login
          onClose={() => setLoginOpen(false)}
          onSuccess={handleLoginSuccess}
        />
      )}
    </>
  );
}

export default App;
