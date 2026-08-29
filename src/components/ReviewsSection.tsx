import React, { useState } from 'react';
import { REVIEWS_IMAGE_URL } from '../data/constants';
import { Star, CheckCircle, MessageSquareHeart, ZoomIn } from 'lucide-react';

export const ReviewsSection: React.FC = () => {
  const [showImageModal, setShowImageModal] = useState(false);

  const testimonials = [
    {
      name: 'هبة عبد العزيز',
      city: 'القاهرة',
      rating: 5,
      date: 'منذ يومين',
      package: 'عرض قطعتين (درجة 1 ودرجة 2) + كحل كاجال',
      comment:
        'الفاونديشن بجد يجنن! خفيف جداً على البشرة ومش بيجير خالص، أول مرة ألاقي فاونديشن يغطي آثار الحبوب كده ومن غير ما أحس إني حاطة ماسك تقيل. والهدية الكحل سواده فحم وثابت جداً تسلم إيديكم.'
    },
    {
      name: 'ريهام سمير',
      city: 'الإسكندرية',
      rating: 5,
      date: 'منذ 3 أيام',
      package: 'عرض 3 قطع + آيلاينر سائل',
      comment:
        'طلبت 3 قطع ليا ولمامتي وأختي.. كلنا عجبنا جداً! ماما بشرتها جافة وأنا بشرتي دهنية وما شاء الله ظبط معانا إحنا الاتنين وملمسه مطفي طبيعي كأنه بشرتك بجد. شكراً على التوصيل السريع.'
    },
    {
      name: 'ميار الشربيني',
      city: 'المنصورة',
      rating: 5,
      date: 'منذ 4 أيام',
      package: 'قطعة واحدة (درجة 2 وسط)',
      comment:
        'درجة 2 وسط كانت مظبوطة بالملي على وشي، الدمج بتاعه سهل وسريع جداً، قعدت بيه يوم كامل في الشغل ورجعت وهو ثابت ممسحش ولا اتأكسد. بجد شكراً على الأمانة ومندوب التوصيل كان محترم جداً.'
    }
  ];

  return (
    <section className="bg-white rounded-2xl p-4 sm:p-6 border border-rose-100 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <MessageSquareHeart className="w-5 h-5 text-rose-600" />
            <h2 className="text-base sm:text-lg font-black text-stone-900">
              آراء وتجارب عميلاتنا الحقيقية
            </h2>
          </div>
          <p className="text-xs text-stone-700 mt-0.5">
            أكثر من 4,850 سيدة وفتاة جربوا فاونديشن مونايا وشاركوا تجاربهم
          </p>
        </div>

        {/* Overall Rating Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="text-xs font-black text-stone-900">4.9 / 5</span>
          <span className="text-[10px] text-stone-700">(تقييم ممتاز)</span>
        </div>
      </div>

      {/* Real Customer Screenshot Showcase */}
      <div className="bg-stone-50 rounded-xl p-3 sm:p-4 border border-stone-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs sm:text-sm font-bold text-stone-800 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            سكرين شوت لرسائل الواتساب مع العميلات:
          </span>
          <button
            onClick={() => setShowImageModal(true)}
            className="text-[11px] font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <ZoomIn className="w-3 h-3" />
            <span>تكبير الصورة</span>
          </button>
        </div>

        <div
          onClick={() => setShowImageModal(true)}
          className="relative rounded-xl overflow-hidden border border-stone-300 max-h-[300px] sm:max-h-[360px] bg-white cursor-pointer group flex justify-center"
        >
          <img
            src={REVIEWS_IMAGE_URL}
            alt="تقييمات وآراء عملاء فاونديشن مونايا على الواتساب"
            className="max-h-[360px] w-auto object-contain group-hover:scale-102 transition-transform duration-300"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
            <span className="bg-white/95 text-stone-900 text-xs font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
              <ZoomIn className="w-3.5 h-3.5 text-rose-600" />
              اضغطي هنا لقراءة تجارب العميلات بالكامل
            </span>
          </div>
        </div>
      </div>

      {/* Testimonials Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {testimonials.map((t, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-stone-50/60 border border-stone-200/90 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-stone-900 flex items-center gap-1">
                    {t.name}
                    <span className="text-[10px] text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded font-bold">
                      مشترية مؤكدة ✓
                    </span>
                  </h3>
                  <span className="text-[10px] text-stone-700">
                    {t.city} • {t.date}
                  </span>
                </div>
                <div className="flex text-amber-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-rose-800 bg-rose-50 px-2 py-0.5 rounded mb-2 font-medium">
                {t.package}
              </div>

              <p className="text-xs text-stone-700 leading-relaxed italic">
                "{t.comment}"
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Review Lightbox */}
      {showImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowImageModal(false)}
        >
          <div className="relative max-w-xl w-full max-h-[90vh] flex flex-col items-center">
            <img
              src={REVIEWS_IMAGE_URL}
              alt="تقييمات عميلات فاونديشن مونايا"
              className="max-h-[82vh] w-auto rounded-xl object-contain shadow-2xl bg-white"
              referrerPolicy="no-referrer"
            />
            <button
              onClick={() => setShowImageModal(false)}
              className="mt-3 bg-white/20 hover:bg-white/40 text-white text-xs font-bold px-4 py-1.5 rounded-full backdrop-blur-xs transition-colors"
            >
              إغلاق ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
