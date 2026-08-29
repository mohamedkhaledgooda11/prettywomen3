import React, { useState } from 'react';
import { PRODUCT_IMAGES } from '../data/constants';
import { Sparkles, ZoomIn, ChevronRight, ChevronLeft } from 'lucide-react';

export const ProductGallery: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const activeImage = PRODUCT_IMAGES[activeIndex];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % PRODUCT_IMAGES.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + PRODUCT_IMAGES.length) % PRODUCT_IMAGES.length);
  };

  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 border border-rose-100 shadow-sm">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-600" />
          <h2 className="text-sm sm:text-base font-extrabold text-stone-900">
            صور المنتج الحقيقية على الطبيعة
          </h2>
        </div>
        <span className="text-xs font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
          {activeIndex + 1} من {PRODUCT_IMAGES.length}
        </span>
      </div>

      {/* Main Image Frame */}
      <div className="relative aspect-square sm:aspect-[4/3] w-full rounded-xl overflow-hidden bg-stone-100 group border border-stone-200">
        <img
          src={activeImage.url}
          alt={activeImage.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Caption overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
          <p className="text-xs sm:text-sm font-bold">{activeImage.title}</p>
          <p className="text-[11px] text-stone-200 mt-0.5">{activeImage.caption}</p>
        </div>

        {/* Zoom trigger */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
          title="تكبير الصورة"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        {/* Carousel Prev/Next Buttons */}
        <button
          onClick={handlePrev}
          className="absolute top-1/2 -translate-y-1/2 right-2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-800 flex items-center justify-center shadow-md transition-all opacity-90 group-hover:opacity-100"
          aria-label="الصورة السابقة"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          onClick={handleNext}
          className="absolute top-1/2 -translate-y-1/2 left-2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-800 flex items-center justify-center shadow-md transition-all opacity-90 group-hover:opacity-100"
          aria-label="الصورة التالية"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Thumbnails row */}
      <div className="grid grid-cols-4 gap-2 mt-2.5">
        {PRODUCT_IMAGES.map((img, idx) => (
          <button
            key={img.id}
            onClick={() => setActiveIndex(idx)}
            className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
              idx === activeIndex
                ? 'border-rose-600 ring-2 ring-rose-300 shadow-sm'
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
          >
            <img
              src={img.url}
              alt={img.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center">
            <img
              src={activeImage.url}
              alt={activeImage.title}
              className="max-h-[80vh] w-auto rounded-xl object-contain shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <div className="text-white text-center mt-3">
              <p className="font-bold text-sm sm:text-base">{activeImage.title}</p>
              <p className="text-xs text-stone-300 mt-1">{activeImage.caption}</p>
              <p className="text-[11px] text-stone-400 mt-2">انقري في أي مكان للإغلاق</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
