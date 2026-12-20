import { useState } from 'react';
import { X, Compass, Home, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, authModalMode, setAuthModalMode, closeAuthModal, login, register } =
    useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountRole, setAccountRole] = useState('user'); // 'user' | 'host'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const isLogin = authModalMode === 'login';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register({ name, email, password, role: accountRole });
      }
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function quickSignIn(targetEmail) {
    if (!import.meta.env.DEV) return;
    setError('');
    setSubmitting(true);
    try {
      await login(targetEmail, import.meta.env.VITE_DEV_DEMO_PASSWORD || 'PrimeStay@2026');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1100] bg-[#0F2822]/60 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={closeAuthModal}
    >
      <div
        className="bg-[#FCFAF6] w-full max-w-[470px] rounded-[24px] shadow-2xl overflow-hidden border border-[#E5DED2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#173A32] text-[#F6F2EA] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[#E9A584]" />
            <span className="font-display italic text-xl font-semibold">PrimeStay</span>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-full hover:bg-white/15 transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">
              {isLogin ? 'Welcome back.' : 'Join PrimeStay.'}
            </h2>
            <p className="text-sm text-[#6B665D] mt-1">
              {isLogin
                ? 'Sign in to access your trips, saved stays, Host Studio, or Admin console.'
                : 'Choose whether you are joining as a traveler or a property host.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-[#FBF1EC] border border-[#C86D43]/40 text-[#9B4520] text-sm px-4 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <>
                <div className="grid grid-cols-2 gap-2.5 mb-1">
                  <button
                    type="button"
                    onClick={() => setAccountRole('user')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      accountRole === 'user'
                        ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                        : 'bg-white text-[#1E1D1A] border-[#D8CFC0] hover:border-[#173A32]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> Traveler
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountRole('host')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      accountRole === 'host'
                        ? 'bg-[#C86D43] text-white border-[#C86D43]'
                        : 'bg-white text-[#1E1D1A] border-[#D8CFC0] hover:border-[#C86D43]'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" /> Property Host
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B665D] mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl bg-white border border-[#D8CFC0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#173A32]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B665D] mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-white border border-[#D8CFC0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#173A32]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B665D] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={isLogin ? 1 : 8}
                maxLength={128}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? 'Enter password' : 'Min 8 chars, upper, lower, number & symbol'}
                className="w-full rounded-xl bg-white border border-[#D8CFC0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#173A32]"
              />
              {!isLogin && (
                <p className="text-[11px] text-[#6B665D] mt-1">
                  Must include uppercase, lowercase, a number, and a special character.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold py-3 rounded-xl text-sm tracking-wide transition disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {/* Quick Role Switch Access (Development Only) */}
          {import.meta.env.DEV && (
            <div className="mt-5 pt-5 border-t border-[#E5DED2]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-2.5">
                Quick sign-in by role (Dev only)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => quickSignIn('admin@primestay.com')}
                  className="flex flex-col items-start p-2.5 rounded-xl bg-white border border-[#E5DED2] hover:border-[#173A32] transition text-left"
                >
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#173A32]">
                    <Shield className="w-3 h-3 text-[#C86D43]" /> Admin
                  </span>
                  <span className="text-[10px] text-[#6B665D] truncate w-full mt-0.5">
                    Full control
                  </span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => quickSignIn('elena@primestay.com')}
                  className="flex flex-col items-start p-2.5 rounded-xl bg-white border border-[#E5DED2] hover:border-[#C86D43] transition text-left"
                >
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#C86D43]">
                    <Home className="w-3 h-3" /> Host
                  </span>
                  <span className="text-[10px] text-[#6B665D] truncate w-full mt-0.5">
                    Manage homes
                  </span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => quickSignIn('guest@primestay.com')}
                  className="flex flex-col items-start p-2.5 rounded-xl bg-white border border-[#E5DED2] hover:border-[#173A32] transition text-left"
                >
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#173A32]">
                    <User className="w-3 h-3" /> Guest
                  </span>
                  <span className="text-[10px] text-[#6B665D] truncate w-full mt-0.5">
                    Book stays
                  </span>
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm text-[#6B665D] mt-5">
            {isLogin ? 'New to PrimeStay? ' : 'Already a member? '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setAuthModalMode(isLogin ? 'signup' : 'login');
              }}
              className="font-semibold text-[#173A32] underline hover:text-[#C86D43]"
            >
              {isLogin ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
