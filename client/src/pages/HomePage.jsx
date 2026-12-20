import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowUpRight, Star, MapPin, Sparkles } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/layout/Navbar';
import CategoryBar from '../components/listings/CategoryBar';
import ListingCard from '../components/listings/ListingCard';
import SkeletonCard from '../components/listings/SkeletonCard';
import SearchModal from '../components/listings/SearchModal';
import FiltersModal from '../components/listings/FiltersModal';
import MapView from '../components/listings/MapView';
import Footer from '../components/layout/Footer';
import { calcNights, formatCurrency, fromINR, todayISO } from '../utils/format';

const DEFAULT_FILTERS = {
  minPrice: '',
  maxPrice: '',
  propertyType: 'All',
  bedrooms: '',
  beds: '',
  bathrooms: '',
  amenities: [],
  guestFavorite: false,
  sort: 'recommended',
};

const COLLECTIONS = [
  {
    title: 'Coastal Sanctuaries',
    subtitle: 'Cliffside glass villas & ocean terraces',
    category: 'Beachfront',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Alpine Hideaways',
    subtitle: 'Timber chalets & forest cedar cabins',
    category: 'Cabins',
    image:
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Design Icons',
    subtitle: 'Architect-restored lofts & heritage homes',
    category: 'Design',
    image:
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
  },
];

