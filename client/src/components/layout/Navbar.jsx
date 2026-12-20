import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Heart,
  Briefcase,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/format';

export default function Navbar({ onOpenSearch, onClearSearch, compact = false }) {
  const { user, logout, openAuthModal } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const role = user?.role || (user?.isHost ? 'host' : 'user');
  const isHostOrAdmin = role === 'host' || role === 'admin';
  const isAdmin = role === 'admin';

  const navLinks = [
    { label: 'Explore', to: '/' },
    { label: 'Saved', to: '/wishlists' },
    { label: 'My Trips', to: '/trips' },
    ...(isHostOrAdmin || !user ? [{ label: 'Host Studio', to: '/host' }] : []),
    ...(isAdmin ? [{ label: 'Admin', to: '/admin' }] : []),
  ];

  const handleLogoClick = () => {
    if (location.pathname === '/' && onClearSearch) onClearSearch();
  };

  return (
    <header className="sticky top-0 z-[900] bg-[#F6F2EA]/92 backdrop-blur-md border-b border-[#E5DED2]">
      <div className={`mx-auto px-4 sm:px-6 lg:px-10 ${compact ? 'max-w-[1280px]' : 'max-w-[1480px]'}`}>
        <div className="h-[74px] flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link to="/" onClick={handleLogoClick} className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-[11px] bg-[#173A32] text-[#F6F2EA] flex items-center justify-center shadow-sm group-hover:bg-[#C86D43] transition-colors duration-200">
              <Compass className="w-5 h-5 stroke-[1.9]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-[22px] font-semibold italic tracking-tight text-[#173A32]">
                PrimeStay
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#6B665D] hidden sm:block mt-0.5">
                Curated Retreats
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-[#EFE9DD]/75 border border-[#E5DED2] rounded-full p-1">
            {navLinks.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-4 py-1.5 rounded-full text-[13.5px] font-medium transition ${
                    active
                      ? 'bg-[#173A32] text-[#F6F2EA] shadow-sm'
                      : 'text-[#1E1D1A] hover:bg-white/70'
                  }`}
                >
                  {item.label}
                  {item.to === '/wishlists' && user?.wishlist?.length > 0 && (
                    <span
                      className={`ml-1.5 text-[11px] font-bold ${
                        active ? 'text-[#E9A584]' : 'text-[#C86D43]'
                      }`}
                    >
                      {user.wishlist.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (onOpenSearch ? onOpenSearch() : navigate('/'))}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E5DED2] hover:border-[#173A32] text-[13px] font-medium text-[#1E1D1A] transition shadow-xs"
            >
              <Search className="w-3.5 h-3.5 text-[#173A32]" />
              <span>Quick search</span>
            </button>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[#173A32] text-[#F6F2EA] hover:bg-[#0F2822] transition shadow-sm"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-[#F6F2EA]/40"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#C86D43] text-white text-xs font-bold flex items-center justify-center">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="text-[13px] font-semibold hidden sm:inline max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl shadow-[0_14px_38px_rgba(23,58,50,0.16)] border border-[#E5DED2] py-2 z-[950]">
                    <div className="px-4 py-2.5 border-b border-[#E5DED2]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1E1D1A] truncate">{user.name}</p>
                        <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#EFE9DD] text-[#173A32]">
                          {role}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B665D] truncate mt-0.5">{user.email}</p>
                    </div>
                    <Link
                      to="/trips"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1E1D1A] hover:bg-[#F6F2EA]"
                    >
                      <Briefcase className="w-4 h-4 text-[#173A32]" />
                      My Trips
                    </Link>
                    <Link
                      to="/wishlists"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1E1D1A] hover:bg-[#F6F2EA]"
                    >
                      <Heart className="w-4 h-4 text-[#C86D43]" />
                      Saved Stays
                    </Link>
                    <Link
                      to="/host"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1E1D1A] hover:bg-[#F6F2EA]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#173A32]" />
                      Host Studio
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#C86D43] hover:bg-[#FBF1EC]"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin Console
                      </Link>
                    )}
                    <div className="my-1 border-t border-[#E5DED2]" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#AE5831] font-medium hover:bg-[#FBF3EE] text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-3.5 py-2 rounded-full text-[13px] font-semibold text-[#173A32] hover:bg-[#EFE9DD] transition"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] text-[13px] font-semibold transition shadow-sm"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  Join
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl border border-[#E5DED2] bg-white text-[#173A32]"
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-[#E5DED2] flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1E1D1A] hover:bg-[#EFE9DD]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
