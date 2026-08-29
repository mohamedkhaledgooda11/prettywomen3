import React, { useState } from 'react';
import { EGYPT_GOVERNORATES } from '../data/constants';
import { Order } from '../types';
import { submitOrder } from '../utils/storage';
import {
  ShoppingBag,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Gift,
  Sparkles,
  MapPin,
  Phone,
  User,
  FileText
} from 'lucide-react';

interface OrderFormProps {
  quantity: number;
  productPrice: number;
  shippingCost: number;
  selectedShades: string[];
  selectedGift: string;
  onOrderSuccess: (order: Order) => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({
  quantity,
  productPrice,
  shippingCost,
  selectedShades,
  selectedGift,
  onOrderSuccess
}) => {
  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalAmount = productPrice + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!customerName.trim() || customerName.trim().length < 3) {
      setErrorMessage('يرجى كتابة اسمك الكامل (الاسم الثنائي أو الثلاثي)');
      return;
    }

    const cleanPhone1 = phone1.trim().replace(/\s+/g, '');
    if (!cleanPhone1 || cleanPhone1.length < 11) {
      setErrorMessage('يرجى إدخال رقم هاتف صحيح مكون من 11 رقماً (مثال: 01012345678)');
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(cleanPhone1)) {
      setErrorMessage('يرجى التأكد من كتابة رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015');
      return;
    }

    if (!governorate) {
      setErrorMessage('يرجى اختيار المحافظة لتحديد مسار التوصيل');
      return;
    }

