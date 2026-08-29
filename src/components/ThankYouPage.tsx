import React, { useState } from 'react';
import { Order, StoreSettings } from '../types';
import {
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Truck,
  PhoneCall,
  Gift,
  Home
} from 'lucide-react';

interface ThankYouPageProps {
  order: Order | null;
  settings: StoreSettings;
  onReturnHome: () => void;
}

export const ThankYouPage: React.FC<ThankYouPageProps> = ({
  order,
  settings,
  onReturnHome
}) => {
  const [isCopied, setIsCopied] = useState(false);

  // Fallback if no order in state (e.g. refreshed page directly)
  const currentOrder: Order = order || {
    id: 'ORDER-882194',
    createdAtFormatted: 'الآن',
    createdAtTimestamp: Date.now(),
    customerName: 'عميلتنا العزيزة',
    phone1: '01000000000',
    governorate: 'القاهرة',
    address: 'العنوان المسجل',
    productName: 'فاونديشن مونايا (Monaya Mattifying Second Skin)',
    quantity: 2,
    shades: ['1 - فاتح', '2 - وسط'],
    giftChoice: 'كحل أسود كاجال ضد الماء',
    productPrice: 460,
    shippingCost: 0,
    totalAmount: 460,
    status: 'جديد'
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentOrder.id);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const whatsappMessage = encodeURIComponent(
    `مرحباً، قمت بطلب فاونديشن مونايا الآن عبر الموقع!\n` +
    `كود الطلب: ${currentOrder.id}\n` +
    `الاسم: ${currentOrder.customerName}\n` +
    `الكمية: ${currentOrder.quantity} قطع\n` +
    `الإجمالي: ${currentOrder.totalAmount} ج.م\n` +
    `أود تأكيد طلبي وموعد الشحن والتسليم.`
  );

  const whatsappUrl = `https://wa.me/2${settings.storePhone1.replace(/^0+/, '')}?text=${whatsappMessage}`;

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-3 sm:p-6">
      <div className="max-w-xl w-full bg-white rounded-3xl border-2 border-emerald-300 shadow-xl overflow-hidden">
        
        {/* Top Celebration Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg ring-4 ring-white/30 animate-bounce">
            <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
          </div>

          <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-2 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            تم تسجيل طلبك بنجاح!
          </span>

          <h1 className="text-xl sm:text-2xl font-black font-['Cairo']">
            شكراً لثقتك في متجر {settings.storeName || 'prettywoman3'}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-md mx-auto">
            سيقوم فريق خدمة العملاء بالتواصل معكِ هاتفياً أو عبر الواتساب لتأكيد موعد التسليم
          </p>
        </div>

        {/* Order Invoice Content */}
        <div className="p-4 sm:p-6 space-y-4">
          
          {/* Order Code Box */}
          <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
            <div>
              <span className="text-[11px] text-stone-500 font-bold block">كود الطلب للمتابعة:</span>
              <span className="text-base sm:text-lg font-black text-rose-600 font-mono tracking-wider">
                {currentOrder.id}
              </span>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الكود</span>
                </>
              )}
            </button>
          </div>

          {/* Details Breakdown */}
          <div className="bg-stone-50/70 rounded-2xl p-4 border border-stone-200/90 space-y-2.5 text-xs sm:text-sm">
            <h3 className="font-extrabold text-stone-900 pb-2 border-b border-stone-200 flex items-center justify-between">
              <span>تفاصيل الفاتورة:</span>
              <span className="text-xs text-stone-500 font-normal">{currentOrder.createdAtFormatted}</span>
            </h3>

            <div className="flex justify-between text-stone-700">
              <span>اسم المستلم:</span>
              <span className="font-bold text-stone-900">{currentOrder.customerName}</span>
            </div>

            <div className="flex justify-between text-stone-700">
              <span>رقم الهاتف:</span>
              <span className="font-mono font-bold text-stone-900" dir="ltr">
                {currentOrder.phone1}
              </span>
            </div>

            <div className="flex justify-between text-stone-700">
              <span>المحافظة والعنوان:</span>
              <span className="font-bold text-stone-900 text-left max-w-[240px]">
                {currentOrder.governorate} - {currentOrder.address}
              </span>
            </div>

            <div className="flex justify-between text-stone-700">
              <span>المنتج والكمية:</span>
              <span className="font-bold text-stone-900">
                فاونديشن مونايا ({currentOrder.quantity} قطع)
              </span>
            </div>

            <div className="flex justify-between text-stone-700">
              <span>الدرجات المختارة:</span>
              <span className="font-bold text-stone-900">
                {Array.isArray(currentOrder.shades) ? currentOrder.shades.join(' ، ') : currentOrder.shades}
              </span>
            </div>

            <div className="flex justify-between text-emerald-800 bg-emerald-50/70 p-2 rounded-lg border border-emerald-200">
              <span className="flex items-center gap-1 font-extrabold">
                <Gift className="w-3.5 h-3.5 text-emerald-600" />
                الهدية المجانية:
              </span>
              <span className="font-bold">{currentOrder.giftChoice} (مجاناً)</span>
            </div>

            <div className="flex justify-between text-stone-700 pt-2 border-t border-stone-200">
              <span>سعر المنتج:</span>
              <span className="font-bold">{currentOrder.productPrice} ج.م</span>
            </div>

            <div className="flex justify-between items-center text-stone-700">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-stone-500" />
                مصاريف الشحن والتوصيل:
              </span>
              {currentOrder.shippingCost === 0 ? (
                <span className="text-emerald-700 font-extrabold bg-emerald-100 px-2 py-0.5 rounded text-xs">
                  مجاناً 🚀
                </span>
              ) : (
                <span className="font-bold">{currentOrder.shippingCost} ج.م</span>
              )}
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-stone-300 font-black text-stone-900 text-sm sm:text-base">
              <span>المجموع الكلي المستحق عند الاستلام:</span>
              <span className="text-rose-600 font-mono text-xl">{currentOrder.totalAmount} ج.م</span>
            </div>
          </div>

          {/* Direct WhatsApp Confirmation Button */}
          <div className="pt-2 flex flex-col gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white text-emerald-600" />
              <span>تأكيد واستفسار عن طلبي عبر الواتساب</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${settings.storePhone1}`}
                className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-stone-300"
              >
                <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                <span>الاتصال بخدمة العملاء</span>
              </a>

              <button
                onClick={onReturnHome}
                className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-rose-200 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>العودة للمتجر</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
