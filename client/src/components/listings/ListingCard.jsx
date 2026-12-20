import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Star,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ArrowUpRight,
  BedDouble,
  Bath,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, FALLBACK_IMAGE } from '../../utils/format';

export default function ListingCard({ listing, showTotalBeforeTaxes = false, nights = 5 }) {
  const { isWishlisted, toggleWishlist } = useAuth();
  const [imgIdx, setImgIdx] = useState(0);
  const [brokenSet, setBrokenSet] = useState(() => new Set());

  const images = listing.images?.length ? listing.images : [FALLBACK_IMAGE];
  const saved = isWishlisted(listing._id);

  const displayPrice = showTotalBeforeTaxes
    ? listing.pricePerNight * nights + (listing.cleaningFee || 0)
    : listing.pricePerNight;

  const prev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i === 0 ? images.length - 1 : i - 1));
  };

  const next = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i === images.length - 1 ? 0 : i + 1));
  };

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(listing._id);
  };

  const currentSrc = brokenSet.has(imgIdx) ? FALLBACK_IMAGE : images[imgIdx];

  return (
    <Link
      to={`/listings/${listing._id}`}
      className="group bg-white rounded-[22px] border border-[#E5DED2] hover:border-[#173A32]/40 overflow-hidden flex flex-col shadow-[0_2px_14px_rgba(30,29,26,0.04)] hover:shadow-[0_14px_34px_rgba(23,58,50,0.11)] transition-all duration-300"
    >
      {/* Framed Editorial Photo Area */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EAE3D5]">
        <img
          src={currentSrc}
          alt={listing.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() =>
            setBrokenSet((prevSet) => {
              const copy = new Set(prevSet);
              copy.add(imgIdx);
              return copy;
            })
          }
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/15 to-transparent pointer-events-none" />

        {/* Category / Signature Badge */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
          <span className="bg-[#173A32]/90 backdrop-blur-sm text-[#F6F2EA] text-[10.5px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-md">
            {listing.category}
          </span>
          {listing.guestFavorite && (
            <span className="bg-[#C86D43] text-white text-[10.5px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-md">
              Editor’s Pick
            </span>
          )}
        </div>

        {/* Save Bookmark Button (distinct from Airbnb's heart!) */}
        <button
          type="button"
          onClick={handleSave}
          aria-label={saved ? 'Remove from saved' : 'Save stay'}
          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-xl backdrop-blur-md flex items-center justify-center transition ${
            saved
              ? 'bg-[#C86D43] text-white shadow-md'
              : 'bg-white/90 text-[#173A32] hover:bg-white'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Rating floating bottom-left */}
        <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#1E1D1A] text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm">
          <Star className="w-3.5 h-3.5 fill-[#C86D43] text-[#C86D43]" />
          <span>{listing.rating > 0 ? listing.rating.toFixed(2) : 'New'}</span>
          {listing.reviewCount > 0 && (
            <span className="text-[#6B665D] font-medium">({listing.reviewCount})</span>
          )}
        </div>

        {/* Image step indicator bottom-right */}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="w-7 h-7 rounded-lg bg-[#173A32]/75 hover:bg-[#173A32] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="w-7 h-7 rounded-lg bg-[#173A32]/75 hover:bg-[#173A32] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Framed Editorial Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B665D] mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C86D43] shrink-0" />
            <span className="truncate">
              {listing.location?.city}, {listing.location?.country}
            </span>
            <span className="text-[#D2C9B9]">·</span>
            <span className="truncate">{listing.propertyType}</span>
          </div>

          <h3 className="font-display text-[19px] font-semibold text-[#1E1D1A] leading-snug line-clamp-1 group-hover:text-[#173A32] transition">
            {listing.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#6B665D] mt-2.5">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#173A32]/70" /> {listing.maxGuests} guests
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-[#173A32]/70" /> {listing.bedrooms} bd
            </span>
            <span className="inline-flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-[#173A32]/70" /> {listing.bathrooms} ba
            </span>
          </div>
        </div>

        {/* Price Footer inside card */}
        <div className="pt-3.5 border-t border-[#EFE9DD] flex items-end justify-between gap-2">
          <div>
            <span className="font-display text-[22px] font-semibold text-[#173A32] leading-none">
              {formatCurrency(displayPrice)}
            </span>
            <span className="text-xs text-[#6B665D] ml-1">
              {showTotalBeforeTaxes ? `total (${nights}n)` : '/ night'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#173A32] group-hover:text-[#C86D43] transition">
            Inspect <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
