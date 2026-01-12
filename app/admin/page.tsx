'use client';

import { useState, useEffect } from 'react';
import AdminUpload from '@/components/AdminUpload';
import { Supermarket } from '@/lib/types';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Store password in cookie for API auth
    document.cookie = `admin_auth=${password}; path=/; max-age=3600; samesite=strict`;
    setIsAuthenticated(true);
    setError('');
    loadData();
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/supermarkets');
      if (res.ok) {
        const data = await res.json();
        setSupermarkets(data);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    document.cookie = 'admin_auth=; path=/; max-age=0';
    setIsAuthenticated(false);
    setPassword('');
    setSupermarkets([]);
  };

  useEffect(() => {
    // Check if already authenticated
    const cookies = document.cookie.split(';');
    const authCookie = cookies.find(c => c.trim().startsWith('admin_auth='));
    if (authCookie) {
      setIsAuthenticated(true);
      loadData();
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg border border-stone-200 p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-lg font-bold">J</span>
            </div>
            <h1 className="text-xl font-semibold text-stone-900">Admin Access</h1>
            <p className="text-sm text-stone-500 mt-1">Enter password to manage data</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-stone-700 mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg 
                          focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Enter admin password"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-amber-600 
                        rounded-lg hover:bg-amber-700 transition-colors"
            >
              Login
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-200">
            <a href="/" className="text-sm text-stone-500 hover:text-stone-700 flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to map
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">J</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-stone-900">Admin Panel</h1>
              <p className="text-xs text-stone-500">Manage supermarket data</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm text-stone-600 hover:text-stone-900 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View Map
            </a>
            <button
              onClick={handleLogout}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto p-4 py-8">
        {/* Stats */}
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mb-6">
          <h2 className="text-sm font-semibold text-stone-900 mb-4">Current Data</h2>
          
          {isLoading ? (
            <div className="flex items-center gap-2 text-stone-500">
              <div className="w-4 h-4 border-2 border-stone-300 border-t-stone-600 rounded-full spinner" />
              Loading...
            </div>
          ) : supermarkets.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-stone-50 rounded-lg">
                <div className="text-2xl font-bold text-stone-900">{supermarkets.length}</div>
                <div className="text-xs text-stone-500">Supermarkets</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  €{Math.min(...supermarkets.map(s => s.price)).toFixed(2)}
                </div>
                <div className="text-xs text-stone-500">Lowest Price</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  €{Math.max(...supermarkets.map(s => s.price)).toFixed(2)}
                </div>
                <div className="text-xs text-stone-500">Highest Price</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-stone-500">No supermarket data uploaded yet.</p>
          )}
        </div>

        {/* Upload section */}
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
          <h2 className="text-sm font-semibold text-stone-900 mb-4">Upload CSV Data</h2>
          <AdminUpload onSuccess={loadData} />
        </div>

        {/* Data table */}
        {supermarkets.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mt-6">
            <h2 className="text-sm font-semibold text-stone-900 mb-4">
              Current Entries ({supermarkets.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="text-left py-2 px-2 font-medium text-stone-600">Name</th>
                    <th className="text-right py-2 px-2 font-medium text-stone-600">Price</th>
                    <th className="text-right py-2 px-2 font-medium text-stone-600">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {supermarkets.map((sm) => (
                    <tr key={sm.id} className="border-b border-stone-100 last:border-0">
                      <td className="py-2 px-2 text-stone-900">{sm.name}</td>
                      <td className="py-2 px-2 text-right text-stone-700">€{sm.price.toFixed(2)}</td>
                      <td className="py-2 px-2 text-right text-stone-500">{sm.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
