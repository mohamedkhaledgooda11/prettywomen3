import React from 'react';
import { PACKAGES } from '../data/constants';
import { PackageOffer } from '../types';
import { Sparkles, Check, Truck, Zap } from 'lucide-react';

interface PackageSelectorProps {
  selectedQuantity: number;
  onSelectPackage: (pkg: PackageOffer) => void;
}

export const PackageSelector: React.FC<PackageSelectorProps> = ({
  selectedQuantity,
  onSelectPackage
}) => {
  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 border border-rose-100 shadow-sm">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
          <h3 className="text-sm sm:text-base font-extrabold text-stone-900">
            اختاري باقة العرض الأنسب لكِ
          </h3>
        </div>
        <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
          خصومات حصرية اليوم
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
        {PACKAGES.map((pkg) => {
          const isSelected = selectedQuantity === pkg.quantity;

          return (
            <div
              key={pkg.id}
              onClick={() => onSelectPackage(pkg)}
              className={`relative rounded-xl p-3 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-rose-600 bg-rose-50/40 ring-2 ring-rose-300 shadow-sm'
                  : 'border-stone-200 hover:border-rose-300 bg-white'
              }`}
            >
              {/* Badge for Popular or Best Savings */}
              {pkg.badge && (
                <div className="absolute -top-2.5 right-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                  {pkg.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-extrabold text-sm sm:text-base text-stone-900">
                    {pkg.title}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      isSelected
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>

                <p className="text-[11px] text-stone-500 mb-2 leading-tight">
                  {pkg.subtitle}
                </p>

                {/* Price Display */}
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-xl sm:text-2xl font-black text-rose-600 font-['Cairo']">
                    {pkg.price}
                  </span>
                  <span className="text-xs font-bold text-stone-600">جنيه مصري</span>
                </div>

                {/* Shipping info */}
                <div className="flex items-center gap-1.5 text-xs font-bold mt-1">
                  <Truck className="w-3.5 h-3.5 text-stone-500" />
                  {pkg.shipping === 0 ? (
                    <span className="text-emerald-700 font-extrabold bg-emerald-100/70 px-1.5 py-0.5 rounded text-[11px]">
                      شحن مجاني بالكامل 🚀
                    </span>
                  ) : (
                    <span className="text-stone-600 text-[11px]">
                      + {pkg.shipping} ج.م مصاريف الشحن
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Savings line */}
              {pkg.savingsText && (
                <div className="mt-2.5 pt-1.5 border-t border-stone-200/80 text-[11px] text-stone-600 font-medium">
                  {pkg.savingsText}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
