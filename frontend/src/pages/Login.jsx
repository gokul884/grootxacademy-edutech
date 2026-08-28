import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, BookOpen, GraduationCap, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'admin') navigate('/admin');
      else if (loggedUser.role === 'tutor') navigate('/tutor');
      else navigate('/student');
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setLoading(true);

    try {
      const loggedUser = await login(demoEmail, demoPass);
      if (loggedUser.role === 'admin') navigate('/admin');
      else if (loggedUser.role === 'tutor') navigate('/tutor');
      else navigate('/student');
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-slate-200 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-2xl bg-orange-600 text-white font-heading font-bold text-3xl shadow-lg shadow-orange-600/30 mb-4">
            GROOT X
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Welcome Back</h2>
          <p className="text-sm text-slate-500 mt-1">Sign in to your role-based LMS portal</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@grootx.com"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center mb-3">
            Quick Demo Auto-Login
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('admin@grootx.com', 'admin123')}
              className="p-2.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl text-center text-xs font-bold text-purple-700 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <Shield className="w-4 h-4 text-purple-600" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('tutor1@grootx.com', 'password123')}
              className="p-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-700 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>Tutor</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('student1@grootx.com', 'password123')}
              className="p-2.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl text-center text-xs font-bold text-orange-700 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-orange-600" />
              <span>Student</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}