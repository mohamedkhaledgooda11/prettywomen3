import React, { useState } from 'react';
import { SHADES, SHADES_IMAGE_URL } from '../data/constants';
import { Sparkles, Check, ZoomIn } from 'lucide-react';

interface ShadesSelectorProps {
  quantity: number;
  selectedShades: string[];
  onChangeShades: (shades: string[]) => void;
}

export const ShadesSelector: React.FC<ShadesSelectorProps> = ({
  quantity,
  selectedShades,
  onChangeShades
}) => {
  const [showSwatchModal, setShowSwatchModal] = useState(false);

  // Update specific piece shade
  const handleSelectShadeForPiece = (pieceIndex: number, shadeName: string) => {
    const updated = [...selectedShades];
    updated[pieceIndex] = shadeName;
    onChangeShades(updated);
  };

  // Apply single shade to all pieces
  const handleApplyToAll = (shadeName: string) => {
    const updated = Array(quantity).fill(shadeName);
    onChangeShades(updated);
  };

  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 border border-rose-100 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-600" />
          <h3 className="text-sm sm:text-base font-extrabold text-stone-900">
            اختاري درجات الفاونديشن ({quantity} {quantity === 1 ? 'عبوة' : 'عبوات'})
          </h3>
        </div>
        
        {/* Button to view real swatches on skin */}
        <button
          type="button"
          onClick={() => setShowSwatchModal(true)}
          className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2 py-1 rounded-lg transition-colors cursor-pointer"
        >
          <ZoomIn className="w-3 h-3" />
          <span>عرض الدرجات على اليد</span>
        </button>
      </div>

      <p className="text-xs text-stone-700 mb-3">
        متوفر 3 درجات طبيعية تناسب جميع ألوان البشرة المصرية والعربية:
      </p>

      {/* Swatch Mini Preview Bar */}
      <div
        onClick={() => setShowSwatchModal(true)}
        className="relative mb-3.5 rounded-xl overflow-hidden border border-rose-200 cursor-pointer group shadow-2xs"
      >
        <img
          src={SHADES_IMAGE_URL}
          alt="درجات فاونديشن مونايا على اليد (1 فاتح - 2 وسط - 3 خمري)"
          className="w-full h-24 sm:h-28 object-cover object-center group-hover:scale-102 transition-transform duration-300"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <span className="bg-white/90 backdrop-blur-xs text-stone-900 text-xs font-extrabold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
            <ZoomIn className="w-3.5 h-3.5 text-rose-600" />
            انقري لرؤية الدرجات الثلاثة بالتكبير
          </span>
        </div>
      </div>

      {/* Pieces Selection */}
      <div className="space-y-3">
        {Array.from({ length: quantity }).map((_, pieceIndex) => {
          const currentShade = selectedShades[pieceIndex] || SHADES[0].name;

          return (
            <div
              key={pieceIndex}
              className="p-2.5 sm:p-3 rounded-xl bg-stone-50 border border-stone-200/80"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs sm:text-sm font-extrabold text-stone-800 flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] font-mono font-bold">
                    {pieceIndex + 1}
                  </span>
                  درجة العبوة {quantity > 1 ? `رقم ${pieceIndex + 1}` : ''}:
                </span>
                <span className="text-xs font-bold text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded-md">
                  المختارة: {currentShade}
                </span>
              </div>

              {/* Shade Options Buttons 1, 2, 3 */}
              <div className="grid grid-cols-3 gap-2">
                {SHADES.map((shade) => {
                  const isSelected = currentShade === shade.name;

                  return (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => handleSelectShadeForPiece(pieceIndex, shade.name)}
                      className={`relative p-2 rounded-xl text-center border-2 transition-all flex flex-col items-center justify-between gap-1 cursor-pointer ${
                        isSelected
                          ? 'border-rose-600 bg-white ring-2 ring-rose-200 shadow-xs'
                          : 'border-stone-200 bg-white hover:border-rose-300'
                      }`}
                    >
                      {/* Color Circle Swatch */}
                      <div className="relative">
                        <div
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-stone-300 shadow-inner"
                          style={{ backgroundColor: shade.hex }}
                        />
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full flex items-center justify-center shadow-xs">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      {/* Shade Title */}
                      <div className="mt-0.5">
                        <span className="text-xs font-black text-stone-900 block leading-tight">
                          درجة {shade.id}
                        </span>
                        <span className="text-[11px] font-bold text-stone-700 block">
                          {shade.id === '1' ? 'فاتح' : shade.id === '2' ? 'وسط' : 'خمري'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick apply for multi-piece */}
      {quantity > 1 && (
        <div className="mt-2.5 pt-2 border-t border-stone-200 flex items-center justify-between text-xs text-stone-700">
          <span>اختيار سريع لجميع القطع:</span>
          <div className="flex gap-1.5">
            {SHADES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleApplyToAll(s.name)}
                className="px-2 py-0.5 text-[11px] font-bold bg-stone-100 hover:bg-rose-50 hover:text-rose-600 rounded-md border border-stone-200 transition-colors cursor-pointer"
              >
                الكل درجة {s.id} ({s.id === '1' ? 'فاتح' : s.id === '2' ? 'وسط' : 'خمري'})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Swatch Image Lightbox Modal */}
      {showSwatchModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowSwatchModal(false)}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between mb-3 border-b border-stone-200 pb-2">
              <h3 className="font-black text-stone-900 text-sm sm:text-base">
                مقارنة درجات فاونديشن مونايا على الطبيعة 📸
              </h3>
              <button
                type="button"
                onClick={() => setShowSwatchModal(false)}
                className="text-xs font-bold text-stone-500 bg-stone-100 hover:bg-stone-200 px-2 py-1 rounded-md"
              >
                إغلاق ✕
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-stone-200">
              <img
                src={SHADES_IMAGE_URL}
                alt="درجات فاونديشن مونايا 1 فاتح - 2 وسط - 3 خمري"
                className="w-full h-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
              <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-extrabold text-stone-900 block">درجة 1: فاتح</span>
                <span className="text-[11px] text-stone-700">للبشرة الفاتحة والبيضاء</span>
              </div>
              <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-extrabold text-stone-900 block">درجة 2: وسط</span>
                <span className="text-[11px] text-stone-700">للبشرة الحنطية والقمحية</span>
              </div>
              <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-extrabold text-stone-900 block">درجة 3: خمري</span>
                <span className="text-[11px] text-stone-700">للبشرة الخمرية والسمراء</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSwatchModal(false)}
              className="w-full mt-3 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
            >
              تم، اختار درجتي الآن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
