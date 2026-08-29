import React, { useState, useEffect } from 'react';
import { MessageCircle, ShoppingBag, ArrowUp } from 'lucide-react';
import { StoreSettings } from '../types';

interface FloatingWidgetsProps {
  settings: StoreSettings;
  activePrice: number;
  activeQuantity: number;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({
  settings,
  activePrice,
  activeQuantity
}) => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToOrder = () => {
    const el = document.getElementById('order-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappMessage = encodeURIComponent(
    `مرحباً متجر ${settings.storeName || 'prettywoman3'}، أريد الاستفسار عن عرض فاونديشن مونايا (Monaya Foundation) والهدية المجانية.`
  );
  const whatsappUrl = `https://wa.me/2${settings.storePhone1.replace(/^0+/, '')}?text=${whatsappMessage}`;

  return (
    <>
      {/* Floating Action Buttons Container */}
      <div className="fixed bottom-18 sm:bottom-6 left-4 z-40 flex flex-col gap-2.5 items-start pointer-events-auto">
        {/* Scroll to Top */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-md border border-stone-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title="الرجوع للأعلى"
            aria-label="الرجوع للأعلى"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        {/* Floating WhatsApp Widget */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-full shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="تحدثي معنا عبر واتساب"
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5 fill-white text-emerald-600" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 rounded-full animate-ping" />
          </div>
          <span className="text-xs font-bold hidden sm:inline">
            خدمة العملاء واتساب
          </span>
        </a>
      </div>

      {/* Sticky Bottom Order Bar (Mobile-First High Converting) */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-rose-200 px-3 py-2.5 shadow-lg sm:hidden flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] text-stone-500 font-bold">
            العرض المختار ({activeQuantity} {activeQuantity === 1 ? 'قطعة' : 'قطع'}):
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black text-rose-600 font-mono">
              {activePrice}
            </span>
            <span className="text-[11px] font-bold text-stone-700">ج.م</span>
            {activeQuantity >= 2 && (
              <span className="text-[9px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded mr-1">
                شحن مجاني
              </span>
            )}
          </div>
        </div>

        <button
          onClick={scrollToOrder}
          className="flex-1 max-w-[200px] py-2.5 px-4 bg-gradient-to-r from-rose-600 to-pink-600 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md shadow-rose-200 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>اطلبي الآن 🚚</span>
        </button>
      </div>
    </>
  );
};
