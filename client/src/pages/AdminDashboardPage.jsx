import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Home,
  BedDouble,
  CalendarCheck,
  DollarSign,
  MessageSquare,
  Trash2,
  Eye,
  EyeOff,
  Star,
  ExternalLink,
  Search,
  Download,
  RefreshCw,
  Ban,
  CheckCircle2,
  LogOut,
  Award,
  MapPin,
} from 'lucide-react';
import { adminApi } from '../api/admin.api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { formatCurrency, formatFullDate, FALLBACK_IMAGE, toINR } from '../utils/format';

// Escape CSV values and neutralize spreadsheet formula injection (=, +, -, @)
function safeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const csv = [
    headers.map(safeCsvCell).join(','),
    ...rows.map((r) => r.map(safeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading, openAuthModal, showToast } = useAuth();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & search
  const [roleFilter, setRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [listingFilter, setListingFilter] = useState('all');
  const [listingSearch, setListingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');

  const isAdmin = user?.role === 'admin';

  const loadAll = useCallback(
    async (silent = false) => {
      if (!isAdmin) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const [ovRes, uRes, lRes, bRes, rRes] = await Promise.all([
          adminApi.getOverview(),
          adminApi.getUsers(),
          adminApi.getListings(),
          adminApi.getBookings(),
          adminApi.getReviews(),
        ]);
        setOverview(ovRes.data);
        setUsers(uRes.data.users || []);
        setListings(lRes.data.listings || []);
        setBookings(bRes.data.bookings || []);
        setReviews(rRes.data.reviews || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isAdmin, showToast]
  );

  useEffect(() => {
    if (authLoading) return;
    if (isAdmin) loadAll();
    else setLoading(false);
  }, [authLoading, isAdmin, loadAll]);

  const refreshOverview = async () => {
    try {
      const ov = await adminApi.getOverview();
      setOverview(ov.data);
    } catch {
      // Ignore silent refresh error
    }
  };

  const handleUserUpdate = async (userId, payload, successMsg) => {
    try {
      const { data } = await adminApi.updateUserRole(userId, payload);
      setUsers((prev) =>
        prev.map((u) => (String(u._id) === String(userId) ? { ...u, ...data.user } : u))
      );
      showToast(successMsg);
      refreshOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRevokeSessions = async (userId, name) => {
    if (!window.confirm(`Force sign out "${name}" from all active devices?`)) return;
    try {
      const { data } = await adminApi.revokeUserSessions(userId);
      showToast(data.message || 'Sessions revoked');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Remove user "${name}" and all their listings, bookings, and reviews?`)) return;
    try {
      await adminApi.deleteUser(userId);
      showToast('Account removed');
      loadAll(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleListing = async (listingId, payload) => {
    try {
      const { data } = await adminApi.toggleListing(listingId, payload);
      setListings((prev) =>
        prev.map((l) => (l._id === listingId ? { ...l, ...data.listing } : l))
      );
      showToast('Residence updated');
      refreshOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteListing = async (listingId, title) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await adminApi.deleteListing(listingId);
      setListings((prev) => prev.filter((l) => l._id !== listingId));
      showToast('Residence removed');
      loadAll(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await adminApi.updateBookingStatus(bookingId, status);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? data.booking : b)));
      showToast(`Booking marked ${status}`);
      refreshOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review and recalculate residence rating?')) return;
    try {
      await adminApi.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      showToast('Review removed');
      refreshOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter === 'suspended' && u.isActive !== false) return false;
      if (roleFilter !== 'all' && roleFilter !== 'suspended' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, userSearch]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return listings.filter((l) => {
      if (listingFilter === 'live' && !l.isPublished) return false;
      if (listingFilter === 'hidden' && l.isPublished) return false;
      if (listingFilter === 'featured' && !l.guestFavorite) return false;
      if (!q) return true;
      return (
        (l.title || '').toLowerCase().includes(q) ||
        (l.location?.city || '').toLowerCase().includes(q) ||
        (l.location?.state || '').toLowerCase().includes(q) ||
        (l.host?.name || '').toLowerCase().includes(q) ||
        (l.category || '').toLowerCase().includes(q)
      );
    });
  }, [listings, listingFilter, listingSearch]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        (b.confirmationCode || '').toLowerCase().includes(q) ||
        (b.guest?.name || '').toLowerCase().includes(q) ||
        (b.host?.name || '').toLowerCase().includes(q) ||
        (b.listing?.title || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        (r.comment || '').toLowerCase().includes(q) ||
        (r.author?.name || '').toLowerCase().includes(q) ||
        (r.listing?.title || '').toLowerCase().includes(q)
    );
  }, [reviews, reviewSearch]);

  const exportUsersCsv = () => {
    downloadCsv(
      'primestay-users.csv',
      ['Name', 'Email', 'Role', 'Status', 'Superhost', 'Listings', 'Bookings Made', 'Host Earned (INR)', 'Total Spent (INR)', 'Joined'],
      filteredUsers.map((u) => [
        u.name,
        u.email,
        u.role,
        u.isActive === false ? 'Suspended' : 'Active',
        u.superhost ? 'Yes' : 'No',
        u.listingCount || 0,
        u.bookingsMade || 0,
        toINR(u.hostEarned || 0),
        toINR(u.totalSpent || 0),
        u.joinedYear || '',
      ])
    );
  };

  const exportListingsCsv = () => {
    downloadCsv(
      'primestay-residences.csv',
      ['Title', 'City', 'State', 'Category', 'Type', 'Host', 'Rate/Night (INR)', 'Bedrooms', 'Beds', 'Bathrooms', 'Max Guests', 'Rating', 'Bookings', 'Revenue (INR)', 'Status'],
      filteredListings.map((l) => [
        l.title,
        l.location?.city,
        l.location?.state,
        l.category,
        l.propertyType,
        l.host?.name,
        toINR(l.pricePerNight),
        l.bedrooms,
        l.beds,
        l.bathrooms,
        l.maxGuests,
        l.rating,
        l.bookingCount || 0,
        toINR(l.bookingRevenue || 0),
        l.isPublished ? 'Live' : 'Hidden',
      ])
    );
  };

  const exportBookingsCsv = () => {
    downloadCsv(
      'primestay-bookings.csv',
      ['Code', 'Guest', 'Host', 'Residence', 'Check-In', 'Check-Out', 'Nights', 'Guests', 'Status', 'Total Price (INR)'],
      filteredBookings.map((b) => [
        b.confirmationCode,
        b.guest?.name,
        b.host?.name,
        b.listing?.title,
        b.checkIn,
        b.checkOut,
        b.nights,
        b.totalGuests,
        b.status,
        toINR(b.totalPrice),
      ])
    );
  };

  const stats = overview?.stats;

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {!user && !authLoading ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-lg mx-auto">
            <ShieldCheck className="w-10 h-10 text-[#C86D43] mx-auto mb-3" />
            <h1 className="font-display text-3xl font-semibold text-[#173A32]">Admin Console</h1>
            <p className="text-sm text-[#6B665D] mt-2">
              Sign in with an administrator account to inspect users, hosts, rooms, reservations, and platform moderation.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Sign in
            </button>
          </div>
        ) : !isAdmin && !authLoading ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-lg mx-auto">
            <ShieldCheck className="w-10 h-10 text-[#C86D43] mx-auto mb-3" />
            <h1 className="font-display text-2xl font-semibold text-[#173A32]">
              Administrator access required
            </h1>
            <p className="text-sm text-[#6B665D] mt-2">
              Your current account role is <strong className="uppercase">{user?.role}</strong>. Only administrators can access platform-wide data.
            </p>
            <Link
              to="/"
              className="inline-block mt-5 bg-[#173A32] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Return to Explore
            </Link>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
                  Operations & Oversight
                </span>
                <h1 className="font-display text-4xl font-medium text-[#173A32] mt-1">
                  Admin Console
                </h1>
                <p className="text-sm text-[#6B665D] mt-1">
                  Full platform visibility across users, hosts, rooms, stays, bookings, and review moderation.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => loadAll(true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-[#EFE9DD] border border-[#DFD6C7] text-[#173A32] px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <span className="inline-flex items-center gap-2 bg-[#173A32] text-[#F6F2EA] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-[#E9A584]" /> Admin: {user?.name}
                </span>
              </div>
            </div>

            {/* 6-Card Executive KPI Band */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                <div className="rounded-2xl bg-[#173A32] text-[#F6F2EA] border border-[#173A32] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
                      Gross Revenue
                    </span>
                    <DollarSign className="w-4 h-4 text-[#E9A584]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold">
                    {formatCurrency(stats.totalRevenue)}
                  </p>
                  <p className="text-[11px] text-[#F6F2EA]/75 mt-1">
                    Fees: {formatCurrency(stats.serviceFeeRevenue)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DED2] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                      Users & Hosts
                    </span>
                    <Users className="w-4 h-4 text-[#C86D43]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#173A32]">
                    {stats.totalUsers}
                  </p>
                  <p className="text-[11px] text-[#6B665D] mt-1">
                    {stats.roleCounts.host} hosts · {stats.roleCounts.user} guests · {stats.roleCounts.admin} admin
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DED2] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                      Residences
                    </span>
                    <Home className="w-4 h-4 text-[#C86D43]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#173A32]">
                    {stats.totalListings}
                  </p>
                  <p className="text-[11px] text-[#6B665D] mt-1">
                    {stats.publishedListings} live · {stats.hiddenListings} hidden · {stats.featuredListings} picks
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DED2] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                      Rooms & Beds
                    </span>
                    <BedDouble className="w-4 h-4 text-[#C86D43]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#173A32]">
                    {stats.totalRooms} <span className="text-sm font-sans font-medium text-[#6B665D]">bd</span>
                  </p>
                  <p className="text-[11px] text-[#6B665D] mt-1">
                    {stats.totalBeds} beds · {stats.totalBathrooms} ba · {stats.totalGuestCapacity} guests
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DED2] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                      Bookings
                    </span>
                    <CalendarCheck className="w-4 h-4 text-[#C86D43]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#173A32]">
                    {stats.totalBookings}
                  </p>
                  <p className="text-[11px] text-[#6B665D] mt-1">
                    {stats.confirmedBookings} active · {stats.completedBookings} done · {stats.cancelledBookings} canc.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DED2] p-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                      Reviews & Avg
                    </span>
                    <MessageSquare className="w-4 h-4 text-[#C86D43]" />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#173A32]">
                    {stats.totalReviews}
                  </p>
                  <p className="text-[11px] text-[#6B665D] mt-1">
                    ★ {stats.avgRating} avg · {formatCurrency(stats.avgNightlyRate)}/n avg
                  </p>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="inline-flex flex-wrap items-center bg-[#EFE9DD] border border-[#DFD6C7] rounded-xl p-1 mb-6 gap-1">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'users', label: `Users & Roles (${users.length})` },
                { id: 'listings', label: `Residences (${listings.length})` },
                { id: 'bookings', label: `Bookings (${bookings.length})` },
                { id: 'reviews', label: `Reviews (${reviews.length})` },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                    tab === item.id
                      ? 'bg-[#173A32] text-[#F6F2EA]'
                      : 'text-[#6B665D] hover:text-[#173A32]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="h-64 rounded-[22px] skeleton-shimmer" />
            ) : tab === 'overview' ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Account Breakdown */}
                  <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#E5DED2] p-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-semibold text-[#173A32]">
                        Account breakdown
                      </h2>
                      <span className="text-[11px] font-semibold text-[#6B665D]">
                        {stats?.activeUsers || 0} active · {stats?.suspendedUsers || 0} suspended
                      </span>
                    </div>
                    {[
                      {
                        label: 'Administrators',
                        desc: 'Platform oversight & moderation',
                        count: stats?.roleCounts?.admin || 0,
                        color: 'bg-[#173A32]',
                      },
                      {
                        label: 'Property Hosts',
                        desc: `${stats?.superhosts || 0} superhosts publishing residences`,
                        count: stats?.roleCounts?.host || 0,
                        color: 'bg-[#C86D43]',
                      },
                      {
                        label: 'Travelers (Users)',
                        desc: 'Browse, save & book Indian stays',
                        count: stats?.roleCounts?.user || 0,
                        color: 'bg-[#8F8778]',
                      },
                    ].map((r) => {
                      const pct = stats?.totalUsers
                        ? Math.round((r.count / stats.totalUsers) * 100)
                        : 0;
                      return (
                        <div key={r.label} className="space-y-1.5">
                          <div className="flex justify-between text-sm">
                            <div>
                              <p className="font-semibold text-[#173A32]">{r.label}</p>
                              <p className="text-[11px] text-[#6B665D]">{r.desc}</p>
                            </div>
                            <span className="font-display text-xl font-semibold text-[#173A32]">
                              {r.count}
                            </span>
                          </div>
                          <div className="h-2 bg-[#EFE9DD] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${r.color} rounded-full`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Top States & Inventory Breakdown */}
                  <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#E5DED2] p-6">
                    <h2 className="font-display text-xl font-semibold text-[#173A32] mb-4 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#C86D43]" /> Top states & regions
                    </h2>
                    <div className="space-y-3">
                      {(overview?.stateBreakdown || []).map((st) => {
                        const pct = stats?.totalListings
                          ? Math.round((st.count / stats.totalListings) * 100)
                          : 0;
                        return (
                          <div key={st.name} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-[#173A32]">
                              <span>{st.name}</span>
                              <span className="text-[#6B665D]">{st.count} stays</span>
                            </div>
                            <div className="h-1.5 bg-[#EFE9DD] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#173A32] rounded-full"
                                style={{ width: `${Math.max(pct, 6)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category Distribution */}
                  <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#E5DED2] p-6">
                    <h2 className="font-display text-xl font-semibold text-[#173A32] mb-4">
                      Stays by category
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {(overview?.categoryBreakdown || []).map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            setListingSearch(c.name);
                            setTab('listings');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F6F2EA] hover:bg-[#EFE9DD] border border-[#DFD6C7] text-xs font-semibold text-[#173A32] transition"
                        >
                          <span>{c.name}</span>
                          <span className="bg-[#173A32] text-[#F6F2EA] px-1.5 py-0.5 rounded-md text-[10px] font-bold">
                            {c.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Bookings & Recent Reviews */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-[22px] border border-[#E5DED2] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#EFE9DD] flex items-center justify-between">
                      <h2 className="font-display text-xl font-semibold text-[#173A32]">
                        Latest reservations
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('bookings')}
                        className="text-xs font-bold uppercase tracking-wider text-[#C86D43] hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#EFE9DD]/70 text-[10.5px] uppercase tracking-wider text-[#6B665D]">
                          <tr>
                            <th className="py-3 px-5 font-bold">Guest</th>
                            <th className="py-3 px-5 font-bold">Residence</th>
                            <th className="py-3 px-5 font-bold">Schedule</th>
                            <th className="py-3 px-5 font-bold text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFE9DD]">
                          {(overview?.recentBookings || []).map((b) => (
                            <tr key={b._id} className="hover:bg-[#FCFAF6]">
                              <td className="py-3.5 px-5 font-semibold text-[#173A32]">
                                {b.guest?.name || 'Guest'}
                              </td>
                              <td className="py-3.5 px-5 text-[#4A463F] truncate max-w-[200px]">
                                {b.listing?.title || 'Residence'}
                              </td>
                              <td className="py-3.5 px-5 text-xs text-[#6B665D] whitespace-nowrap">
                                {formatFullDate(b.checkIn)} ({b.nights}n)
                              </td>
                              <td className="py-3.5 px-5 text-right font-display font-semibold text-[#173A32]">
                                {formatCurrency(b.totalPrice)}
                              </td>
                            </tr>
                          ))}
                          {(!overview?.recentBookings || overview.recentBookings.length === 0) && (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-sm text-[#6B665D]">
                                No reservations recorded yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-[22px] border border-[#E5DED2] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#EFE9DD] flex items-center justify-between">
                      <h2 className="font-display text-xl font-semibold text-[#173A32]">
                        Recent reviews
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('reviews')}
                        className="text-xs font-bold uppercase tracking-wider text-[#C86D43] hover:underline"
                      >
                        Moderate
                      </button>
                    </div>
                    <div className="divide-y divide-[#EFE9DD]">
                      {(overview?.recentReviews || []).slice(0, 5).map((r) => (
                        <div key={r._id} className="px-5 py-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#173A32] truncate">
                              {r.author?.name || 'Guest'} ·{' '}
                              <span className="font-normal text-[#6B665D]">
                                {r.listing?.title || 'Stay'}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-0.5 font-bold text-[#C86D43] shrink-0">
                              <Star className="w-3 h-3 fill-[#C86D43]" /> {r.rating}
                            </span>
                          </div>
                          <p className="text-xs text-[#5B564E] mt-1 line-clamp-2">{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : tab === 'users' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {['all', 'admin', 'host', 'user', 'suspended'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRoleFilter(r)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                          roleFilter === r
                            ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                            : 'bg-white border-[#E5DED2] text-[#6B665D] hover:border-[#173A32]'
                        }`}
                      >
                        {r === 'all' ? 'All' : r === 'user' ? 'Guests' : r === 'suspended' ? 'Suspended' : `${r}s`}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#6B665D] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search name or email..."
                        className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DFD6C7] rounded-xl focus:outline-none focus:border-[#173A32] w-52"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={exportUsersCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DFD6C7] hover:border-[#173A32] text-xs font-bold text-[#173A32]"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EFE9DD] border-b border-[#E5DED2] text-[11px] uppercase tracking-wider text-[#6B665D]">
                      <tr>
                        <th className="py-3.5 px-5 font-bold">Member</th>
                        <th className="py-3.5 px-5 font-bold">Role</th>
                        <th className="py-3.5 px-5 font-bold">Status</th>
                        <th className="py-3.5 px-5 font-bold">Listings / Bookings</th>
                        <th className="py-3.5 px-5 font-bold text-right">Volume</th>
                        <th className="py-3.5 px-5 font-bold text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DD]">
                      {filteredUsers.map((u) => {
                        const isSelf = String(u._id) === String(user._id);
                        const isSuspended = u.isActive === false;
                        return (
                          <tr key={u._id} className="hover:bg-[#FCFAF6]">
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-[#173A32]">{u.name}</p>
                                {u.superhost && (
                                  <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FBF1EC] text-[#C86D43] border border-[#C86D43]/30">
                                    <Award className="w-2.5 h-2.5" /> Superhost
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#6B665D]">{u.email}</p>
                              <p className="text-[10.5px] text-[#8F8778]">
                                Joined {u.joinedYear || '—'}
                                {u.lastLoginAt ? ` · Last login ${formatFullDate(u.lastLoginAt)}` : ''}
                              </p>
                            </td>
                            <td className="py-3.5 px-5">
                              <select
                                value={u.role}
                                disabled={isSelf}
                                onChange={(e) =>
                                  handleUserUpdate(u._id, { role: e.target.value }, `Role updated to ${e.target.value}`)
                                }
                                className="text-xs font-bold uppercase bg-[#F6F2EA] border border-[#DFD6C7] rounded-lg px-2.5 py-1.5 text-[#173A32] focus:outline-none focus:border-[#173A32] disabled:opacity-60"
                              >
                                <option value="user">User (Guest)</option>
                                <option value="host">Host</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-5">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                                  isSuspended
                                    ? 'bg-[#FBF1EC] text-[#AE5831] border border-[#C86D43]/40'
                                    : 'bg-[#E9F2EE] text-[#173A32]'
                                }`}
                              >
                                {isSuspended ? 'Suspended' : 'Active'}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-xs text-[#4A463F]">
                              <span className="font-semibold text-[#173A32]">{u.listingCount || 0}</span> stays ·{' '}
                              <span className="font-semibold text-[#173A32]">{u.bookingsMade || 0}</span> trips
                            </td>
                            <td className="py-3.5 px-5 text-right font-semibold text-[#173A32] whitespace-nowrap">
                              {u.hostEarned > 0
                                ? `${formatCurrency(u.hostEarned)} earned`
                                : `${formatCurrency(u.totalSpent)} spent`}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUserUpdate(
                                      u._id,
                                      { superhost: !u.superhost },
                                      u.superhost ? 'Superhost badge removed' : 'Promoted to Superhost'
                                    )
                                  }
                                  title="Toggle Superhost badge"
                                  className={`p-2 rounded-lg border transition ${
                                    u.superhost
                                      ? 'bg-[#C86D43] text-white border-[#C86D43]'
                                      : 'border-[#DFD6C7] text-[#6B665D] hover:border-[#C86D43]'
                                  }`}
                                >
                                  <Award className="w-3.5 h-3.5" />
                                </button>
                                {!isSelf && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUserUpdate(
                                          u._id,
                                          { isActive: isSuspended },
                                          isSuspended ? 'Account reactivated' : 'Account suspended'
                                        )
                                      }
                                      title={isSuspended ? 'Reactivate account' : 'Suspend account'}
                                      className="p-2 rounded-lg border border-[#DFD6C7] text-[#173A32] hover:bg-[#EFE9DD]"
                                    >
                                      {isSuspended ? (
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#173A32]" />
                                      ) : (
                                        <Ban className="w-3.5 h-3.5 text-[#C86D43]" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRevokeSessions(u._id, u.name)}
                                      title="Force sign out all devices"
                                      className="p-2 rounded-lg border border-[#DFD6C7] text-[#173A32] hover:bg-[#EFE9DD]"
                                    >
                                      <LogOut className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteUser(u._id, u.name)}
                                      className="p-2 rounded-lg border border-[#C86D43]/40 text-[#AE5831] hover:bg-[#FBF1EC]"
                                      title="Delete user"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'listings' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'live', label: 'Live' },
                      { id: 'hidden', label: 'Hidden' },
                      { id: 'featured', label: "Editor's Pick" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setListingFilter(f.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                          listingFilter === f.id
                            ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                            : 'bg-white border-[#E5DED2] text-[#6B665D] hover:border-[#173A32]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#6B665D] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={listingSearch}
                        onChange={(e) => setListingSearch(e.target.value)}
                        placeholder="Search stay, city, host..."
                        className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DFD6C7] rounded-xl focus:outline-none focus:border-[#173A32] w-56"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={exportListingsCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DFD6C7] hover:border-[#173A32] text-xs font-bold text-[#173A32]"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EFE9DD] border-b border-[#E5DED2] text-[11px] uppercase tracking-wider text-[#6B665D]">
                      <tr>
                        <th className="py-3.5 px-5 font-bold">Residence</th>
                        <th className="py-3.5 px-5 font-bold">Host</th>
                        <th className="py-3.5 px-5 font-bold">Rooms / Cap.</th>
                        <th className="py-3.5 px-5 font-bold">Rate / Rating</th>
                        <th className="py-3.5 px-5 font-bold">Bookings</th>
                        <th className="py-3.5 px-5 font-bold">Status</th>
                        <th className="py-3.5 px-5 font-bold text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DD]">
                      {filteredListings.map((l) => (
                        <tr key={l._id} className="hover:bg-[#FCFAF6]">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <img
                                src={l.images?.[0] || FALLBACK_IMAGE}
                                alt=""
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-12 h-10 rounded-lg object-cover shrink-0 bg-[#EAE3D5]"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#173A32] truncate max-w-[220px]">
                                  {l.title}
                                </p>
                                <p className="text-xs text-[#6B665D]">
                                  {l.location?.city}, {l.location?.state || l.location?.country} · {l.category}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-medium text-[#1E1D1A]">{l.host?.name || '—'}</p>
                            <p className="text-xs text-[#6B665D]">{l.host?.email}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#4A463F] whitespace-nowrap">
                            {l.bedrooms} bd · {l.beds} beds · {l.bathrooms} ba
                            <p className="text-[#8F8778]">Up to {l.maxGuests} guests</p>
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <p className="font-semibold text-[#173A32]">
                              {formatCurrency(l.pricePerNight)}
                            </p>
                            <p className="text-[11px] text-[#6B665D] inline-flex items-center gap-1">
                              <Star className="w-3 h-3 fill-[#C86D43] text-[#C86D43]" />
                              {l.rating > 0 ? l.rating.toFixed(2) : 'New'} ({l.reviewCount || 0})
                            </p>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#4A463F] whitespace-nowrap">
                            {l.bookingCount || 0} ({formatCurrency(l.bookingRevenue || 0)})
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                                l.isPublished
                                  ? 'bg-[#173A32] text-[#F6F2EA]'
                                  : 'bg-[#D8CFC0] text-[#5B564E]'
                              }`}
                            >
                              {l.isPublished ? 'Live' : 'Hidden'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleListing(l._id, { guestFavorite: !l.guestFavorite })
                                }
                                title="Toggle Editor's Pick"
                                className={`p-2 rounded-lg border transition ${
                                  l.guestFavorite
                                    ? 'bg-[#C86D43] text-white border-[#C86D43]'
                                    : 'border-[#DFD6C7] text-[#6B665D] hover:border-[#C86D43]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleListing(l._id, { isPublished: !l.isPublished })
                                }
                                title={l.isPublished ? 'Hide listing' : 'Publish listing'}
                                className="p-2 rounded-lg border border-[#DFD6C7] text-[#173A32] hover:bg-[#EFE9DD]"
                              >
                                {l.isPublished ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <Link
                                to={`/listings/${l._id}`}
                                className="p-2 rounded-lg border border-[#DFD6C7] text-[#173A32] hover:bg-[#EFE9DD]"
                                title="Open page"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteListing(l._id, l.title)}
                                className="p-2 rounded-lg border border-[#C86D43]/40 text-[#AE5831] hover:bg-[#FBF1EC]"
                                title="Delete listing"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'bookings' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {['all', 'confirmed', 'completed', 'cancelled'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setBookingStatusFilter(s)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                          bookingStatusFilter === s
                            ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                            : 'bg-white border-[#E5DED2] text-[#6B665D] hover:border-[#173A32]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#6B665D] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Search code, guest, stay..."
                        className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DFD6C7] rounded-xl focus:outline-none focus:border-[#173A32] w-56"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={exportBookingsCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DFD6C7] hover:border-[#173A32] text-xs font-bold text-[#173A32]"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EFE9DD] border-b border-[#E5DED2] text-[11px] uppercase tracking-wider text-[#6B665D]">
                      <tr>
                        <th className="py-3.5 px-5 font-bold">Code</th>
                        <th className="py-3.5 px-5 font-bold">Guest & Host</th>
                        <th className="py-3.5 px-5 font-bold">Residence</th>
                        <th className="py-3.5 px-5 font-bold">Dates, Time & Days</th>
                        <th className="py-3.5 px-5 font-bold">Status</th>
                        <th className="py-3.5 px-5 font-bold text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DD]">
                      {filteredBookings.map((b) => (
                        <tr key={b._id} className="hover:bg-[#FCFAF6]">
                          <td className="py-3.5 px-5 font-mono text-xs text-[#6B665D]">
                            {b.confirmationCode}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#173A32]">G: {b.guest?.name || '—'}</p>
                            <p className="text-xs text-[#6B665D]">H: {b.host?.name || '—'}</p>
                          </td>
                          <td className="py-3.5 px-5 font-medium text-[#1E1D1A] max-w-[200px] truncate">
                            {b.listing?.title || 'Residence'}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#4A463F] whitespace-nowrap">
                            <p className="font-semibold text-[#173A32]">
                              {formatFullDate(b.checkIn)} – {formatFullDate(b.checkOut)} ({b.nights} days)
                            </p>
                            <p className="text-[#6B665D]">
                              In: {b.checkInTime || '02:00 PM'} · Out: {b.checkOutTime || '11:00 AM'}
                            </p>
                          </td>
                          <td className="py-3.5 px-5">
                            <select
                              value={b.status}
                              onChange={(e) => handleBookingStatus(b._id, e.target.value)}
                              className="text-xs font-bold uppercase bg-[#F6F2EA] border border-[#DFD6C7] rounded-lg px-2.5 py-1.5 text-[#173A32] focus:outline-none"
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-5 text-right font-display text-lg font-semibold text-[#173A32]">
                            {formatCurrency(b.totalPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Reviews Moderation Tab */
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-[#6B665D]">
                    Showing <strong className="text-[#173A32]">{filteredReviews.length}</strong> guest reviews — deleting a review automatically recalculates the residence rating.
                  </p>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#6B665D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={reviewSearch}
                      onChange={(e) => setReviewSearch(e.target.value)}
                      placeholder="Search review, author, stay..."
                      className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DFD6C7] rounded-xl focus:outline-none focus:border-[#173A32] w-60"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#EFE9DD] border-b border-[#E5DED2] text-[11px] uppercase tracking-wider text-[#6B665D]">
                      <tr>
                        <th className="py-3.5 px-5 font-bold">Author</th>
                        <th className="py-3.5 px-5 font-bold">Residence</th>
                        <th className="py-3.5 px-5 font-bold">Rating</th>
                        <th className="py-3.5 px-5 font-bold">Comment</th>
                        <th className="py-3.5 px-5 font-bold">Date</th>
                        <th className="py-3.5 px-5 font-bold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DD]">
                      {filteredReviews.map((r) => (
                        <tr key={r._id} className="hover:bg-[#FCFAF6]">
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <p className="font-semibold text-[#173A32]">{r.author?.name || 'Deleted'}</p>
                            <p className="text-xs text-[#6B665D]">{r.author?.email}</p>
                          </td>
                          <td className="py-3.5 px-5 max-w-[200px]">
                            {r.listing?._id ? (
                              <Link
                                to={`/listings/${r.listing._id}`}
                                className="font-medium text-[#173A32] hover:text-[#C86D43] truncate block"
                              >
                                {r.listing.title}
                              </Link>
                            ) : (
                              <span className="text-[#6B665D]">Removed</span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 font-bold text-[#C86D43]">
                              <Star className="w-3.5 h-3.5 fill-[#C86D43]" /> {r.rating}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#4A463F] max-w-[360px]">
                            {r.comment}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#6B665D] whitespace-nowrap">
                            {formatFullDate(r.createdAt)}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(r._id)}
                              className="p-2 rounded-lg border border-[#C86D43]/40 text-[#AE5831] hover:bg-[#FBF1EC]"
                              title="Delete review"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