    if (!address.trim() || address.trim().length < 5) {
      setErrorMessage('يرجى كتابة العنوان بالتفصيل (المنطقة، اسم الشارع، رقم العقار)');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitOrder({
        customerName: customerName.trim(),
        phone1: cleanPhone1,
        phone2: phone2.trim() || undefined,
        governorate,
        address: address.trim(),
        productName: 'فاونديشن مونايا (Monaya Mattifying Second Skin)',
        quantity,
        shades: selectedShades,
        giftChoice: selectedGift,
        productPrice,
        shippingCost,
        totalAmount,
        notes: notes.trim() || undefined
      });

      if (result.success) {
        onOrderSuccess(result.order);
      } else {
        setErrorMessage(result.error || 'حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('حدث خطأ في الاتصال، يرجى المحاولة أو التواصل معنا عبر الواتساب مباشرة');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="order-section" className="bg-white rounded-2xl border-2 border-rose-200 shadow-lg overflow-hidden">
      {/* Form Top Banner */}
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white p-3.5 sm:p-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <ShoppingBag className="w-5 h-5" />
          <h3 className="text-base sm:text-lg font-black font-['Cairo']">
            استمارة تسجيل الطلب السريع
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-rose-100 font-medium">
          الدفع عند الاستلام بعد المعاينة وفحص المنتج أمام مندوب الشحن 👌🏻
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 space-y-4">
        
        {/* Error Alert Box */}
        {errorMessage && (
          <div className="bg-rose-50 border-r-4 border-rose-600 p-3 rounded-lg flex items-start gap-2.5 text-rose-800 text-xs sm:text-sm font-bold">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Order Summary Recap Card */}
        <div className="bg-stone-50 rounded-xl p-3 sm:p-4 border border-stone-200/90 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 text-xs sm:text-sm">
            <span className="font-extrabold text-stone-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-rose-600" />
              ملخص طلبك:
            </span>
            <span className="font-bold text-rose-600">
              {quantity} {quantity === 1 ? 'عبوة فاونديشن' : 'عبوات فاونديشن'}
            </span>
          </div>

          {/* Chosen Shades */}
          <div className="text-xs text-stone-700 flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-stone-900">الدرجات المختارة:</span>
            {selectedShades.map((s, idx) => (
              <span
                key={idx}
                className="bg-white border border-stone-200 px-2 py-0.5 rounded text-[11px] font-bold text-stone-800"
              >
                {quantity > 1 ? `القطعة ${idx + 1}: ` : ''}
                {s}
              </span>
            ))}
          </div>

          {/* Chosen Gift */}
          <div className="text-xs text-emerald-800 flex items-center gap-1.5 bg-emerald-50/80 p-2 rounded-lg border border-emerald-200">
            <Gift className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-extrabold">الهدية المجانية:</span>
            <span className="font-bold">{selectedGift}</span>
            <span className="mr-auto text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
              مجاناً
            </span>
          </div>

          {/* Financial Breakdown */}
          <div className="pt-2 border-t border-stone-200 space-y-1 text-xs sm:text-sm">
            <div className="flex justify-between text-stone-600">
              <span>سعر المنتج ({quantity} قطع):</span>
              <span className="font-bold">{productPrice} ج.م</span>
            </div>

            <div className="flex justify-between items-center text-stone-600">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-stone-500" />
                مصاريف الشحن:
              </span>
              {shippingCost === 0 ? (
                <span className="text-emerald-700 font-extrabold bg-emerald-100/80 px-2 py-0.5 rounded text-xs">
                  مجاناً بالكامل 🎉
                </span>
              ) : (
                <span className="font-bold">{shippingCost} ج.م</span>
              )}
            </div>

            <div className="flex justify-between items-center pt-1.5 border-t border-stone-300 font-black text-stone-900 text-base sm:text-lg">
              <span>المجموع الكلي المطلوب:</span>
              <span className="text-rose-600 font-mono text-xl">{totalAmount} ج.م</span>
            </div>
          </div>
        </div>

        {/* Inputs Fields */}
        <div className="space-y-3">
          {/* Customer Name */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
              الاسم الكامل <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="اكتبي اسمك بالكامل (مثال: سارة محمد أحمد)"
                className="w-full pl-3 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 placeholder:text-stone-400 bg-stone-50/50 focus:bg-white"
              />
              <User className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Phones Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Primary Phone */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
                رقم الموبايل الأساسي <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  dir="ltr"
                  maxLength={11}
                  value={phone1}
                  onChange={(e) => setPhone1(e.target.value)}
                  placeholder="01012345678"
                  className="w-full pl-3 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 placeholder:text-stone-400 bg-stone-50/50 focus:bg-white font-mono text-right"
                />
                <Phone className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
              <span className="text-[10px] text-stone-500 mt-0.5 block">
                ضروري لتأكيد الطلب وتحديد موعد الاستلام
              </span>
            </div>

            {/* Backup Phone */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
                رقم هاتف إضافي / واتساب <span className="text-stone-400 text-xs font-normal">(اختياري)</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  dir="ltr"
                  maxLength={11}
                  value={phone2}
                  onChange={(e) => setPhone2(e.target.value)}
                  placeholder="01187654321"
                  className="w-full pl-3 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 placeholder:text-stone-400 bg-stone-50/50 focus:bg-white font-mono text-right"
                />
                <Phone className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Governorate */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
              المحافظة <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full pl-3 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 bg-stone-50/50 focus:bg-white appearance-none cursor-pointer"
              >
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Detailed Address */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
              العنوان بالتفصيل <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="اسم المنطقة، اسم الشارع، رقم العمارة، رقم الشقة أو علامة مميزة بجوارك"
              className="w-full p-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 placeholder:text-stone-400 bg-stone-50/50 focus:bg-white leading-relaxed resize-none"
            />
          </div>

          {/* Delivery Notes */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-1">
              ملاحظات للمندوب <span className="text-stone-400 text-xs font-normal">(اختياري)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: يرجى التوصيل بعد العصر أو الاتصال قبل الوصول"
                className="w-full pl-3 pr-9 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-stone-900 placeholder:text-stone-400 bg-stone-50/50 focus:bg-white"
              />
              <FileText className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Big Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3.5 px-6 rounded-xl font-black text-base sm:text-lg text-white shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isSubmitting
                ? 'bg-rose-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.99] shadow-emerald-200'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري تسجيل طلبك في النظام...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>تأكيد الطلب الآن (الدفع عند الاستلام) 🚚</span>
              </>
            )}
          </button>
        </div>

        {/* Security & Guarantee footer */}
        <div className="flex items-center justify-center gap-3 pt-2 text-[11px] text-stone-500 font-medium text-center">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            بياناتك مشفرة ومحمية 100%
          </span>
          <span>•</span>
          <span>ضمان فحص المنتج قبل الدفع</span>
        </div>

      </form>
    </div>
  );
};
