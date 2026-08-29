import React from 'react';
import { Sparkles, PhoneCall, ShieldCheck, Truck, Lock } from 'lucide-react';
import { StoreSettings } from '../types';

interface HeaderProps {
  settings: StoreSettings;
  onNavigateToDashboard: () => void;
}

export const Header: React.FC<HeaderProps> = ({ settings, onNavigateToDashboard }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rose-100 shadow-xs">
      {/* Top promotional announcement ticker */}
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white text-xs sm:text-sm font-semibold py-1.5 px-3 text-center flex items-center justify-center gap-2">
        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] bg-white/20 text-white font-bold animate-pulse">
          عرض خاص 🔥
        </span>
        <span>
          شحن مجاني عند طلب قطعتين أو 3 قطع + اختاري هديتك المجانية (كحل أو ايلاينر) 🎁
        </span>
      </div>

      {/* Main navigation header */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-rose-500 to-pink-400 flex items-center justify-center text-white shadow-md shadow-rose-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-stone-900 font-['Cairo']">
                pretty<span className="text-rose-600">woman</span><span className="text-amber-500 text-lg">3</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                أصلي 100%
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-stone-700 font-medium -mt-1">
              الوكيل الحصري لفاونديشن مونايا (Monaya Foundation)
            </p>
          </div>
        </div>

        {/* Action icons & links */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* WhatsApp / Phone hotline */}
          <a
            href={`tel:${settings.storePhone1}`}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors border border-stone-200"
            title="اتصلي بنا"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden md:inline font-mono">{settings.storePhone1}</span>
            <span className="md:hidden">اتصال</span>
          </a>

          {/* Quick Order CTA */}
          <button
            onClick={() => {
              const el = document.getElementById('order-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 rounded-lg shadow-sm shadow-rose-200 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>اطلبي الآن</span>
          </button>

          {/* Dashboard link */}
          <button
            onClick={onNavigateToDashboard}
            className="p-2 text-stone-700 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
            title="لوحة التحكم (للإدارة)"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
