import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, XCircle, Briefcase, ChevronDown, Receipt } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { formatCurrency, formatFullDate, FALLBACK_IMAGE } from '../utils/format';

export default function TripsPage() {
  const { user, loading: authLoading, openAuthModal, showToast } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/bookings/mine')
      .then(({ data }) => setBookings(data.bookings || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      showToast('Reservation cancelled', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
          Itinerary
        </span>
        <h1 className="font-display text-4xl font-medium text-[#173A32] mt-1 mb-2">My Trips</h1>
        <p className="text-sm text-[#6B665D] mb-8">
          Upcoming stays, arrival times, day-wise receipts, and confirmation codes.
        </p>

        {!user && !authLoading ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-lg">
            <Briefcase className="w-9 h-9 text-[#C86D43] mx-auto mb-3" />
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">
              Sign in to view your trips
            </h2>
            <p className="text-sm text-[#6B665D] mt-2">
              Access confirmation codes, arrival schedules, and day-wise payment breakdowns.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm transition"
            >
              Sign in
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-44 rounded-[22px] skeleton-shimmer" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">No trips booked yet</h2>
            <p className="text-sm text-[#6B665D] mt-2">
              Explore our curated collection to plan your next getaway.
            </p>
            <Link
              to="/"
              className="inline-block mt-6 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-3 rounded-xl text-sm"
            >
              Explore residences
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const listing = booking.listing;
              const isCancelled = booking.status === 'cancelled';
              const isExpanded = expandedId === booking._id;
              return (
                <div
                  key={booking._id}
                  className={`flex flex-col md:flex-row rounded-[22px] border overflow-hidden transition ${
                    isCancelled
                      ? 'border-[#E5DED2] opacity-75 bg-[#EFE9DD]'
                      : 'border-[#E5DED2] bg-white shadow-xs hover:shadow-md'
                  }`}
                >
                  <Link
                    to={listing ? `/listings/${listing._id}` : '#'}
                    className="md:w-72 h-52 md:h-auto shrink-0 bg-[#EAE3D5] overflow-hidden"
                  >
                    <img
                      src={listing?.images?.[0] || FALLBACK_IMAGE}
                      alt={listing?.title || 'Stay'}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-md ${
                            isCancelled
                              ? 'bg-[#D8CFC0] text-[#5B564E]'
                              : 'bg-[#173A32] text-[#F6F2EA]'
                          }`}
                        >
                          {booking.status}
                        </span>
                        <span className="text-xs font-mono text-[#6B665D]">
                          {booking.confirmationCode}
                        </span>
                      </div>

                      <Link
                        to={listing ? `/listings/${listing._id}` : '#'}
                        className="font-display text-2xl font-medium text-[#173A32] hover:text-[#C86D43] transition"
                      >
                        {listing?.title || 'Property'}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#5B564E] mt-3">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#C86D43]" />
                          {listing?.location?.city}, {listing?.location?.country}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#C86D43]" />
                          {formatFullDate(booking.checkIn)} – {formatFullDate(booking.checkOut)} ({booking.nights} day{booking.nights > 1 ? 's' : ''})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#C86D43]" />
                          In {booking.checkInTime || '02:00 PM'} · Out {booking.checkOutTime || '11:00 AM'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#C86D43]" />
                          {booking.totalGuests} guest{booking.totalGuests > 1 ? 's' : ''}
                        </span>
                      </div>

                      {booking.specialRequest && (
                        <p className="mt-3 text-xs text-[#5B564E] bg-[#F6F2EA] border border-[#E5DED2] rounded-xl px-3.5 py-2">
                          Note: “{booking.specialRequest}”
                        </p>
                      )}

                      {/* Expandable Day-wise Breakdown */}
                      {booking.dailyBreakdown?.length > 0 && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : booking._id)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173A32] hover:text-[#C86D43]"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>{isExpanded ? 'Hide' : 'View'} day-wise receipt</span>
                            <ChevronDown className={`w-3.5 h-3.5 transition ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>

                          {isExpanded && (
                            <div className="mt-2 bg-[#F6F2EA] border border-[#E5DED2] rounded-xl p-3.5 space-y-1.5 text-xs max-w-md">
                              {booking.dailyBreakdown.map((d) => (
                                <div key={d.date} className="flex justify-between gap-3">
                                  <span className="text-[#5B564E]">
                                    <strong className="text-[#173A32]">Day {d.dayNumber}</strong> · {d.label}
                                    {d.dayType === 'weekend' ? ' (Weekend)' : ''}
                                  </span>
                                  <span className="font-semibold text-[#173A32]">
                                    {formatCurrency(d.rate)}
                                  </span>
                                </div>
                              ))}
                              <div className="pt-2 mt-2 border-t border-[#DFD6C7] flex justify-between text-[#5B564E]">
                                <span>Cleaning & Service</span>
                                <span>{formatCurrency(booking.cleaningFee + booking.serviceFee)}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFE9DD]">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665D] block">
                          Total stay ({booking.nights} day{booking.nights > 1 ? 's' : ''})
                        </span>
                        <span className="font-display text-2xl font-semibold text-[#173A32]">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {listing && (
                          <Link
                            to={`/listings/${listing._id}`}
                            className="px-4 py-2 rounded-xl border border-[#D8CFC0] hover:border-[#173A32] text-xs font-bold uppercase tracking-wider text-[#173A32] transition"
                          >
                            View stay
                          </Link>
                        )}
                        {!isCancelled && (
                          <button
                            type="button"
                            onClick={() => handleCancel(booking._id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#C86D43]/40 text-[#AE5831] hover:bg-[#FBF1EC] text-xs font-bold uppercase tracking-wider transition"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
