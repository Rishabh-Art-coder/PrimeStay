import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Bookmark,
  Share2,
  ArrowLeft,
  Award,
  KeyRound,
  Waves,
  Flame,
  MapPin,
  Laptop,
  Sunrise,
  Coffee,
  Wifi,
  Sparkles,
  Zap,
  Trees,
  Snowflake,
  Check,
  Clock,
  ShieldCheck,
  Users,
  BedDouble,
  Bath,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import PhotoGallery from '../components/listings/PhotoGallery';
import BookingWidget from '../components/bookings/BookingWidget';
import ReviewSection from '../components/listings/ReviewSection';
import MapView from '../components/listings/MapView';
import Footer from '../components/layout/Footer';
import { getInitials } from '../utils/format';

const ICON_MAP = {
  KeyRound,
  Award,
  Waves,
  Flame,
  MapPin,
  Laptop,
  Sunrise,
  Coffee,
  Wifi,
  Sparkles,
  Zap,
  Trees,
  Snowflake,
};

export default function ListingDetailPage() {
  const { id } = useParams();
  const { isWishlisted, toggleWishlist, showToast } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    setLoading(true);
    setError('');
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setListing(data.listing);
        setReviews(data.reviews || []);
        setBookedDates(data.bookedDates || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Share link copied');
    } catch {
      showToast('Link ready in your browser bar', 'info');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F2EA]">
        <Navbar compact />
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="h-10 w-2/3 rounded-xl skeleton-shimmer" />
          <div className="h-[460px] w-full rounded-[26px] skeleton-shimmer" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 h-64 rounded-2xl skeleton-shimmer" />
            <div className="h-80 rounded-[24px] skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
        <Navbar compact />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <h1 className="font-display text-3xl font-semibold text-[#173A32]">Residence not found</h1>
          <p className="text-sm text-[#6B665D] mt-2">{error || 'This listing may have been removed.'}</p>
          <Link to="/" className="mt-6 bg-[#173A32] text-[#F6F2EA] px-6 py-2.5 rounded-xl text-sm font-semibold">
            Back to collection
          </Link>
        </div>
      </div>
    );
  }

  const saved = isWishlisted(listing._id);

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[1220px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#6B665D] hover:text-[#173A32] mb-5 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to collection
        </Link>

        {/* Editorial Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#173A32] text-[#F6F2EA] text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-md">
                {listing.category}
              </span>
              {listing.guestFavorite && (
                <span className="bg-[#C86D43] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-md">
                  Editor’s Pick
                </span>
              )}
              <span className="text-xs font-medium text-[#6B665D] inline-flex items-center gap-1 ml-1">
                <MapPin className="w-3.5 h-3.5 text-[#C86D43]" />
                {listing.location?.city}
                {listing.location?.state ? `, ${listing.location.state}` : ''}, {listing.location?.country}
              </span>
            </div>

            <h1 className="font-display text-[32px] sm:text-[42px] font-medium tracking-[-0.015em] text-[#173A32] leading-[1.1]">
              {listing.title}
            </h1>

            {listing.subtitle && (
              <p className="text-base text-[#5B564E]">{listing.subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5DED2] hover:border-[#173A32] text-xs font-bold uppercase tracking-wider text-[#173A32] transition"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(listing._id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition ${
                saved
                  ? 'bg-[#C86D43] text-white border-[#C86D43]'
                  : 'bg-white text-[#173A32] border-[#E5DED2] hover:border-[#173A32]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Architectural Feature Photo Gallery + Filmstrip */}
        <PhotoGallery images={listing.images} title={listing.title} />

        {/* Spec Pills Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { icon: Users, label: 'Capacity', value: `${listing.maxGuests} guests` },
            { icon: BedDouble, label: 'Bedrooms', value: `${listing.bedrooms} bedrooms · ${listing.beds} beds` },
            { icon: Bath, label: 'Bathrooms', value: `${listing.bathrooms} baths` },
            {
              icon: Star,
              label: 'Guest rating',
              value: `${listing.rating > 0 ? listing.rating.toFixed(2) : 'New'} (${listing.reviewCount})`,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-[#E5DED2] px-4 py-3.5 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#EFE9DD] text-[#173A32] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B665D]">
                    {stat.label}
                  </p>
                  <p className="text-sm font-semibold text-[#173A32] truncate">{stat.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10 items-start">
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            {/* Description */}
            <div className="bg-white rounded-[24px] border border-[#E5DED2] p-6 sm:p-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
                The residence
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#173A32] mt-1 mb-4">
                {listing.propertyType} curated for slow living
              </h2>
              <p className="text-[15px] leading-relaxed text-[#4A463F] whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Highlights */}
            {listing.highlights?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {listing.highlights.map((h, i) => {
                  const Icon = ICON_MAP[h.icon] || Sparkles;
                  return (
                    <div
                      key={i}
                      className="bg-[#EFE9DD] rounded-2xl border border-[#DFD6C7] p-5 space-y-2"
                    >
                      <Icon className="w-5 h-5 text-[#C86D43]" />
                      <p className="font-semibold text-sm text-[#173A32]">{h.title}</p>
                      <p className="text-xs text-[#5B564E] leading-relaxed">{h.description}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Amenities */}
            <div className="bg-white rounded-[24px] border border-[#E5DED2] p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#173A32] mb-5">
                Signature amenities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(listing.amenities || []).map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 bg-[#F6F2EA] border border-[#E5DED2] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1E1D1A]"
                  >
                    <Check className="w-4 h-4 text-[#C86D43] shrink-0" />
                    <span className="truncate">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* House Rules & Host */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white rounded-[22px] border border-[#E5DED2] p-6 space-y-3 text-sm text-[#4A463F]">
                <h3 className="font-display text-lg font-semibold text-[#173A32] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C86D43]" /> House essentials
                </h3>
                <p>Check-in from <strong className="text-[#173A32]">{listing.houseRules?.checkIn || '3:00 PM'}</strong></p>
                <p>Departure by <strong className="text-[#173A32]">{listing.houseRules?.checkOut || '11:00 AM'}</strong></p>
                <p>{listing.houseRules?.petsAllowed ? 'Pets warmly welcomed' : 'No pets permitted'}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#173A32] font-semibold pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#C86D43]" /> PrimeStay Verified Residence
                </p>
              </div>

              {listing.host && (
                <div className="bg-white rounded-[22px] border border-[#E5DED2] p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {listing.host.avatar ? (
                      <img
                        src={listing.host.avatar}
                        alt={listing.host.name}
                        className="w-13 h-13 rounded-2xl object-cover border border-[#E5DED2]"
                      />
                    ) : (
                      <div className="w-13 h-13 rounded-2xl bg-[#173A32] text-[#F6F2EA] font-bold flex items-center justify-center">
                        {getInitials(listing.host.name)}
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C86D43]">
                        {listing.host.superhost ? 'Superhost Curator' : 'Host'}
                      </p>
                      <p className="font-display text-xl font-semibold text-[#173A32]">
                        {listing.host.name}
                      </p>
                    </div>
                  </div>
                  {listing.host.bio && (
                    <p className="text-xs text-[#5B564E] leading-relaxed">{listing.host.bio}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Sticky Concierge Reservation Card */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[96px]">
            <BookingWidget
              listing={listing}
              bookedDates={bookedDates}
              onBooked={(booking) =>
                setBookedDates((prev) => [
                  ...prev,
                  { checkIn: booking.checkIn, checkOut: booking.checkOut },
                ])
              }
            />
          </div>
        </div>

        {/* Location Map */}
        <section className="mt-12 pt-10 border-t border-[#E5DED2]">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
            Neighborhood
          </span>
          <h3 className="font-display text-3xl font-semibold text-[#173A32] mt-1 mb-1">
            Where you’ll stay
          </h3>
          <p className="text-sm text-[#6B665D] mb-4">
            {listing.location?.address ? `${listing.location.address}, ` : ''}
            {listing.location?.city}, {listing.location?.state}, {listing.location?.country}
          </p>
          <MapView listings={[listing]} height="360px" />
        </section>

        {/* Reviews */}
        <div className="mt-12">
          <ReviewSection
            listingId={listing._id}
            hostId={listing.host?._id}
            rating={listing.rating}
            reviewCount={listing.reviewCount}
            reviews={reviews}
            onReviewAdded={(rev, nextRating, nextCount) => {
              setReviews((prev) => [rev, ...prev]);
              setListing((prev) => ({ ...prev, rating: nextRating, reviewCount: nextCount }));
            }}
            onReviewDeleted={(revId, nextRating, nextCount) => {
              setReviews((prev) => prev.filter((r) => r._id !== revId));
              setListing((prev) => ({ ...prev, rating: nextRating, reviewCount: nextCount }));
            }}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
