import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Minus,
  Plus,
  ChevronDown,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck,
  Receipt,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, todayISO, addDaysISO, formatFullDate } from '../../utils/format';
import { CHECK_IN_TIMES, CHECK_OUT_TIMES, buildDailyBreakdown } from '../../utils/pricing';

export default function BookingWidget({ listing, bookedDates = [], onBooked }) {
  const { user, openAuthModal, showToast } = useAuth();
  const [checkIn, setCheckIn] = useState(addDaysISO(null, 5));
  const [checkOut, setCheckOut] = useState(addDaysISO(null, 8));
  const [checkInTime, setCheckInTime] = useState('02:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('11:00 AM');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [specialRequest, setSpecialRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const { days: dailyBreakdown, nights, subtotal } = useMemo(
    () => buildDailyBreakdown(checkIn, checkOut, listing.pricePerNight),
    [checkIn, checkOut, listing.pricePerNight]
  );

  const totalGuests = adults + children;

  const setStayDays = (numDays) => {
    const clamped = Math.min(30, Math.max(1, Number(numDays) || 1));
    const base = checkIn || addDaysISO(null, 1);
    if (!checkIn) setCheckIn(base);
    setCheckOut(addDaysISO(base, clamped));
  };

  const hasOverlap = useMemo(() => {
    if (!checkIn || !checkOut || nights <= 0) return false;
    const s = new Date(checkIn);
    const e = new Date(checkOut);
    return bookedDates.some((r) => {
      const bs = new Date(r.checkIn);
      const be = new Date(r.checkOut);
      return bs < e && be > s;
    });
  }, [checkIn, checkOut, nights, bookedDates]);

  const cleaningFee = listing.cleaningFee || 0;
  const serviceFee = Math.round(subtotal * (listing.serviceFeeRate || 0.14));
  const totalPrice = subtotal + cleaningFee + serviceFee;

  async function handleReserve(e) {
    e.preventDefault();
    setError('');
    if (!user) {
      openAuthModal('login');
      showToast('Please sign in to confirm your stay.', 'info');
      return;
    }
    if (nights <= 0) {
      setError('Please select valid check-in date and duration.');
      return;
    }
    if (nights > 60) {
      setError('Bookings cannot exceed 60 nights.');
      return;
    }
    if (hasOverlap) {
      setError('Selected dates overlap an existing booking. Please pick new dates.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        listingId: listing._id,
        checkIn,
        checkOut,
        days: nights,
        checkInTime,
        checkOutTime,
        guests: { adults, children, infants },
        specialRequest,
      });
      setConfirmedBooking(data.booking);
      showToast('Reservation confirmed!');
      if (onBooked) onBooked(data.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedBooking) {
    return (
      <div className="bg-[#173A32] text-[#F6F2EA] rounded-[24px] p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#C86D43] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold">Stay confirmed</h3>
            <p className="text-xs text-[#F6F2EA]/70 font-mono">{confirmedBooking.confirmationCode}</p>
          </div>
        </div>
        <div className="bg-white/10 rounded-2xl p-4 text-xs space-y-2 border border-white/10">
          <div className="flex justify-between gap-2">
            <span className="text-[#F6F2EA]/70">Check-in</span>
            <span className="font-semibold text-right">
              {formatFullDate(confirmedBooking.checkIn)} · {confirmedBooking.checkInTime}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#F6F2EA]/70">Checkout</span>
            <span className="font-semibold text-right">
              {formatFullDate(confirmedBooking.checkOut)} · {confirmedBooking.checkOutTime}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#F6F2EA]/70">Duration</span>
            <span className="font-semibold">{confirmedBooking.nights} day{confirmedBooking.nights > 1 ? 's' : ''}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#F6F2EA]/70">Travelers</span>
            <span className="font-semibold">{confirmedBooking.totalGuests}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-white/15">
            <span className="font-semibold text-sm">Total</span>
            <span className="font-display text-lg font-bold text-[#E9A584]">
              {formatCurrency(confirmedBooking.totalPrice)}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            to="/trips"
            className="w-full text-center bg-[#C86D43] hover:bg-[#AE5831] text-white font-semibold py-3 rounded-xl text-sm transition"
          >
            View in My Trips
          </Link>
          <button
            type="button"
            onClick={() => setConfirmedBooking(null)}
            className="w-full text-center text-xs font-medium text-[#F6F2EA]/75 hover:text-white py-1.5"
          >
            Book different dates
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#173A32] text-[#F6F2EA] rounded-[24px] shadow-[0_20px_50px_rgba(23,58,50,0.22)] p-6">
      <div className="flex items-end justify-between pb-5 border-b border-white/15">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E9A584] block mb-1">
            Concierge rate
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-[30px] font-semibold leading-none">
              {formatCurrency(listing.pricePerNight)}
            </span>
            <span className="text-xs text-[#F6F2EA]/70">/ day</span>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1.5 rounded-lg text-xs font-semibold">
          <Star className="w-3.5 h-3.5 fill-[#E9A584] text-[#E9A584]" />
          <span>{listing.rating > 0 ? listing.rating.toFixed(2) : 'New'}</span>
        </div>
      </div>

      <form onSubmit={handleReserve} className="space-y-3.5 mt-5">
        {/* Dates */}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="bg-white/10 border border-white/15 rounded-xl p-3 block cursor-pointer focus-within:border-[#E9A584]">
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
              Check-in date
            </span>
            <input
              type="date"
              min={todayISO()}
              value={checkIn}
              onChange={(e) => {
                const val = e.target.value;
                setCheckIn(val);
                if (checkOut && val >= checkOut) setCheckOut(addDaysISO(val, Math.max(1, nights || 2)));
              }}
              className="w-full text-xs font-medium text-[#F6F2EA] mt-1 focus:outline-none bg-transparent [color-scheme:dark]"
            />
          </label>
          <label className="bg-white/10 border border-white/15 rounded-xl p-3 block cursor-pointer focus-within:border-[#E9A584]">
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
              Checkout date
            </span>
            <input
              type="date"
              min={checkIn ? addDaysISO(checkIn, 1) : addDaysISO(null, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full text-xs font-medium text-[#F6F2EA] mt-1 focus:outline-none bg-transparent [color-scheme:dark]"
            />
          </label>
        </div>

        {/* Time Selection */}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="bg-white/10 border border-white/15 rounded-xl p-3 block cursor-pointer focus-within:border-[#E9A584]">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
              <Clock className="w-3 h-3" /> Check-in time
            </span>
            <select
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
              className="w-full text-xs font-medium text-[#F6F2EA] mt-1 focus:outline-none bg-transparent [color-scheme:dark]"
            >
              {CHECK_IN_TIMES.map((t) => (
                <option key={t} value={t} className="text-[#1E1D1A] bg-white">
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="bg-white/10 border border-white/15 rounded-xl p-3 block cursor-pointer focus-within:border-[#E9A584]">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
              <Clock className="w-3 h-3" /> Checkout time
            </span>
            <select
              value={checkOutTime}
              onChange={(e) => setCheckOutTime(e.target.value)}
              className="w-full text-xs font-medium text-[#F6F2EA] mt-1 focus:outline-none bg-transparent [color-scheme:dark]"
            >
              {CHECK_OUT_TIMES.map((t) => (
                <option key={t} value={t} className="text-[#1E1D1A] bg-white">
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Duration / Days Stepper */}
        <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
              Stay duration (days)
            </span>
            <span className="text-xs font-semibold text-[#F6F2EA]">
              {nights || 1} {nights === 1 ? 'day' : 'days'} selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={nights <= 1}
              onClick={() => setStayDays(nights - 1)}
              className="w-7 h-7 rounded-lg border border-white/30 flex items-center justify-center disabled:opacity-30 hover:bg-white/10"
              aria-label="Decrease days"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={1}
              max={30}
              value={nights || 1}
              onChange={(e) => setStayDays(e.target.value)}
              className="w-10 text-center text-xs font-bold bg-white/10 border border-white/20 rounded-lg py-1 focus:outline-none focus:border-[#E9A584]"
            />
            <button
              type="button"
              disabled={nights >= 30}
              onClick={() => setStayDays(nights + 1)}
              className="w-7 h-7 rounded-lg border border-white/30 flex items-center justify-center disabled:opacity-30 hover:bg-white/10"
              aria-label="Increase days"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Travelers selector */}
        <div className="bg-white/10 border border-white/15 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuestsOpen((v) => !v)}
            className="w-full p-3 flex items-center justify-between text-left"
          >
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#E9A584]">
                Travelers
              </span>
              <span className="text-sm font-medium">
                {totalGuests} guest{totalGuests > 1 ? 's' : ''}
                {infants > 0 ? `, ${infants} infant${infants > 1 ? 's' : ''}` : ''}
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 transition ${guestsOpen ? 'rotate-180' : ''}`} />
          </button>

          {guestsOpen && (
            <div className="border-t border-white/15 p-3.5 space-y-3 bg-black/15">
              {[
                { label: 'Adults', sub: '13+', val: adults, set: setAdults, min: 1, canInc: totalGuests < listing.maxGuests },
                { label: 'Children', sub: '2–12', val: children, set: setChildren, min: 0, canInc: totalGuests < listing.maxGuests },
                { label: 'Infants', sub: 'Under 2', val: infants, set: setInfants, min: 0, canInc: infants < 4 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold">{row.label}</p>
                    <p className="text-[11px] text-[#F6F2EA]/60">{row.sub}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={row.val <= row.min}
                      onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                      className="w-7 h-7 rounded-lg border border-white/30 flex items-center justify-center disabled:opacity-30"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-4 text-center text-xs font-bold">{row.val}</span>
                    <button
                      type="button"
                      disabled={!row.canInc}
                      onClick={() => row.set((v) => v + 1)}
                      className="w-7 h-7 rounded-lg border border-white/30 flex items-center justify-center disabled:opacity-30"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <textarea
          rows={2}
          value={specialRequest}
          onChange={(e) => setSpecialRequest(e.target.value)}
          placeholder="Arrival note or special request for your host..."
          className="w-full text-xs bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-[#F6F2EA] placeholder:text-[#F6F2EA]/45 focus:outline-none focus:border-[#E9A584] resize-none"
        />

        {hasOverlap && (
          <div className="flex items-start gap-2 rounded-xl bg-[#C86D43]/25 border border-[#E9A584]/40 px-3 py-2 text-xs text-[#FDE6D8]">
            <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
            <span>These dates overlap an existing booking.</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-[#C86D43]/30 border border-[#E9A584]/50 text-white text-xs px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || nights <= 0 || hasOverlap}
          className="w-full bg-[#C86D43] hover:bg-[#AE5831] text-white font-bold py-3.5 rounded-xl text-sm tracking-wide shadow-md transition disabled:opacity-50"
        >
          {submitting ? 'Reserving...' : `Confirm ${nights}-day stay`}
        </button>
      </form>

      {/* Day-wise Payment Calculation Breakdown */}
      {nights > 0 && (
        <div className="mt-5 pt-4 border-t border-white/15 space-y-2.5 text-xs">
          <button
            type="button"
            onClick={() => setShowBreakdown((v) => !v)}
            className="w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-[#E9A584] hover:text-white transition"
          >
            <span className="inline-flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5" />
              Day-wise payment ({nights} {nights === 1 ? 'day' : 'days'})
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition ${showBreakdown ? 'rotate-180' : ''}`} />
          </button>

          {showBreakdown && (
            <div className="bg-black/15 border border-white/10 rounded-xl p-3 max-h-44 overflow-y-auto space-y-1.5">
              {dailyBreakdown.map((d) => (
                <div key={d.date} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[#E9A584] font-semibold shrink-0">Day {d.dayNumber}</span>
                    <span className="text-[#F6F2EA]/75 truncate">{d.label}</span>
                    {d.dayType === 'weekend' && (
                      <span className="text-[9px] font-bold uppercase bg-[#C86D43]/40 text-[#FDE6D8] px-1.5 py-0.5 rounded">
                        Wknd +15%
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-[#F6F2EA] shrink-0">
                    {formatCurrency(d.rate)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between text-[#F6F2EA]/85 pt-1">
            <span>Stay subtotal ({nights} day{nights > 1 ? 's' : ''})</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#F6F2EA]/80">
            <span>Preparation & cleaning</span>
            <span>{formatCurrency(cleaningFee)}</span>
          </div>
          <div className="flex justify-between text-[#F6F2EA]/80">
            <span>Concierge service fee (14%)</span>
            <span>{formatCurrency(serviceFee)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-white/15 font-bold text-base text-white">
            <span>Total payable</span>
            <span className="font-display text-xl text-[#E9A584]">{formatCurrency(totalPrice)}</span>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#F6F2EA]/65">
        <ShieldCheck className="w-3.5 h-3.5 text-[#E9A584]" />
        <span>Instant confirmation · Free cancellation up to 48 hrs prior</span>
      </div>
    </div>
  );
}
