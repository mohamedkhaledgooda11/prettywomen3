import { PackageOffer, ShadeOption, GiftOption, StoreSettings } from '../types';

export const MEDIA_BASE_URL = 'https://prettywoman3.mohamedgooda.com/media/';

export const PRODUCT_VIDEO_URL = `${MEDIA_BASE_URL}WhatsApp%20Video%202026-08-27%20at%208.35.54%20AM.mp4`;

export const PRODUCT_IMAGES = [
  {
    id: 1,
    url: `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-27%20at%208.35.54%20AM.jpeg`,
    title: 'فاونديشن مونايا مع الهدية',
    caption: 'قوام مطفي خفيف وتغطية كاملة من أول لمسة'
  },
  {
    id: 2,
    url: `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-28%20at%2011.12.51%20PM.jpeg`,
    title: 'تأثير الفلتر الطبيعي',
    caption: 'إخفاء تام للعيوب والمسام بدون أي لمعان دهني'
  },
  {
    id: 3,
    url: `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-27%20at%208.45.27%20AM.jpeg`,
    title: 'فاونديشن مونايا ماتيفاينج',
    caption: 'ثبات يدوم 24 ساعة ومقاوم للحرارة والتعرق'
  },
  {
    id: 4,
    url: `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-29%20at%204.11.33%20AM.jpeg`,
    title: 'درجات الفاونديشن على الطبيعة',
    caption: 'الدرجات الثلاثة الأصلية تناسب كل ألوان البشرة'
  }
];

export const SHADES_IMAGE_URL = `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-29%20at%204.11.33%20AM.jpeg`;

export const GIFT_IMAGES = {
  kohl: `${MEDIA_BASE_URL}kohal.jpeg`,
  eyeliner: `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-27%20at%208.54.06%20AM.jpeg`
};

export const REVIEWS_IMAGE_URL = `${MEDIA_BASE_URL}WhatsApp%20Image%202026-08-28%20at%2010.51.49%20PM.jpeg`;

export const PACKAGES: PackageOffer[] = [
  {
    id: 1,
    quantity: 1,
    title: 'عبوة واحدة',
    subtitle: 'قطعة واحدة من فاونديشن مونايا الأصلي',
    price: 230,
    shipping: 50,
    savingsText: 'سعر القطعة 230 ج.م + مصاريف الشحن 50 ج.م'
  },
  {
    id: 2,
    quantity: 2,
    title: 'عرض قطعتين (الأكثر طلباً)',
    subtitle: 'قطعتين فاونديشن مونايا + شحن مجاناً بالكامل',
    price: 460,
    shipping: 0,
    badge: 'الأكثر مبيعاً ⭐',
    isPopular: true,
    savingsText: 'وفر 50 ج.م مصاريف الشحن (مجاناً)'
  },
  {
    id: 3,
    quantity: 3,
    title: 'عرض 3 قطع (أعلى توفير)',
    subtitle: '3 قطع فاونديشن مونايا + شحن مجاناً + خصم إضافي',
    price: 660,
    shipping: 0,
    badge: 'أعلى توفير 🔥',
    savingsText: 'وفر 80 ج.م (خصم خاص 30 ج.م + شحن مجاناً)'
  }
];

export const SHADES: ShadeOption[] = [
  {
    id: '1',
    name: '1 - فاتح (Light)',
    arabicName: 'درجة 1 (فاتح)',
    englishName: 'Light Porcelain',
    hex: '#F7E6D4',
    description: 'للبشرة البيضاء والفاتحة، تمنح إشراقة ونضارة طبيعية دون بهتان.'
  },
  {
    id: '2',
    name: '2 - وسط (Medium)',
    arabicName: 'درجة 2 (وسط)',
    englishName: 'Natural Beige',
    hex: '#E9CCA9',
    description: 'الدرجة الأكثر طلباً، للبشرة الحنطية والبيج الطبيعي، تغطية متناغمة ومخملية.'
  },
  {
    id: '3',
    name: '3 - خمري (Tan)',
    arabicName: 'درجة 3 (خمري)',
    englishName: 'Warm Tan',
    hex: '#D1A378',
    description: 'للبشرة السمراء والبرونزية والخمرية، دفء وجاذبية ساحرة بدون تأكسد.'
  }
];

export const GIFTS: GiftOption[] = [
  {
    id: 'kohl',
    name: 'كحل أسود كاجال ضد الماء',
    title: 'كحل كاجال أسود فاحم (Waterproof)',
    description: 'سواد فاحم غني، كريمي وسهل المد، ثابت طوال اليوم ومقاوم للماء والدموع.',
    image: GIFT_IMAGES.kohl,
    badge: 'هدية مجانية 🎁'
  },
  {
    id: 'eyeliner',
    name: 'آيلاينر سائل أسود ثابت دقيق',
    title: 'آيلاينر أسود دقيق (Precision Dip Eyeliner)',
    description: 'ريشة دقيقة جداً لرسمة عيون احترافية، لون كربوني كثيف وجفاف سريع وثبات 24 ساعة.',
    image: GIFT_IMAGES.eyeliner,
    badge: 'هدية مجانية 🎁'
  }
];

export const EGYPT_GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'القليوبية',
  'الدقهلية',
  'الشرقية',
  'المنوفية',
  'الغربية',
  'كفر الشيخ',
  'البحيرة',
  'دمياط',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'البحر الأحمر',
  'الوادي الجديد',
  'مطروح',
  'شمال سيناء',
  'جنوب سيناء'
];

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'prettywoman3',
  pixelId: '',
  dashboardPassword: 'admin',
  storePhone1: '01018898852',
  storePhone2: '01123456789',
  shippingDefault: 50,
  googleSheetWebhookUrl: '',
  phpApiUrl: '',
  activeBackend: 'auto',
  currency: 'ج.م'
};
