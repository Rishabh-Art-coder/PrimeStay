import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { CATEGORIES, PROPERTY_TYPES, POPULAR_AMENITIES } from '../data/categories';
import { FALLBACK_IMAGE, fromINR, toINR } from '../utils/format';
import { isValidHttpUrl } from '../utils/sanitize';

const LISTING_CATS = CATEGORIES.filter((c) => c.id !== 'All').map((c) => c.id);

export default function ListingFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, openAuthModal, showToast, refreshUser } = useAuth();

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    category: 'Beachfront',
    propertyType: 'Entire home',
    location: {
      address: '',
      city: '',
      state: '',
      country: '',
      lat: 34.0522,
      lng: -118.2437,
    },
    pricePerNight: 12000,
    cleaningFee: 1500,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1.5,
    amenities: ['WiFi', 'Kitchen', 'Air conditioning'],
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
    distanceLabel: 'Prime location',
    availableDatesLabel: 'Available now',
  });
  const [imageDraft, setImageDraft] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        const l = data.listing;
        const ownerId = typeof l.host === 'object' ? l.host?._id : l.host;
        if (user && ownerId && String(ownerId) !== String(user._id) && user.role !== 'admin') {
          showToast('You can only edit your own listings.', 'error');
          navigate('/host');
          return;
        }
        setForm({
          title: l.title || '',
          subtitle: l.subtitle || '',
          description: l.description || '',
          category: l.category || 'Beachfront',
          propertyType: l.propertyType || 'Entire home',
          location: {
            address: l.location?.address || '',
            city: l.location?.city || '',
            state: l.location?.state || '',
            country: l.location?.country || '',
            lat: l.location?.lat ?? 34.0522,
            lng: l.location?.lng ?? -118.2437,
          },
          pricePerNight: toINR(l.pricePerNight ?? 140),
          cleaningFee: toINR(l.cleaningFee ?? 18),
          maxGuests: l.maxGuests ?? 4,
          bedrooms: l.bedrooms ?? 2,
          beds: l.beds ?? 2,
          bathrooms: l.bathrooms ?? 1,
          amenities: l.amenities || [],
          images: l.images || [],
          distanceLabel: l.distanceLabel || '',
          availableDatesLabel: l.availableDatesLabel || 'Available now',
        });
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, user, navigate, showToast]);

  const setLoc = (field, value) => {
    setForm((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }));
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const addImage = () => {
    const url = imageDraft.trim();
    if (!url) return;
    if (!isValidHttpUrl(url)) {
      showToast('Image URL must start with http:// or https://', 'error');
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageDraft('');
  };

  const removeImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (form.images.length === 0) {
      showToast('Add at least one image URL.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        pricePerNight: Math.max(15, fromINR(form.pricePerNight)),
        cleaningFee: Math.max(0, fromINR(form.cleaningFee)),
        maxGuests: Number(form.maxGuests),
        bedrooms: Number(form.bedrooms),
        beds: Number(form.beds),
        bathrooms: Number(form.bathrooms),
        location: {
          ...form.location,
          lat: Number(form.location.lat) || 34.0522,
          lng: Number(form.location.lng) || -118.2437,
        },
      };

      if (isEdit) {
        await api.put(`/listings/${id}`, payload);
        showToast('Residence updated!');
        navigate(`/listings/${id}`);
      } else {
        const { data } = await api.post('/listings', payload);
        await refreshUser();
        showToast('Your residence is now live!');
        navigate(`/listings/${data.listing._id}`);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#FCFAF6] border border-[#D8CFC0] px-4 py-2.5 text-sm text-[#1E1D1A] focus:border-[#173A32] focus:outline-none';
  const labelClass = 'block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B665D] mb-1.5';

  return (
    <div className="min-h-screen bg-[#F6F2EA] flex flex-col">
      <Navbar compact />

      <main className="flex-1 max-w-[860px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/host"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#6B665D] hover:text-[#173A32] mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Host Studio
        </Link>

        <h1 className="font-display text-4xl font-medium text-[#173A32] mb-1">
          {isEdit ? 'Edit residence' : 'Publish a residence'}
        </h1>
        <p className="text-sm text-[#6B665D] mb-8">
          Craft a clear editorial listing with photography and amenities.
        </p>

        {loading ? (
          <div className="h-[500px] rounded-[24px] skeleton-shimmer" />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[26px] border border-[#E5DED2] p-6 sm:p-8 shadow-sm space-y-7"
          >
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#173A32]">Details</h2>
              <div>
                <label className={labelClass}>Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Sunlit Hillside Villa with Ocean Terrace" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Subtitle</label>
                <input type="text" value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} placeholder="Panoramic views, heated pool & chef kitchen" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Editorial description *</label>
                <textarea rows={4} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Describe light, architecture, neighborhood & experience..." className={inputClass} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Category</label>
                  <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className={inputClass}>
                    {LISTING_CATS.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Property style</label>
                  <select value={form.propertyType} onChange={(e) => setForm((p) => ({ ...p, propertyType: e.target.value }))} className={inputClass}>
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-6 border-t border-[#EFE9DD]">
              <h2 className="font-display text-xl font-semibold text-[#173A32]">Location</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>City *</label>
                  <input type="text" required value={form.location.city} onChange={(e) => setLoc('city', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>State / Region</label>
                  <input type="text" value={form.location.state} onChange={(e) => setLoc('state', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Country *</label>
                  <input type="text" required value={form.location.country} onChange={(e) => setLoc('country', e.target.value)} className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Address</label>
                  <input type="text" value={form.location.address} onChange={(e) => setLoc('address', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Latitude</label>
                  <input type="number" step="any" value={form.location.lat} onChange={(e) => setLoc('lat', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Longitude</label>
                  <input type="number" step="any" value={form.location.lng} onChange={(e) => setLoc('lng', e.target.value)} className={inputClass} />
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-6 border-t border-[#EFE9DD]">
              <h2 className="font-display text-xl font-semibold text-[#173A32]">Rates & capacity</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Nightly rate (₹) *</label>
                  <input type="number" required min={1275} value={form.pricePerNight} onChange={(e) => setForm((p) => ({ ...p, pricePerNight: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Cleaning fee (₹)</label>
                  <input type="number" min={0} value={form.cleaningFee} onChange={(e) => setForm((p) => ({ ...p, cleaningFee: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Max guests *</label>
                  <input type="number" required min={1} max={24} value={form.maxGuests} onChange={(e) => setForm((p) => ({ ...p, maxGuests: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Bedrooms</label>
                  <input type="number" min={0} value={form.bedrooms} onChange={(e) => setForm((p) => ({ ...p, bedrooms: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Beds</label>
                  <input type="number" min={1} value={form.beds} onChange={(e) => setForm((p) => ({ ...p, beds: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Bathrooms</label>
                  <input type="number" step="0.5" min={0.5} value={form.bathrooms} onChange={(e) => setForm((p) => ({ ...p, bathrooms: e.target.value }))} className={inputClass} />
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-6 border-t border-[#EFE9DD]">
              <h2 className="font-display text-xl font-semibold text-[#173A32]">Photography</h2>
              <div className="flex gap-2">
                <input type="url" value={imageDraft} onChange={(e) => setImageDraft(e.target.value)} placeholder="Paste image URL (https://images.unsplash.com/...)" className={`${inputClass} flex-1`} />
                <button type="button" onClick={addImage} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173A32] text-[#F6F2EA] text-sm font-semibold hover:bg-[#0F2822]">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {form.images.map((url, idx) => (
                  <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE3D5] group">
                    <img src={url} alt="" onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(idx)} className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-[#173A32]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 pt-6 border-t border-[#EFE9DD]">
              <h2 className="font-display text-xl font-semibold text-[#173A32]">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_AMENITIES.map((amenity) => {
                  const active = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        active
                          ? 'bg-[#C86D43] text-white border-[#C86D43]'
                          : 'bg-[#FCFAF6] border-[#E5DED2] text-[#1E1D1A] hover:border-[#173A32]'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="pt-6 border-t border-[#EFE9DD] flex items-center justify-end gap-3">
              <Link to="/host" className="px-5 py-3 rounded-xl border border-[#DFD6C7] text-sm font-semibold text-[#173A32] hover:bg-[#EFE9DD]">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#173A32] hover:bg-[#0F2822] text-[#F6F2EA] font-semibold px-7 py-3 rounded-xl text-sm shadow-sm transition disabled:opacity-60"
              >
                {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Publish residence'}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
