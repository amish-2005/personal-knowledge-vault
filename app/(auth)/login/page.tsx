'use client'; 

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      redirect: false,
      email: form.email,
      password: form.password,
    });

    if (res?.error) {
      setError('Invalid email or password');
      setLoading(false);
    } else {
      router.push('/dashboard'); 
    }
  };

  return (
    // Dark Background
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-6">
      
      {/* Dark Card with border */}
      <div className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl p-8 border border-neutral-800">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Welcome Back
          </h1>
          <p className="text-neutral-400 mt-2">
            Unlock your vault.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 text-sm text-red-400 bg-red-900/20 border border-red-900 rounded-lg text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg border border-neutral-700 bg-neutral-800 text-white focus:ring-2 focus:ring-white focus:border-transparent outline-none transition-all placeholder-neutral-500"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-lg border border-neutral-700 bg-neutral-800 text-white focus:ring-2 focus:ring-white focus:border-transparent outline-none transition-all placeholder-neutral-500"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white hover:bg-neutral-200 text-black font-bold py-3 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? 'Opening Vault...' : 'Open Vault'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-neutral-500">
          New here?{' '}
          <Link href="/register" className="text-white font-semibold hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}