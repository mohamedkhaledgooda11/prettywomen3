export interface Order {
  id: string; // e.g. ORDER-10234
  createdAtFormatted: string; // e.g. الخميس، 28 أغسطس 2026 - 10:30 م
  createdAtTimestamp: number;
  customerName: string;
  phone1: string;
  phone2?: string;
  governorate: string;
  address: string;
  productName: string;
  quantity: number; // 1, 2, or 3
  shades: string[]; // ['1 - فاتح', '2 - وسط']
  giftChoice: string; // 'كحل أسود كاجال ضد الماء' or 'آيلاينر سائل أسود ثابت'
  productPrice: number; // e.g. 230, 460, 660
  shippingCost: number; // 50 for 1 piece, 0 for 2 or 3
  totalAmount: number; // productPrice + shippingCost
  notes?: string;
  status: 'جديد' | 'جاري الشحن' | 'تم التوصيل' | 'ملغي';
  rowNumber?: number; // row in Google Sheet if synced
}

export interface StoreSettings {
  storeName: string;
  pixelId: string;
  dashboardPassword: string;
  storePhone1: string;
  storePhone2: string;
  shippingDefault: number;
  googleSheetWebhookUrl: string;
  phpApiUrl?: string;
  activeBackend?: 'google_sheets' | 'php_mysql' | 'auto';
  currency: string;
}

export interface PackageOffer {
  id: number;
  quantity: number;
  title: string;
  subtitle: string;
  price: number;
  shipping: number;
  badge?: string;
  isPopular?: boolean;
  savingsText?: string;
}

export interface ShadeOption {
  id: '1' | '2' | '3';
  name: string;
  arabicName: string;
  englishName: string;
  hex: string;
  description: string;
}

export interface GiftOption {
  id: 'kohl' | 'eyeliner';
  name: string;
  title: string;
  description: string;
  image: string;
  badge: string;
}