export default function HomePage() {
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('All');
  const [searchParams, setSearchParams] = useState({ q: '', checkIn: '', checkOut: '', guests: '' });
  const [heroDest, setHeroDest] = useState('');
  const [heroIn, setHeroIn] = useState('');
  const [heroOut, setHeroOut] = useState('');
  const [heroGuests, setHeroGuests] = useState('2');

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showTotalBeforeTaxes, setShowTotalBeforeTaxes] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'

  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const collectionRef = useRef(null);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.minPrice || filters.maxPrice) count += 1;
    if (filters.propertyType !== 'All') count += 1;
    if (filters.bedrooms) count += 1;
    if (filters.beds) count += 1;
    if (filters.bathrooms) count += 1;
    if (filters.amenities.length > 0) count += filters.amenities.length;
    if (filters.guestFavorite) count += 1;
    if (filters.sort !== 'recommended') count += 1;
    return count;
  }, [filters]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50, sort: filters.sort };
      if (category !== 'All') params.category = category;
      if (searchParams.q) params.q = searchParams.q;
      if (searchParams.checkIn) params.checkIn = searchParams.checkIn;
      if (searchParams.checkOut) params.checkOut = searchParams.checkOut;
      if (searchParams.guests) params.guests = searchParams.guests;
      if (filters.minPrice) params.minPrice = Math.floor(fromINR(filters.minPrice));
      if (filters.maxPrice) params.maxPrice = Math.ceil(fromINR(filters.maxPrice));
      if (filters.propertyType !== 'All') params.propertyType = filters.propertyType;
      if (filters.bedrooms) params.bedrooms = filters.bedrooms;
      if (filters.beds) params.beds = filters.beds;
      if (filters.bathrooms) params.bathrooms = filters.bathrooms;
      if (filters.guestFavorite) params.guestFavorite = 'true';
      if (filters.amenities.length > 0) params.amenities = filters.amenities.join(',');

      const { data } = await api.get('/listings', { params });
      setListings(data.listings || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [category, searchParams, filters]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const clearAll = () => {
    setCategory('All');
    setSearchParams({ q: '', checkIn: '', checkOut: '', guests: '' });
    setHeroDest('');
    setHeroIn('');
    setHeroOut('');
    setHeroGuests('2');
    setFilters(DEFAULT_FILTERS);
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setSearchParams({
      q: heroDest.trim(),
      checkIn: heroIn,
      checkOut: heroOut,
      guests: Number(heroGuests) > 1 ? heroGuests : '',
    });
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToCollection = (cat) => {
    setCategory(cat);
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const hasAnyFilter =
    category !== 'All' ||
    Boolean(searchParams.q || searchParams.checkIn || searchParams.guests) ||
    activeFiltersCount > 0;

  const stayNights =
    searchParams.checkIn && searchParams.checkOut
      ? calcNights(searchParams.checkIn, searchParams.checkOut) || 5
      : 5;

  const spotlight = listings.find((l) => l.guestFavorite) || listings[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2EA]">
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        onClearSearch={clearAll}
      />

      {/* ORIGINAL EDITORIAL SPLIT HERO */}
      <section className="max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typography + Integrated Search Strip */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-[#EFE9DD] border border-[#DFD6C7] rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#173A32]">
              <Sparkles className="w-3.5 h-3.5 text-[#C86D43]" />
              <span>Handpicked Architectural Homes Worldwide</span>
            </div>

            <h1 className="font-display text-[42px] sm:text-[56px] lg:text-[64px] font-medium tracking-[-0.02em] leading-[1.04] text-[#173A32]">
              Stay somewhere{' '}
              <span className="italic font-normal text-[#C86D43]">worth</span>{' '}
              remembering.
            </h1>

            <p className="text-[16px] sm:text-[17px] text-[#5B564E] max-w-xl leading-relaxed">
              PrimeStay brings together serene coastal villas, cedar mountain cabins, and design-led city lofts—each verified for light, craft, and effortless hospitality.
            </p>

            {/* Integrated Inline Editorial Search Card */}
            <form
              onSubmit={handleHeroSearch}
              className="bg-white rounded-[22px] border border-[#E5DED2] shadow-[0_14px_40px_rgba(23,58,50,0.08)] p-3 sm:p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center max-w-[740px]"
            >
              <div className="sm:col-span-4 px-3 py-1.5 sm:border-r border-[#EFE9DD]">
                <label className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                  Destination
                </label>
                <input
                  type="text"
                  value={heroDest}
                  onChange={(e) => setHeroDest(e.target.value)}
                  placeholder="City or sanctuary..."
                  className="w-full text-sm font-medium text-[#1E1D1A] placeholder:text-[#A59D90] focus:outline-none mt-0.5 bg-transparent"
                />
              </div>

              <div className="sm:col-span-3 px-3 py-1.5 sm:border-r border-[#EFE9DD]">
                <label className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                  Check-in
                </label>
                <input
                  type="date"
                  min={todayISO()}
                  value={heroIn}
                  onChange={(e) => setHeroIn(e.target.value)}
                  className="w-full text-xs font-medium text-[#1E1D1A] focus:outline-none mt-1 bg-transparent"
                />
              </div>

              <div className="sm:col-span-2 px-3 py-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                  Guests
                </label>
                <select
                  value={heroGuests}
                  onChange={(e) => setHeroGuests(e.target.value)}
                  className="w-full text-sm font-semibold text-[#1E1D1A] focus:outline-none mt-0.5 bg-transparent"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full h-12 rounded-2xl bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold text-sm inline-flex items-center justify-center gap-2 transition shadow-sm"
                >
                  <Search className="w-4 h-4 text-[#E9A584]" />
                  Find stays
                </button>
              </div>
            </form>

            {/* Quiet Editorial Metrics Strip */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-2 text-sm">
              <div>
                <p className="font-display text-2xl font-semibold text-[#173A32]">18</p>
                <p className="text-xs uppercase tracking-[0.12em] text-[#6B665D]">Curated homes</p>
              </div>
              <span className="h-8 w-px bg-[#DFD6C7]" />
              <div>
                <p className="font-display text-2xl font-semibold text-[#173A32]">4.94</p>
                <p className="text-xs uppercase tracking-[0.12em] text-[#6B665D]">Guest rating</p>
              </div>
              <span className="h-8 w-px bg-[#DFD6C7]" />
              <div>
                <p className="font-display text-2xl font-semibold text-[#173A32]">12+</p>
                <p className="text-xs uppercase tracking-[0.12em] text-[#6B665D]">Destinations</p>
              </div>
            </div>
          </div>

          {/* Right Asymmetric Photography Collage + Spotlight Card */}
          <div className="lg:col-span-5 relative hidden sm:block">
            <div className="grid grid-cols-12 gap-3.5 items-end">
              <div className="col-span-8 h-[340px] lg:h-[420px] rounded-[28px] overflow-hidden border border-[#E5DED2] shadow-lg bg-[#EAE3D5]">
                <img
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80"
                  alt="Featured modern villa"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="col-span-4 space-y-3.5">
                <div className="h-[190px] lg:h-[220px] rounded-[22px] overflow-hidden border border-[#E5DED2] shadow-md bg-[#EAE3D5]">
                  <img
                    src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=700&q=80"
                    alt="Santorini coastal escape"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="h-[136px] lg:h-[160px] rounded-[22px] overflow-hidden border border-[#E5DED2] shadow-md bg-[#EAE3D5]">
                  <img
                    src="https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=700&q=80"
                    alt="Timber cabin sanctuary"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Floating Spotlight Stay Card */}
            {spotlight && (
              <Link
                to={`/listings/${spotlight._id}`}
                className="absolute -bottom-5 left-4 right-14 bg-[#FCFAF6]/95 backdrop-blur-md border border-[#E5DED2] rounded-2xl p-3.5 shadow-[0_16px_38px_rgba(23,58,50,0.16)] flex items-center justify-between gap-3 hover:border-[#173A32] transition group"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C86D43] inline-flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#C86D43]" /> Featured Stay · {spotlight.rating?.toFixed(2) || 'New'}
                  </span>
                  <p className="font-display text-[15px] font-semibold text-[#173A32] truncate mt-0.5">
                    {spotlight.title}
                  </p>
                  <p className="text-xs text-[#6B665D] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#C86D43]" />
                    {spotlight.location?.city}, {spotlight.location?.country}
                  </p>
                </div>
                <div className="text-right shrink-0 pl-3 border-l border-[#E5DED2]">
                  <p className="font-display text-lg font-semibold text-[#173A32] leading-none">
                    {formatCurrency(spotlight.pricePerNight)}
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-[#6B665D] inline-flex items-center gap-0.5 mt-1 group-hover:text-[#C86D43]">
                    View <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Architectural Filter Ribbon & View Switcher */}
      <div ref={collectionRef}>
        <CategoryBar
          activeCategory={category}
          onSelectCategory={setCategory}
          activeFiltersCount={activeFiltersCount}
          onOpenFilters={() => setFiltersOpen(true)}
          showTotalBeforeTaxes={showTotalBeforeTaxes}
          onToggleTaxes={() => setShowTotalBeforeTaxes((v) => !v)}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          totalCount={total}
        />
      </div>

      {/* Main Collection Area */}
      <main className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {hasAnyFilter && !loading && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {searchParams.q && (
                <span className="inline-flex items-center gap-1.5 bg-[#173A32] text-[#F6F2EA] px-3 py-1.5 rounded-full font-medium">
                  “{searchParams.q}”
                  <button onClick={() => setSearchParams((p) => ({ ...p, q: '' }))}>
                    <X className="w-3.5 h-3.5 hover:text-[#E9A584]" />
                  </button>
                </span>
              )}
              {category !== 'All' && (
                <span className="inline-flex items-center gap-1.5 bg-[#C86D43] text-white px-3 py-1.5 rounded-full font-medium">
                  {category}
                  <button onClick={() => setCategory('All')}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
              {filters.guestFavorite && (
                <span className="inline-flex items-center gap-1.5 bg-[#EFE9DD] border border-[#D8CFC0] text-[#173A32] px-3 py-1.5 rounded-full font-semibold">
                  Editor’s Picks
                  <button onClick={() => setFilters((p) => ({ ...p, guestFavorite: false }))}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-bold uppercase tracking-wider underline text-[#173A32] hover:text-[#C86D43]"
            >
              Reset filters
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FBF1EC] border border-[#C86D43]/40 p-6 text-center mb-6">
            <p className="text-sm font-semibold text-[#9B4520]">{error}</p>
            <button onClick={fetchListings} className="mt-2 text-xs font-semibold underline text-[#173A32]">
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="py-20 bg-white rounded-[26px] border border-[#E5DED2] flex flex-col items-center text-center max-w-lg mx-auto px-6">
            <Search className="w-8 h-8 text-[#C86D43] mb-3" />
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">No matching residences</h2>
            <p className="text-sm text-[#6B665D] mt-2">
              Adjust your dates, destination, or filter drawer criteria to explore more PrimeStay homes.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 bg-[#173A32] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Show all stays
            </button>
          </div>
        ) : viewMode === 'map' ? (
          /* TRUE SPLIT-MAP EXPERIENCE (60% cards / 40% sticky map) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {listings.map((listing) => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  showTotalBeforeTaxes={showTotalBeforeTaxes}
                  nights={stayNights}
                />
              ))}
            </div>
            <div className="lg:col-span-5 lg:sticky lg:top-[96px]">
              <MapView listings={listings} height="calc(100vh - 126px)" />
            </div>
          </div>
        ) : (
          /* Spacious 3-Column Editorial Gallery */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                showTotalBeforeTaxes={showTotalBeforeTaxes}
                nights={stayNights}
              />
            ))}
          </div>
        )}

        {/* Curated Collections Editorial Band */}
        {!hasAnyFilter && !loading && viewMode === 'grid' && (
          <section className="mt-20 pt-14 border-t border-[#E5DED2]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
                  Curated moods
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#173A32] mt-1">
                  Explore by atmosphere
                </h2>
              </div>
              <p className="text-sm text-[#6B665D] max-w-md">
                Three signature PrimeStay chapters grouped by setting, light, and architectural character.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COLLECTIONS.map((col) => (
                <button
                  key={col.title}
                  type="button"
                  onClick={() => jumpToCollection(col.category)}
                  className="group relative h-[320px] rounded-[24px] overflow-hidden border border-[#E5DED2] text-left shadow-sm"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2822]/90 via-[#0F2822]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-[#F6F2EA]">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E9A584]">
                      {col.category}
                    </span>
                    <h3 className="font-display text-2xl font-medium mt-1 flex items-center justify-between">
                      <span>{col.title}</span>
                      <ArrowUpRight className="w-5 h-5 text-[#E9A584] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                    </h3>
                    <p className="text-xs text-[#F6F2EA]/80 mt-1">{col.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        initialValues={searchParams}
        onApply={setSearchParams}
      />
      <FiltersModal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onApply={setFilters}
      />
    </div>
  );
}
