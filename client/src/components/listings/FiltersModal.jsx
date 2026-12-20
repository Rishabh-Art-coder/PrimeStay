import { useState, useEffect } from 'react';
import { X, Award } from 'lucide-react';
import { PROPERTY_TYPES, POPULAR_AMENITIES } from '../../data/categories';

export default function FiltersModal({ open, onClose, filters, onApply }) {
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    if (open) setDraft(filters);
  }, [open, filters]);

  if (!open) return null;

  const toggleAmenity = (amenity) => {
    setDraft((prev) => {
      const has = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: has ? prev.amenities.filter((a) => a !== amenity) : [...prev.amenities, amenity],
      };
    });
  };

  const reset = () => {
    setDraft({
      minPrice: '',
      maxPrice: '',
      propertyType: 'All',
      bedrooms: '',
      beds: '',
      bathrooms: '',
      amenities: [],
      guestFavorite: false,
      sort: 'recommended',
    });
  };

  return (
    <div
      className="fixed inset-0 z-[1050] bg-[#0F2822]/55 backdrop-blur-[3px] flex items-center justify-end"
      onClick={onClose}
    >
      {/* Slide-over editorial drawer (original vs centered Airbnb modal!) */}
      <div
        className="bg-[#FCFAF6] w-full max-w-[480px] h-full shadow-2xl border-l border-[#E5DED2] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 bg-[#173A32] text-[#F6F2EA] shrink-0">
          <div>
            <h2 className="font-display italic text-xl font-medium">Refine collection</h2>
            <p className="text-xs text-[#F6F2EA]/70">Tailor your ideal stay criteria</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 space-y-7 flex-1">
          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-3">
              Sort order
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'recommended', label: 'Curated order' },
                { id: 'price_asc', label: 'Lowest price' },
                { id: 'price_desc', label: 'Highest price' },
                { id: 'rating', label: 'Top rated' },
                { id: 'newest', label: 'Newest additions' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, sort: opt.id }))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    draft.sort === opt.id
                      ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                      : 'bg-white border-[#E5DED2] text-[#1E1D1A] hover:border-[#173A32]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section className="pt-6 border-t border-[#E5DED2]">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-3">
              Nightly budget (INR)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-[#D8CFC0] rounded-xl px-3.5 py-2.5">
                <label className="block text-[10px] font-bold uppercase text-[#6B665D]">Min (₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="2000"
                  value={draft.minPrice}
                  onChange={(e) => setDraft((p) => ({ ...p, minPrice: e.target.value }))}
                  className="w-full text-sm font-semibold text-[#173A32] focus:outline-none mt-0.5"
                />
              </div>
              <div className="bg-white border border-[#D8CFC0] rounded-xl px-3.5 py-2.5">
                <label className="block text-[10px] font-bold uppercase text-[#6B665D]">Max (₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="50000+"
                  value={draft.maxPrice}
                  onChange={(e) => setDraft((p) => ({ ...p, maxPrice: e.target.value }))}
                  className="w-full text-sm font-semibold text-[#173A32] focus:outline-none mt-0.5"
                />
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-[#E5DED2] space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B665D]">
              Space & layout
            </h3>
            {[
              { key: 'bedrooms', label: 'Bedrooms' },
              { key: 'beds', label: 'Beds' },
              { key: 'bathrooms', label: 'Bathrooms' },
            ].map((row) => (
              <div key={row.key} className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#1E1D1A]">{row.label}</span>
                <div className="flex items-center gap-1.5">
                  {['', '1', '2', '3', '4'].map((val) => {
                    const active = String(draft[row.key]) === val;
                    return (
                      <button
                        key={val || 'any'}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, [row.key]: val }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                            : 'bg-white border-[#E5DED2] text-[#1E1D1A] hover:border-[#173A32]'
                        }`}
                      >
                        {val ? `${val}+` : 'Any'}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          <section className="pt-6 border-t border-[#E5DED2]">
            <button
              type="button"
              onClick={() => setDraft((p) => ({ ...p, guestFavorite: !p.guestFavorite }))}
              className={`w-full flex items-center gap-3.5 p-4 rounded-2xl border transition text-left ${
                draft.guestFavorite
                  ? 'border-[#C86D43] bg-[#FBF1EC]'
                  : 'border-[#E5DED2] bg-white hover:border-[#C86D43]'
              }`}
            >
              <Award className="w-7 h-7 text-[#C86D43] shrink-0" />
              <div>
                <p className="font-semibold text-sm text-[#173A32]">Editor’s Picks only</p>
                <p className="text-xs text-[#6B665D]">
                  Highest-rated sanctuaries selected by our curators
                </p>
              </div>
            </button>
          </section>

          <section className="pt-6 border-t border-[#E5DED2]">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-3">
              Residence style
            </h3>
            <div className="flex flex-wrap gap-2">
              {['All', ...PROPERTY_TYPES].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, propertyType: type }))}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    draft.propertyType === type
                      ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                      : 'bg-white border-[#E5DED2] text-[#1E1D1A] hover:border-[#173A32]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          <section className="pt-6 border-t border-[#E5DED2]">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B665D] mb-3">
              Amenities
            </h3>
            <div className="flex flex-wrap gap-2">
              {POPULAR_AMENITIES.map((amenity) => {
                const active = draft.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                      active
                        ? 'bg-[#C86D43] text-white border-[#C86D43]'
                        : 'bg-white border-[#E5DED2] text-[#1E1D1A] hover:border-[#173A32]'
                    }`}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#E5DED2] bg-white flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={reset}
            className="text-sm font-semibold underline text-[#6B665D] hover:text-[#173A32]"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-3 rounded-xl text-sm transition"
          >
            Apply filters
          </button>
        </div>
      </div>
    </div>
  );
}
