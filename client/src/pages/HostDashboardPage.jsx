import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Home, CalendarCheck, DollarSign, Star, Pencil, Trash2, ExternalLink } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { formatCurrency, formatFullDate, FALLBACK_IMAGE } from '../utils/format';

export default function HostDashboardPage() {
  const { user, loading: authLoading, openAuthModal, showToast } = useAuth();
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('listings');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([api.get('/listings/host/mine'), api.get('/bookings/host')])
      .then(([lRes, bRes]) => {
        setListings(lRes.data.listings || []);
        setBookings(bRes.data.bookings || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  const handleDelete = async (listingId, title) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await api.delete(`/listings/${listingId}`);
      setListings((prev) => prev.filter((l) => l._id !== listingId));
      setBookings((prev) => prev.filter((b) => b.listing?._id !== listingId));
      showToast('Residence deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const activeBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.subtotal + b.cleaningFee), 0);
  const avgRating = listings.length
    ? listings.reduce((sum, l) => sum + (l.rating || 0), 0) /
      Math.max(1, listings.filter((l) => l.rating > 0).length)
    : 0;

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!user && !authLoading ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-lg mx-auto">
            <Home className="w-9 h-9 text-[#C86D43] mx-auto mb-3" />
            <h1 className="font-display text-3xl font-semibold text-[#173A32]">Host Studio</h1>
            <p className="text-sm text-[#6B665D] mt-2">
              Sign in with a Host account to manage your published residences and guest reservations.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Sign in to Host Studio
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
                  Host Studio
                </span>
                <h1 className="font-display text-4xl font-medium text-[#173A32] mt-1">
                  Good to see you, {user?.name?.split(' ')[0]}
                </h1>
                <p className="text-sm text-[#6B665D] mt-1">
                  Oversee your published homes, earnings, and guest stays.
                </p>
              </div>
              <Link
                to="/host/new"
                className="inline-flex items-center justify-center gap-2 bg-[#C86D43] hover:bg-[#AE5831] text-white font-semibold px-5 py-3 rounded-xl text-sm shadow-sm transition shrink-0"
              >
                <Plus className="w-4 h-4" /> Publish residence
              </Link>
            </div>

            {/* KPI Band */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Published homes', value: listings.length, icon: Home, dark: true },
                { label: 'Active bookings', value: activeBookings.length, icon: CalendarCheck },
                { label: 'Projected earnings', value: formatCurrency(totalRevenue), icon: DollarSign },
                { label: 'Average rating', value: avgRating > 0 ? avgRating.toFixed(2) : '—', icon: Star },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border p-5 ${
                      stat.dark
                        ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                        : 'bg-white text-[#173A32] border-[#E5DED2]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                          stat.dark ? 'text-[#E9A584]' : 'text-[#6B665D]'
                        }`}
                      >
                        {stat.label}
                      </span>
                      <Icon className={`w-4 h-4 ${stat.dark ? 'text-[#E9A584]' : 'text-[#C86D43]'}`} />
                    </div>
                    <p className="font-display text-3xl font-semibold">{stat.value}</p>
                  </div>
                );
              })}
            </div>

            {/* Switch Tabs */}
            <div className="inline-flex items-center bg-[#EFE9DD] border border-[#DFD6C7] rounded-xl p-1 mb-6">
              <button
                type="button"
                onClick={() => setTab('listings')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                  tab === 'listings'
                    ? 'bg-[#173A32] text-[#F6F2EA]'
                    : 'text-[#6B665D] hover:text-[#173A32]'
                }`}
              >
                Residences ({listings.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('bookings')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                  tab === 'bookings'
                    ? 'bg-[#173A32] text-[#F6F2EA]'
                    : 'text-[#6B665D] hover:text-[#173A32]'
                }`}
              >
                Reservations ({bookings.length})
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
                ))}
              </div>
            ) : tab === 'listings' ? (
              listings.length === 0 ? (
                <div className="bg-white border border-[#E5DED2] rounded-[24px] p-12 text-center">
                  <h3 className="font-display text-2xl font-semibold text-[#173A32]">No residences yet</h3>
                  <p className="text-sm text-[#6B665D] mt-1">
                    Publish your first property to start welcoming travelers.
                  </p>
                  <Link
                    to="/host/new"
                    className="inline-flex items-center gap-2 mt-5 bg-[#173A32] text-[#F6F2EA] font-semibold px-5 py-2.5 rounded-xl text-sm"
                  >
                    <Plus className="w-4 h-4" /> Create first residence
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {listings.map((item) => (
                    <div
                      key={item._id}
                      className="bg-white rounded-[22px] border border-[#E5DED2] overflow-hidden flex flex-col hover:shadow-md transition"
                    >
                      <div className="relative h-48 bg-[#EAE3D5]">
                        <img
                          src={item.images?.[0] || FALLBACK_IMAGE}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 bg-[#173A32]/90 text-[#F6F2EA] text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-md">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-lg font-semibold text-[#173A32] line-clamp-1">
                              {item.title}
                            </h3>
                            <span className="text-xs font-bold inline-flex items-center gap-0.5 shrink-0 text-[#173A32]">
                              <Star className="w-3 h-3 fill-[#C86D43] text-[#C86D43]" />
                              {item.rating > 0 ? item.rating.toFixed(1) : 'New'}
                            </span>
                          </div>
                          <p className="text-xs text-[#6B665D] mt-0.5">
                            {item.location?.city}, {item.location?.country}
                          </p>
                          <p className="font-display text-xl font-semibold text-[#173A32] mt-2">
                            {formatCurrency(item.pricePerNight)}{' '}
                            <span className="font-sans text-xs font-normal text-[#6B665D]">/ night</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-[#EFE9DD]">
                          <Link
                            to={`/listings/${item._id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl border border-[#DFD6C7] hover:border-[#173A32] text-[#173A32]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View
                          </Link>
                          <Link
                            to={`/host/edit/${item._id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl border border-[#DFD6C7] hover:border-[#173A32] text-[#173A32]"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item._id, item.title)}
                            className="px-3 py-2 rounded-xl border border-[#C86D43]/40 text-[#AE5831] hover:bg-[#FBF1EC]"
                            aria-label="Delete listing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : bookings.length === 0 ? (
              <div className="bg-white border border-[#E5DED2] rounded-[24px] p-12 text-center">
                <h3 className="font-display text-2xl font-semibold text-[#173A32]">No reservations yet</h3>
                <p className="text-sm text-[#6B665D] mt-1">
                  Upcoming guest bookings for your homes will appear here.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#EFE9DD] border-b border-[#E5DED2] text-[11px] uppercase tracking-wider text-[#6B665D]">
                    <tr>
                      <th className="py-3.5 px-5 font-bold">Guest</th>
                      <th className="py-3.5 px-5 font-bold">Residence</th>
                      <th className="py-3.5 px-5 font-bold">Dates</th>
                      <th className="py-3.5 px-5 font-bold">Status</th>
                      <th className="py-3.5 px-5 font-bold text-right">Payout</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DD]">
                    {bookings.map((b) => (
                      <tr key={b._id} className="hover:bg-[#FCFAF6]">
                        <td className="py-4 px-5">
                          <p className="font-semibold text-[#173A32]">{b.guest?.name || 'Guest'}</p>
                          <p className="text-xs text-[#6B665D]">{b.guest?.email}</p>
                        </td>
                        <td className="py-4 px-5 font-medium text-[#1E1D1A]">
                          {b.listing?.title || 'Residence'}
                        </td>
                        <td className="py-4 px-5 text-[#5B564E] whitespace-nowrap">
                          <p>{formatFullDate(b.checkIn)} – {formatFullDate(b.checkOut)} ({b.nights}d)</p>
                          <p className="text-[11px] text-[#6B665D]">
                            In {b.checkInTime || '02:00 PM'} · Out {b.checkOutTime || '11:00 AM'}
                          </p>
                        </td>
                        <td className="py-4 px-5">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                              b.status === 'confirmed'
                                ? 'bg-[#173A32] text-[#F6F2EA]'
                                : 'bg-[#D8CFC0] text-[#5B564E]'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right font-display text-lg font-semibold text-[#173A32]">
                          {formatCurrency(b.subtotal + b.cleaningFee)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
