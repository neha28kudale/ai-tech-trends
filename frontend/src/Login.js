import React, { useState } from 'react';

export default function Login({ onClose, onSuccess }) {
  const [email, setEmail] = useState('neha@test.com');
  const [password, setPassword] = useState('123');
  const [loading, setLoading] = useState(false);

  const fakeLogin = () => {
    setLoading(true);
    setTimeout(() => {
      // FAKE SUCCESS - skips backend completely
      const fakeToken = `token-${email}`;
      localStorage.setItem('token', fakeToken);
      onSuccess(fakeToken);
      onClose();
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-blue-500/50 rounded-3xl p-10 w-full max-w-md shadow-2xl">
        <h2 className="text-4xl font-black mb-8 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent text-center">
          🚀 AI Tech Trends
        </h2>
        
        <div className="space-y-4">
          <input
            className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-all"
            placeholder="neha@test.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <input
            className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-all"
            type="password"
            placeholder="123"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button
            onClick={fakeLogin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 transition-all shadow-lg"
          >
            {loading ? '🎉 Logging in...' : '🚀 Enter Dashboard'}
          </button>
        </div>

        <div className="text-center mt-6 text-sm text-gray-400 space-y-1">
          <div>✅ Demo: neha@test.com / 123</div>
          <div>⚡ Instant access - no backend needed</div>
          <div>🎯 Hackathon ready!</div>
        </div>
      </div>
    </div>
  );
}
