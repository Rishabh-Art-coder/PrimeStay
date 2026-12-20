import { useState, useEffect } from 'react';
import { X, Search, MapPin, Minus, Plus } from 'lucide-react';
import { POPULAR_DESTINATIONS } from '../../data/categories';
import { todayISO } from '../../utils/format';

export default function SearchModal({ open, onClose, initialValues = {}, onApply }) {
  const [q, setQ] = useState(initialValues.q || '');
  const [checkIn, setCheckIn] = useState(initialValues.checkIn || '');
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || '');
  const [guests, setGuests] = useState(Number(initialValues.guests) || 1);

  useEffect(() => {
    if (open) {
      setQ(initialValues.q || '');
      setCheckIn(initialValues.checkIn || '');
      setCheckOut(initialValues.checkOut || '');
      setGuests(Number(initialValues.guests) || 1);
    }
  }, [open, initialValues]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply({
      q: q.trim(),
      checkIn,
      checkOut,
      guests: guests > 1 ? guests : '',
    });
    onClose();
  };

  const handleClear = () => {
    setQ('');
    setCheckIn('');
    setCheckOut('');
    setGuests(1);
    onApply({ q: '', checkIn: '', checkOut: '', guests: '' });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[1050] bg-[#0F2822]/55 backdrop-blur-[3px] flex items-start justify-center pt-16 sm:pt-24 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FCFAF6] w-full max-w-[680px] rounded-[26px] shadow-2xl border border-[#E5DED2] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#173A32] text-[#F6F2EA]">
          <span className="font-display italic text-xl font-medium">Find your retreat</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-2">
              Destination or sanctuary name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#173A32] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Malibu, Aspen, Kyoto, Santorini..."
                autoFocus
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white border border-[#D8CFC0] focus:border-[#173A32] focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5">
              {POPULAR_DESTINATIONS.map((dest) => (
                <button
                  key={dest.city}
                  type="button"
                  onClick={() => setQ(dest.city)}
                  className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition ${
                    q.toLowerCase() === dest.city.toLowerCase()
                      ? 'border-[#173A32] bg-[#173A32] text-[#F6F2EA]'
                      : 'border-[#E5DED2] bg-white hover:border-[#173A32]'
                  }`}
                >
                  <div className="flex items-center gap-1 text-xs font-semibold">
                    <MapPin className={`w-3 h-3 ${q.toLowerCase() === dest.city.toLowerCase() ? 'text-[#E9A584]' : 'text-[#C86D43]'}`} />
                    <span>{dest.city}</span>
                  </div>
                  <span className={`text-[11px] mt-0.5 truncate w-full ${q.toLowerCase() === dest.city.toLowerCase() ? 'text-[#F6F2EA]/75' : 'text-[#6B665D]'}`}>
                    {dest.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-2">
                Arrival
              </label>
              <input
                type="date"
                min={todayISO()}
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  if (checkOut && e.target.value >= checkOut) setCheckOut('');
                }}
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8CFC0] focus:border-[#173A32] focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-2">
                Departure
              </label>
              <input
                type="date"
                min={checkIn || todayISO()}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8CFC0] focus:border-[#173A32] focus:outline-none text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border border-[#E5DED2] bg-[#EFE9DD]/60">
            <div>
              <p className="text-sm font-semibold text-[#173A32]">Travelers</p>
              <p className="text-xs text-[#6B665D]">Adults & children staying</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                className="w-8 h-8 rounded-lg border border-[#C8BEA9] flex items-center justify-center hover:border-[#173A32] bg-white"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-bold text-[#173A32]">{guests}</span>
              <button
                type="button"
                onClick={() => setGuests((g) => Math.min(16, g + 1))}
                className="w-8 h-8 rounded-lg border border-[#C8BEA9] flex items-center justify-center hover:border-[#173A32] bg-white"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E5DED2]">
            <button
              type="button"
              onClick={handleClear}
              className="text-sm font-semibold underline text-[#6B665D] hover:text-[#173A32]"
            >
              Reset
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#C86D43] hover:bg-[#AE5831] text-white font-semibold px-6 py-3 rounded-xl text-sm shadow-sm transition"
            >
              <Search className="w-4 h-4" />
              Discover stays
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
