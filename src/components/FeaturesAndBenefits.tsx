import React from 'react';
import {
  Sparkles,
  Droplets,
  ShieldCheck,
  SunMedium,
  HeartHandshake,
  CheckCircle
} from 'lucide-react';

export const FeaturesAndBenefits: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'تأثير الفلتر الفوري (Filter Effect)',
      desc: 'يمسح ويخفي فوراً أي آثار حبوب، تصبغات، هالات سوداء، أو مسام واسعة لتتمتعي ببشرة نقية تماماً من أول نقطة.'
    },
    {
      icon: Droplets,
      title: 'مظهر البشرة الثانية (Second Skin)',
      desc: 'قوام ناعم وخفيف جداً، مطفي (Mattifying) لا يلمع ولا يترك إحساساً بطبقات ثقيلة أو مظهر متجير.'
    },
    {
      icon: SunMedium,
      title: 'ثبات يدوم طوال اليوم 24 ساعة',
      desc: 'تركيبة متطورة مقاومة للحرارة والتعرق والرطوبة، ثابتة حتى في أشد الأيام حرارة بدون سيلان.'
    },
    {
      icon: ShieldCheck,
      title: 'آمن ومناسب لجميع أنواع البشرة',
      desc: 'تركيبة خالية من الزيوت الثقيلة، مناسبة للبشرة الدهنية والمختلطة والجافة والحساسة ولا تسد المسام.'
    },
    {
      icon: HeartHandshake,
      title: 'دمج سلس وسريع في ثوانٍ',
      desc: 'نقطة صغيرة تفرد بسهولة بالفرشاة أو البيوتي بلندر أو أطراف الأصابع بدون أي مجهود.'
    },
    {
      icon: CheckCircle,
      title: 'لا يتأكسد ولا يتغير لونه',
      desc: 'يحافظ على درجته الحقيقية المشرقة من الصباح للمساء دون أن يغمق أو يميل للرمادي بعد وضعه.'
    }
  ];

  return (
    <section className="bg-white rounded-2xl p-4 sm:p-6 border border-rose-100 shadow-sm space-y-4">
      <div className="text-center max-w-xl mx-auto space-y-1">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
          <Sparkles className="w-3.5 h-3.5 text-rose-600" />
          سر الجمال الطبيعي
        </span>
        <h2 className="text-lg sm:text-xl font-black text-stone-900">
          ليه فاونديشن مونايا (Monaya) حقق كل هذه الضجة؟
        </h2>
        <p className="text-xs sm:text-sm text-stone-600">
          لأنه صُمم خصيصاً ليمنحك تغطية الكوافير الاحترافية في بيتك وبأقل من دقيقة!
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
        {features.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-stone-50/70 hover:bg-rose-50/50 border border-stone-200 hover:border-rose-200 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 shadow-2xs">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* How to use banner */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
            💡
          </span>
          <span className="text-stone-800 font-medium">
            <strong className="text-stone-950 font-bold">نصيحة الخبراء:</strong> ضعي نقطتين على بشرة نظيفة ووزعيهما بحركات دائرية خفيفة للحصول على تأثير الفلتر الهوائي.
          </span>
        </div>
        <button
          onClick={() => {
            const el = document.getElementById('order-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="shrink-0 text-xs font-bold text-rose-700 hover:text-rose-900 bg-white px-3 py-1.5 rounded-lg border border-rose-200 shadow-2xs transition-colors cursor-pointer"
        >
          اطلبي درجتك الآن ←
        </button>
      </div>
    </section>
  );
};
