import React, { useState, useEffect } from 'react';

const Login = ({ onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLogin, setIsLogin] = useState(true); // true = Login, false = Signup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load saved email
  useEffect(() => {
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // FIELD VALIDATION
    if (!email || !password) {
      setError('Please fill all required fields');
      setLoading(false);
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter valid email address');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (!isLogin && !name) {
      setError('Please enter your full name');
      setLoading(false);
      return;
    }

    // CHECK IF USER EXISTS (REAL AUTH LOGIC)
    try {
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      
      if (isLogin) {
        // LOGIN MODE - Check if user exists
        const userExists = existingUsers.find(user => 
          user.email === email && user.password === password
        );
        
        if (!userExists) {
          setError('No account found with this email/password');
          setLoading(false);
          return;
        }
      } else {
        // SIGNUP MODE - Check if email already exists
        const emailExists = existingUsers.find(user => user.email === email);
        if (emailExists) {
          setError('Account with this email already exists. Please sign in.');
          setLoading(false);
          return;
        }
        
        // CREATE NEW USER
        const newUser = {
          id: Date.now().toString(),
          name,
          email,
          password, // In production, hash this!
          joined: new Date().toISOString(),
          savedArticles: []
        };
        
        existingUsers.push(newUser);
        localStorage.setItem('users', JSON.stringify(existingUsers));
      }

      // LOGIN SUCCESS - Store session
      localStorage.setItem('currentUserEmail', email);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('loginTime', Date.now().toString());
      
      onSuccess(email);
      
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('demo@aitrends.com');
    setPassword('demo123');
    setName('');
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white/95 backdrop-blur-2xl rounded-3xl p-8 lg:p-10 shadow-2xl w-full max-w-md border border-gray-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-1">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-gray-600">
              {isLogin 
                ? 'Sign in to access your AI dashboard' 
                : 'Join thousands tracking AI trends'
              }
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-2xl transition-all"
          >
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-4 py-3.5 border border-gray-300 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required={!isLogin}
                disabled={loading}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-3.5 border border-gray-300 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder={isLogin ? "Enter your password" : "Create password (6+ chars)"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-3.5 border border-gray-300 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email || !password || (!isLogin && !name)}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>{isLogin ? 'Signing In...' : 'Creating Account...'}</span>
              </>
            ) : (
              <span>{isLogin ? '👋 Sign In' : '🚀 Create Account'}</span>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setPassword('');
              setName('');
            }}
            className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors"
            disabled={loading}
          >
            {isLogin 
              ? "Don't have an account? Create one" 
              : "Already have account? Sign in"
            }
          </button>
        </div>

        {/* Demo */}
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
          <div className="font-semibold text-emerald-800 mb-2">⚡ Quick Demo</div>
          <div className="grid grid-cols-2 gap-2 text-sm text-emerald-700 mb-3">
            <div><strong>Email:</strong> demo@aitrends.com</div>
            <div><strong>Password:</strong> demo123</div>
          </div>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all"
            disabled={loading}
          >
            Use Demo Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
