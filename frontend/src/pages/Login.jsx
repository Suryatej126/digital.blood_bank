import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Mail, Lock, ShieldAlert } from 'lucide-react';
import { authAPI } from '../services/api';
import { AuthContext } from '../App';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    
    try {
      const res = await authAPI.login(email, password);
      login(
        res.data.access_token,
        res.data.role,
        res.data.email,
        res.data.user_id
      );
      // Redirect based on role
      navigate(`/${res.data.role}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Invalid email or password credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div class="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-gray-100">
        <div class="text-center space-y-3">
          <div class="flex justify-center">
            <div class="h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <Heart class="h-6 w-6 fill-current animate-pulse" />
            </div>
          </div>
          <h2 class="text-3xl font-extrabold font-display text-gray-900">Sign in to Portal</h2>
          <p class="text-sm text-gray-500">
            Or{' '}
            <Link to="/register" class="font-semibold text-red-600 hover:text-red-700 transition">
              register a new account
            </Link>
          </p>
        </div>

        {error && (
          <div class="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
            <ShieldAlert class="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form class="space-y-6" onSubmit={handleSubmit}>
          <div class="space-y-4">
            <div>
              <label htmlFor="email" class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Email address
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail class="h-5 w-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  class="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
                  placeholder="name@bloodbank.org"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Password
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock class="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  class="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            class="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 disabled:opacity-50 transition"
          >
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
        
        <div class="text-center pt-4 border-t border-gray-100">
          <div class="text-xs text-gray-400 mb-2">Demo Accounts Credentials:</div>
          <div class="grid grid-cols-2 gap-2 text-[10px] text-gray-500 text-left bg-gray-50 p-3 rounded-lg border border-gray-100">
            <div><strong>Admin:</strong> admin@bloodbank.org</div>
            <div><strong>Staff:</strong> staff@bloodbank.org</div>
            <div><strong>Hospital:</strong> hospital@citygeneral.org</div>
            <div><strong>Donor:</strong> donor@example.com</div>
            <div class="col-span-2 text-center border-t border-gray-100 pt-1 mt-1"><strong>Password:</strong> password123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
