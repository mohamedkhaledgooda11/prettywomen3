import React from 'react';
import { ShieldCheck, Truck, RotateCcw, Sparkles } from 'lucide-react';
import { StoreSettings } from '../types';

interface FooterProps {
  settings: StoreSettings;
  onNavigateToDashboard: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigateToDashboard }) => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-10 pb-20 sm:pb-12 border-t border-stone-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Features Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-8 border-b border-stone-800 text-center sm:text-right">
          <div className="flex items-center gap-3 justify-center sm:justify-start">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">توصيل سريع لجميع المحافظات</h4>
              <p className="text-xs text-stone-400 mt-0.5">شحن مجاني عند طلب قطعتين أو 3 قطع</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center sm:justify-start">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">الدفع عند الاستلام بعد المعاينة</h4>
              <p className="text-xs text-stone-400 mt-0.5">افحصي طلبك وتأكدي من الدرجات والهدية</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center sm:justify-start">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">ضمان الرضا والاستبدال</h4>
              <p className="text-xs text-stone-400 mt-0.5">منتج أصلي 100% مستورد ومضمون الجودة</p>
            </div>
          </div>
        </div>

        {/* Brand & Copy */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-rose-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-stone-200 text-sm">
              {settings.storeName || 'prettywoman3'}
            </span>
            <span>— متجر الجمال والعناية بالمرأة</span>
          </div>

          <p className="text-center">
            جميع الحقوق محفوظة © {new Date().getFullYear()} {settings.storeName || 'prettywoman3'}
          </p>

          <button
            onClick={onNavigateToDashboard}
            className="text-stone-400 hover:text-rose-400 transition-colors font-mono"
          >
            [لوحة الإدارة]
          </button>
        </div>

      </div>
    </footer>
  );
};
