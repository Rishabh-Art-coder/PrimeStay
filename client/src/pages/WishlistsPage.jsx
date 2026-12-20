import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import ListingCard from '../components/listings/ListingCard';
import SkeletonCard from '../components/listings/SkeletonCard';
import Footer from '../components/layout/Footer';

export default function WishlistsPage() {
  const { user, loading: authLoading, openAuthModal, showToast } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setListings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/users/wishlist')
      .then(({ data }) => setListings(data.listings || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [user, authLoading, user?.wishlist?.length, showToast]);

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
          Shortlist
        </span>
        <h1 className="font-display text-4xl font-medium text-[#173A32] mt-1 mb-2">Saved Stays</h1>
        <p className="text-sm text-[#6B665D] mb-8">
          Your bookmarked sanctuaries waiting for the right dates.
        </p>

        {!user && !authLoading ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-10 text-center max-w-lg">
            <Bookmark className="w-9 h-9 text-[#C86D43] mx-auto mb-3" />
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">
              Sign in to see saved stays
            </h2>
            <p className="text-sm text-[#6B665D] mt-2">
              Bookmark residences while browsing to build your personal travel list.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-5 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm"
            >
              Log in
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white border border-[#E5DED2] rounded-[24px] p-12 text-center">
            <Bookmark className="w-9 h-9 text-[#C8BEA9] mx-auto mb-3" />
            <h2 className="font-display text-2xl font-semibold text-[#173A32]">No saved residences yet</h2>
            <p className="text-sm text-[#6B665D] mt-2">
              Tap the bookmark icon on any PrimeStay home to keep it here.
            </p>
            <Link
              to="/"
              className="inline-block mt-6 bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-3 rounded-xl text-sm"
            >
              Browse collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
