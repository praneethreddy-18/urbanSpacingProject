import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Sparkles, Globe } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BrandLogo } from '@/components/common/BrandLogo';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, websiteSettings, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@formainteriors.in');
  const [password, setPassword] = useState('forma@demo2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your demo admin email and password.');
      return;
    }
    loginAdmin(email);
    showToast('Welcome back, Rhea', 'Signed into FORMA INTERIORS Admin Demo.');
    navigate('/admin');
  };

  const handleQuickDemoLogin = () => {
    loginAdmin('admin@formainteriors.in');
    showToast('Demo Admin Access Granted', 'Exploring live studio analytics & CRM.');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F5]">
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#1F1D1B] text-[#FAF8F5] flex-col justify-between p-12 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80"
          alt="Luxury interior architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10">
          <BrandLogo name={websiteSettings.companyName} variant="light" />
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A978]/40 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#C9A978]">
            <Sparkles className="w-3.5 h-3.5" />
            Studio Intelligence Suite
          </span>
          <h1 className="font-serif text-4xl font-medium leading-tight">
            Unified Website Analytics, Visitor Journeys & Lead CRM
          </h1>
          <p className="text-sm text-[#D9CEBD] leading-relaxed">
            Monitor real-time visitor sessions, trace every consultation lead back to the pages they explored, and manage portfolio & WhatsApp templates from one console.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#9C8E7D]">
          Prototype Mode · Predefined Demo Account Enabled
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden">
            <BrandLogo name={websiteSettings.companyName} variant="dark" />
          </div>

          <div>
            <h2 className="font-serif text-4xl font-semibold text-[#1F1D1B]">Welcome back</h2>
            <p className="mt-2 text-sm text-[#4A453F]">
              Sign in to access the {websiteSettings.companyName} studio dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D9CEBD] bg-[#F4EFE6] p-4 text-xs text-[#4A453F] space-y-1">
            <div className="font-semibold text-[#1F1D1B]">Demo Credentials (Pre-filled)</div>
            <div>
              Email: <span className="font-mono">admin@formainteriors.in</span>
            </div>
            <div>
              Password: <span className="font-mono">forma@demo2026</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9C8E7D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#D9CEBD] bg-white pl-10 pr-4 py-3 text-sm focus:border-[#9A7B4F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9C8E7D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#D9CEBD] bg-white pl-10 pr-4 py-3 text-sm focus:border-[#9A7B4F] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#4A453F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#D9CEBD] text-[#9A7B4F] focus:ring-[#9A7B4F]"
                />
                Remember me
              </label>
              <span className="text-[#9C8E7D]">Mock Auth Session</span>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1D1B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#9A7B4F] transition"
            >
              Login to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#9A7B4F] bg-[#F4EFE6] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#9A7B4F] hover:bg-[#9A7B4F] hover:text-white transition"
            >
              One-Click Demo Account Access
            </button>
          </form>

          <div className="text-center pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A453F] hover:text-[#1F1D1B]"
            >
              <Globe className="w-3.5 h-3.5 text-[#9A7B4F]" />
              Return to Public Customer Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
