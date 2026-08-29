import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  Clock,
  Flame,
  Users,
  Gift,
  ArrowDown
} from 'lucide-react';
import { PRODUCT_VIDEO_URL } from '../data/constants';

export const CompactHero: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    hours: 2,
    minutes: 47,
    seconds: 19
  });

  // Dynamic live views
  const [liveViewers, setLiveViewers] = useState(58);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 2, minutes: 45, seconds: 0 };
      });
    }, 1000);

    const viewerInterval = setInterval(() => {
      setLiveViewers(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(45, Math.min(85, prev + delta));
      });
    }, 4500);

    return () => {
      clearInterval(timer);
      clearInterval(viewerInterval);
    };
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const scrollToOrder = () => {
    const el = document.getElementById('order-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-rose-50/60 via-white to-stone-50 py-3 sm:py-6 border-b border-rose-100">
      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        {/* Compact Viewport Grid: Video & Key Selling Pitch side-by-side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
          
          {/* Column 1: Video Demonstration (Visual Proof) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden shadow-xl shadow-rose-950/10 border-2 border-white ring-2 ring-rose-200/50 bg-stone-900 group">
              
              {!videoError ? (
                <video
                  ref={videoRef}
                  src={PRODUCT_VIDEO_URL}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={togglePlay}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-stone-900">
                  <Sparkles className="w-12 h-12 text-rose-400 mb-2 animate-bounce" />
                  <p className="font-bold text-sm">فيديو تجربة فاونديشن مونايا على الطبيعة</p>
                  <p className="text-xs text-stone-400 mt-1">تأثير الفلتر الفوري وإخفاء العيوب</p>
                </div>
              )}

              {/* Badges overlay on video */}
              <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 pointer-events-none">
                <span className="inline-flex items-center gap-1 bg-rose-600/90 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                  <Flame className="w-3 h-3 text-amber-300" />
                  بدون فلتر تيك توك
                </span>
                <span className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                  تجربة حية واقعية 100%
                </span>
              </div>

              {/* Video control overlay buttons */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                <button
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/80 transition-transform active:scale-95 shadow-md"
                  aria-label={isPlaying ? 'إيقاف الفيديو' : 'تشغيل الفيديو'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>

                <div className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] text-white font-medium">
                  اضغطي لتشغيل / كتم الصوت
                </div>

                <button
                  onClick={toggleMute}
                  className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/80 transition-transform active:scale-95 shadow-md"
                  aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>

              {/* Bottom gradient shadow for contrast */}
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>

            {/* Micro Live Viewers Tracker */}
            <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-stone-600 bg-white px-3 py-1 rounded-full border border-stone-200 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Users className="w-3.5 h-3.5 text-stone-500" />
              <span>{liveViewers} سيدة يشاهدن هذا العرض الآن</span>
            </div>
          </div>

          {/* Column 2: Compelling Copy & Core Value Proposition */}
          <div className="lg:col-span-7 flex flex-col gap-3 sm:gap-4">
            
            {/* Catchy Hook as Requested */}
            <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-rose-100/90 text-rose-800 text-xs font-bold border border-rose-200">
              <Sparkles className="w-3.5 h-3.5 text-rose-600" />
              <span>يا جميلة، شايفة الفلتر والجمال؟ 😍✨</span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-stone-900 leading-tight">
              ده مش فلتر تيك توك.. ده السحر الحقيقي لـ{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600">
                فاونديشن مونايا
              </span>{' '}
              <span className="block text-sm sm:text-base font-bold text-stone-600 mt-1">
                Monaya Mattifying Second Skin Effect Foundation الجبار!
              </span>
            </h1>

            {/* Urgency & Limited-Time Offer Box */}
            <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-pink-500/10 p-2.5 sm:p-3 rounded-xl border border-amber-300/60 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold text-stone-800">
                  العرض ساري لفترة محدودة جداً:
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-stone-900" dir="ltr">
                <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 shadow-2xs">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span>:</span>
                <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 shadow-2xs">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span>:</span>
                <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 shadow-2xs text-rose-600">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Core Product Benefits (Exact Words Requested) */}
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-bold text-stone-800">
                زي ما إنتي شايفه في الفيديو، الفاونديشن ده بجد معجزة للبشرة:
              </p>

              {/* Benefit 1 */}
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-rose-100 shadow-2xs hover:border-rose-300 transition-colors">
                <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  👌🏻
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold text-stone-900">
                    تأثير الفلتر الفوري:
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    بيمسح ويخفي أي نمش، حبوب، آثار، أو عيوب في البشرة تماماً ومن أول طبقة!
                  </p>
                </div>
              </div>

              {/* Benefit 2 */}
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-rose-100 shadow-2xs hover:border-rose-300 transition-colors">
                <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  ✨
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold text-stone-900">
                    تغطية خرافية وخفيفة:
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    قوام مطفي ناعم (Mattifying) بيقعد معاكي طول اليوم، دمج سهل وسريع ومبتحسيش إنك حاطة حاجة ثقيلة على بشرتك.
                  </p>
                </div>
              </div>

              {/* Benefit 3 */}
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-rose-100 shadow-2xs hover:border-rose-300 transition-colors">
                <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  🔥
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold text-stone-900">
                    احترافي وسهل:
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    نقطة منه بتفرد معاكي وبأقل مجهود وبيدي مظهر بشرة طبيعي كأنه تانية (Second Skin) ✅
                  </p>
                </div>
              </div>
            </div>

            {/* Free Gift Highlight Pill */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-900 block">
                    هدية مجانية 100% مع كل طلب! 🎁
                  </span>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    اختاري بين كحل أسود فاحم كاجال ضد الماء أو آيلاينر سائل ثابت
                  </span>
                </div>
              </div>
              <span className="shrink-0 text-xs font-bold bg-emerald-600 text-white px-2 py-1 rounded-md">
                مجاناً
              </span>
            </div>

            {/* Quick Action CTA Button */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                onClick={scrollToOrder}
                className="flex-1 py-3 px-5 text-sm sm:text-base font-extrabold text-white bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 active:scale-[0.99] rounded-xl shadow-md shadow-rose-300/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>اطلبي الآن واختاري درجتك وهديتك</span>
                <ArrowDown className="w-4 h-4 animate-bounce" />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-stone-200/80 text-center">
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-0.5" />
                <span className="text-[11px] font-bold text-stone-700">دفع عند الاستلام</span>
                <span className="text-[9px] text-stone-500">بعد المعاينة</span>
              </div>
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-0.5" />
                <span className="text-[11px] font-bold text-stone-700">شحن سريع</span>
                <span className="text-[9px] text-stone-500">لباب المنزل</span>
              </div>
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-0.5" />
                <span className="text-[11px] font-bold text-stone-700">منتج أصلي 100%</span>
                <span className="text-[9px] text-stone-500">ضمان الاستبدال</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
