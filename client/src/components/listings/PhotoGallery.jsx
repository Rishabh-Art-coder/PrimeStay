import { useState } from 'react';
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { FALLBACK_IMAGE } from '../../utils/format';

export default function PhotoGallery({ images = [], title = '' }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const safeImages = images.length ? images : [FALLBACK_IMAGE];

  const prev = () => setActiveIdx((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const next = () => setActiveIdx((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  return (
    <>
      {/* Original Architectural Feature Frame + Thumbnail Filmstrip (not Airbnb's 5-box mosaic) */}
      <div className="space-y-3">
        <div className="relative h-[340px] sm:h-[440px] lg:h-[520px] rounded-[26px] overflow-hidden bg-[#EAE3D5] border border-[#E5DED2] group">
          <img
            src={safeImages[activeIdx]}
            alt={`${title} view ${activeIdx + 1}`}
            referrerPolicy="no-referrer"
            onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
            className="w-full h-full object-cover transition duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#F6F2EA]/90 hover:bg-white text-[#173A32] flex items-center justify-center shadow-lg transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#F6F2EA]/90 hover:bg-white text-[#173A32] flex items-center justify-center shadow-lg transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="absolute bottom-4 left-5 text-xs font-semibold tracking-wider uppercase text-white/95 bg-[#173A32]/75 backdrop-blur-sm px-3 py-1.5 rounded-lg">
            Photo {activeIdx + 1} of {safeImages.length}
          </div>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute bottom-4 right-5 bg-[#F6F2EA] hover:bg-white text-[#173A32] text-xs font-bold px-3.5 py-2 rounded-xl shadow-md inline-flex items-center gap-2 transition"
          >
            <Expand className="w-3.5 h-3.5" />
            Full gallery
          </button>
        </div>

        {/* Thumbnail Filmstrip */}
        {safeImages.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {safeImages.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`relative w-28 sm:w-36 h-20 sm:h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition ${
                  i === activeIdx
                    ? 'border-[#173A32] ring-2 ring-[#C86D43]/40'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[1150] bg-[#0F2822]/96 flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex items-center justify-between text-[#F6F2EA]">
            <span className="font-display italic text-lg">{title}</span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm transition"
            >
              <X className="w-4 h-4" /> Close
            </button>
          </div>
          <div
            className="flex-1 flex items-center justify-center relative my-4"
            onClick={(e) => e.stopPropagation()}
          >
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={prev}
                className="absolute left-3 w-11 h-11 rounded-xl bg-[#F6F2EA] text-[#173A32] flex items-center justify-center shadow-lg"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src={safeImages[activeIdx]}
              alt=""
              referrerPolicy="no-referrer"
              onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
              className="max-h-[78vh] max-w-full rounded-2xl object-contain"
            />
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={next}
                className="absolute right-3 w-11 h-11 rounded-xl bg-[#F6F2EA] text-[#173A32] flex items-center justify-center shadow-lg"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
          <p className="text-center text-xs text-[#F6F2EA]/70">
            {activeIdx + 1} / {safeImages.length}
          </p>
        </div>
      )}
    </>
  );
}
