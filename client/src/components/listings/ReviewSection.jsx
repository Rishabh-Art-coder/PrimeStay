import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatFullDate, getInitials } from '../../utils/format';

export default function ReviewSection({
  listingId,
  hostId,
  rating,
  reviewCount,
  reviews,
  onReviewAdded,
  onReviewDeleted,
}) {
  const { user, openAuthModal, showToast } = useAuth();
  const [newRating, setNewRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isHost = user && hostId && String(user._id) === String(hostId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/reviews/listing/${listingId}`, {
        rating: newRating,
        comment: comment.trim(),
      });
      setComment('');
      setNewRating(5);
      showToast('Review published!');
      onReviewAdded(data.review, data.rating, data.reviewCount);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      const { data } = await api.delete(`/reviews/${reviewId}`);
      showToast('Review deleted', 'info');
      onReviewDeleted(reviewId, data.rating, data.reviewCount);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <section className="pt-10 border-t border-[#E5DED2]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C86D43]">
            Guest notes
          </span>
          <h2 className="font-display text-3xl font-semibold text-[#173A32] mt-1">
            Reflections & ratings
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 bg-white border border-[#E5DED2] rounded-2xl px-4 py-2.5 shadow-xs">
          <Star className="w-5 h-5 fill-[#C86D43] text-[#C86D43]" />
          <span className="font-display text-2xl font-semibold text-[#173A32]">
            {rating > 0 ? rating.toFixed(2) : 'New'}
          </span>
          <span className="text-xs text-[#6B665D] pl-2 border-l border-[#E5DED2]">
            {reviewCount} review{reviewCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-[#6B665D] mb-8">No guest notes yet. Share the first story!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          {reviews.map((rev) => {
            const canDelete =
              user &&
              (String(rev.author?._id) === String(user._id) || user.role === 'admin');
            return (
              <div
                key={rev._id}
                className="bg-white rounded-2xl border border-[#E5DED2] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= Math.round(rev.rating)
                              ? 'fill-[#C86D43] text-[#C86D43]'
                              : 'text-[#DDD4C5]'
                          }`}
                        />
                      ))}
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev._id)}
                        className="p-1.5 text-[#6B665D] hover:text-[#AE5831] rounded-lg hover:bg-[#FBF1EC]"
                        title="Delete review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[14.5px] leading-relaxed text-[#3B3832] italic">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-[#EFE9DD]">
                  {rev.author?.avatar ? (
                    <img
                      src={rev.author.avatar}
                      alt={rev.author.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#173A32] text-[#F6F2EA] text-xs font-bold flex items-center justify-center">
                      {getInitials(rev.author?.name || 'G')}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold text-[#173A32]">
                      {rev.author?.name || 'PrimeStay Guest'}
                    </p>
                    <p className="text-[11px] text-[#6B665D]">{formatFullDate(rev.createdAt)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isHost && (
        <div className="bg-[#EFE9DD] rounded-[22px] p-6 border border-[#E5DED2] max-w-[680px]">
          <h3 className="font-display text-xl font-semibold text-[#173A32] mb-1">
            Add your guest note
          </h3>
          <p className="text-xs text-[#6B665D] mb-4">
            Tell future travelers what made your stay memorable.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  className="p-0.5 hover:scale-110 transition"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= newRating ? 'fill-[#C86D43] text-[#C86D43]' : 'text-[#C8BEA9]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-[#173A32]">{newRating}.0 / 5</span>
            </div>

            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your impression..."
              className="w-full rounded-xl border border-[#D8CFC0] bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#173A32]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-6 py-2.5 rounded-xl text-sm transition disabled:opacity-60"
            >
              {user ? (submitting ? 'Publishing...' : 'Publish note') : 'Log in to review'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
