
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';

export default function PartnerLoginPage() {
  const { loginCustomer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await loginCustomer(form.email, form.password);
      await apiClient.get('/owner/profile');
      navigate('/partner/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.status === 404
          ? 'Owner profile not found. Please complete owner registration first.'
          : err.response?.data?.message || 'Login failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
        <div className="w-14 h-14 rounded-2xl bg-[#0B1F3A] text-amber-400 flex items-center justify-center mb-6">
          <Building2 size={28} />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
          Tourflo Partner
        </p>
        <h1 className="text-3xl font-extrabold text-[#0B1F3A] mt-2">
          Welcome back
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Login to manage your vehicles and documents.
        </p>

        {error && (
          <div className="mt-5 p-3 rounded-xl bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Email Address
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Mail size={17} className="text-slate-400" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full p-3 outline-none text-sm"
                placeholder="owner@example.com"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Password
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Lock size={17} className="text-slate-400" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full p-3 outline-none text-sm"
                placeholder="Enter password"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-[#0B1F3A] text-white rounded-xl py-3.5 font-bold hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : 'Login to Partner Portal'}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Want to become a partner?{' '}
          <Link to="/register" className="text-amber-700 font-bold">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
