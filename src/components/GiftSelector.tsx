import React from 'react';
import { Gift, Check } from 'lucide-react';
import { GIFTS } from '../data/constants';

interface GiftSelectorProps {
  selectedGift: string;
  onSelectGift: (giftName: string) => void;
}

export const GiftSelector: React.FC<GiftSelectorProps> = ({
  selectedGift,
  onSelectGift
}) => {
  return (
    <div className="bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 rounded-2xl p-3 sm:p-4 border-2 border-emerald-300 shadow-sm relative overflow-hidden">
      {/* Decorative background flare */}
      <div className="absolute -top-6 -left-6 w-20 h-20 bg-emerald-300/20 rounded-full blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-emerald-950">
              اختاري هديتك المجانية مع طلبك 🎁
            </h3>
            <p className="text-[11px] text-emerald-700 font-medium">
              هدية واحدة مجانية 100% من اختيارك (كحل أو آيلاينر)
            </p>
          </div>
        </div>
        <span className="text-xs font-black text-white bg-emerald-600 px-2.5 py-1 rounded-full shadow-xs">
          مجاناً 100%
        </span>
      </div>

      {/* 2 Gift Choices Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        {GIFTS.map((gift) => {
          const isSelected = selectedGift === gift.name;

          return (
            <div
              key={gift.id}
              onClick={() => onSelectGift(gift.name)}
              className={`relative p-3 rounded-xl border-2 transition-all cursor-pointer flex gap-3 items-center ${
                isSelected
                  ? 'border-emerald-600 bg-white ring-2 ring-emerald-300 shadow-sm'
                  : 'border-emerald-200/80 bg-white/80 hover:border-emerald-400 hover:bg-white'
              }`}
            >
              {/* Product Thumbnail */}
              <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-lg overflow-hidden shrink-0 border border-emerald-100 bg-stone-100">
                <img
                  src={gift.image}
                  alt={gift.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <span className="absolute bottom-0 inset-x-0 bg-emerald-700/85 text-white text-[9px] font-bold text-center py-0.5">
                  هدية
                </span>
              </div>

              {/* Gift Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-xs sm:text-sm font-extrabold text-stone-900 truncate">
                    {gift.name}
                  </h4>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-stone-700 mt-1 leading-snug">
                  {gift.description}
                </p>

                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    السعر: 0 ج.م بدلاً من 80 ج.م
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
