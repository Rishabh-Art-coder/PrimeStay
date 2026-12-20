import { Link } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, openAuthModal } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
        <Navbar compact />
        <div className="flex-1 flex items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-[#173A32] border-t-transparent animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
        <Navbar compact />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-md w-full shadow-xs">
            <Lock className="w-9 h-9 text-[#C86D43] mx-auto mb-3" />
            <h1 className="font-display text-2xl font-semibold text-[#173A32]">
              Sign in required
            </h1>
            <p className="text-sm text-[#6B665D] mt-2">
              Please sign in to access this page securely.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm transition"
            >
              Sign in
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const effectiveRole = user.role || (user.isHost ? 'host' : 'user');
  if (allowedRoles.length > 0 && !allowedRoles.includes(effectiveRole)) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
        <Navbar compact />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-md w-full shadow-xs">
            <ShieldAlert className="w-9 h-9 text-[#9B4520] mx-auto mb-3" />
            <h1 className="font-display text-2xl font-semibold text-[#173A32]">
              Access restricted
            </h1>
            <p className="text-sm text-[#6B665D] mt-2">
              Your account does not have permission to view this area.
            </p>
            <Link
              to="/"
              className="inline-block mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm transition"
            >
              Return home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return children;
}
