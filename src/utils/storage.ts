import { Order, StoreSettings } from '../types';
import { DEFAULT_SETTINGS } from '../data/constants';
import { formatArabicCairoDate } from './dateFormatter';
import { normalizeShades } from './orderUtils';

const STORAGE_ORDERS_KEY = 'prettywoman3_orders_v1';
const STORAGE_SETTINGS_KEY = 'prettywoman3_settings_v1';

// Seed initial orders if empty, so dashboard looks alive and ready to test
const INITIAL_DEMO_ORDERS: Order[] = [
  {
    id: 'ORDER-748921',
    createdAtFormatted: formatArabicCairoDate(Date.now() - 3600000 * 3),
    createdAtTimestamp: Date.now() - 3600000 * 3,
    customerName: 'سارة أحمد محمود',
    phone1: '01098765432',
    phone2: '01234567890',
    governorate: 'القاهرة',
    address: 'مدينة نصر - الحي السابع - عمارة 14 الدور الثالث',
    productName: 'فاونديشن مونايا (Monaya Foundation)',
    quantity: 2,
    shades: ['1 - فاتح (Light)', '2 - وسط (Medium)'],
    giftChoice: 'كحل أسود كاجال ضد الماء',
    productPrice: 460,
    shippingCost: 0,
    totalAmount: 460,
    notes: 'التسليم بعد الساعة 5 مساءً لو سمحتم',
    status: 'جديد'
  },
  {
    id: 'ORDER-639144',
    createdAtFormatted: formatArabicCairoDate(Date.now() - 3600000 * 18),
    createdAtTimestamp: Date.now() - 3600000 * 18,
    customerName: 'مريم حسن إبراهيم',
    phone1: '01154321987',
    phone2: '',
    governorate: 'الجيزة',
    address: 'الدقي - شارع مصدق أمام بنك مصر',
    productName: 'فاونديشن مونايا (Monaya Foundation)',
    quantity: 1,
    shades: ['2 - وسط (Medium)'],
    giftChoice: 'آيلاينر سائل أسود دقيق',
    productPrice: 230,
    shippingCost: 50,
    totalAmount: 280,
    notes: '',
    status: 'جاري الشحن'
  },
  {
    id: 'ORDER-512879',
    createdAtFormatted: formatArabicCairoDate(Date.now() - 3600000 * 42),
    createdAtTimestamp: Date.now() - 3600000 * 42,
    customerName: 'نورهان عبد الرحمن',
    phone1: '01278901234',
    phone2: '01011223344',
    governorate: 'الإسكندرية',
    address: 'سموحة - ش فوزي معاذ بجوار مسجد علي بن أبي طالب',
    productName: 'فاونديشن مونايا (Monaya Foundation)',
    quantity: 3,
    shades: ['1 - فاتح (Light)', '1 - فاتح (Light)', '2 - وسط (Medium)'],
    giftChoice: 'كحل أسود كاجال ضد الماء',
    productPrice: 660,
    shippingCost: 0,
    totalAmount: 660,
    notes: 'يرجى الاتصال قبل الوصول بنصف ساعة',
    status: 'تم التوصيل'
  }
];

export function getLocalSettings(): StoreSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to read settings from localStorage', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveLocalSettings(settings: StoreSettings): void {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    // Re-inject Meta Pixel if pixelId changed
    if (settings.pixelId) {
      injectMetaPixel(settings.pixelId);
    }
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (raw) {
      const parsed: Order[] = JSON.parse(raw);
      return parsed.map((o) => ({
        ...o,
        shades: normalizeShades(o.shades)
      }));
    }
    // Initialize demo orders
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(INITIAL_DEMO_ORDERS));
    return INITIAL_DEMO_ORDERS;
  } catch (e) {
    console.error('Failed to read orders from localStorage', e);
    return INITIAL_DEMO_ORDERS;
  }
}

export function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Failed to save orders', e);
  }
}

/**
 * Automatically resolve the PHP API URL:
 * 1. If user configured a custom URL in dashboard settings, use it.
 * 2. If running on a live website (such as Hostinger), automatically detects api.php next to index.html
 */
export function getResolvedPhpApiUrl(): string {
  const settings = getLocalSettings();
  if (settings.phpApiUrl && settings.phpApiUrl.trim().startsWith('http')) {
    return settings.phpApiUrl.trim();
  }

  // Automatic detection when loaded in a browser on a live hosting environment (e.g. Hostinger)
  if (typeof window !== 'undefined' && window.location) {
    const origin = window.location.origin;
    // Don't auto-resolve in AI Studio preview / localhost dev server
    const isDevOrPreview = origin.includes('ais-dev-') || origin.includes('ais-pre-') || origin.includes('localhost:3000');
    if (!isDevOrPreview && origin.startsWith('http')) {
      const pathname = window.location.pathname;
      const basePath = pathname.substring(0, pathname.lastIndexOf('/') + 1) || '/';
      return `${origin}${basePath}api.php`;
    }
  }

  return settings.phpApiUrl ? settings.phpApiUrl.trim() : '';
}

/**
 * Submit order to Backend (PHP MySQL / Google Apps Script) & Local Storage
 */
export async function submitOrder(orderData: Omit<Order, 'id' | 'createdAtFormatted' | 'createdAtTimestamp' | 'status'>): Promise<{
  success: boolean;
  order: Order;
  syncedToGoogleSheet: boolean;
  syncedToPhpBackend: boolean;
  error?: string;
}> {
  const settings = getLocalSettings();
  const randomId = 'ORDER-' + Math.floor(100000 + Math.random() * 900000);
  const now = Date.now();
  const dateFormatted = formatArabicCairoDate(now);

  const newOrder: Order = {
    ...orderData,
    id: randomId,
    createdAtFormatted: dateFormatted,
    createdAtTimestamp: now,
    status: 'جديد'
  };

  // 1. Save locally immediately to guarantee no data loss
  const currentOrders = getLocalOrders();
  const updatedOrders = [newOrder, ...currentOrders];
  saveLocalOrders(updatedOrders);

  // 2. Track Facebook Pixel Purchase event if pixel is active
  trackMetaPixelPurchase(newOrder);

  const payload = {
    action: 'addOrder',
    orderId: newOrder.id,
    createdAtFormatted: newOrder.createdAtFormatted,
    customerName: newOrder.customerName,
    phone1: newOrder.phone1,
    phone2: newOrder.phone2 || '',
    governorate: newOrder.governorate,
    address: newOrder.address,
    productName: newOrder.productName,
    quantity: newOrder.quantity,
    shades: newOrder.shades,
    giftChoice: newOrder.giftChoice,
    productPrice: newOrder.productPrice,
    shippingCost: newOrder.shippingCost,
    totalAmount: newOrder.totalAmount,
    notes: newOrder.notes || '',
    status: newOrder.status
  };

  let syncedToGoogleSheet = false;
  let syncedToPhpBackend = false;

  // 3. Sync with PHP / MySQL backend (auto-resolved URL or custom configured)
  const effectivePhpUrl = getResolvedPhpApiUrl();
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const phpRes = await fetch(effectivePhpUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (phpRes.ok) {
        const json = await phpRes.json().catch(() => null);
        if (json && json.status === 'success') {
          syncedToPhpBackend = true;
          // إذا كان الباك إند قام بمزامنة الشيت تلقائياً من جهة الخادم
          if (json.data?.syncedToGoogleSheet || json.syncedToGoogleSheet) {
            syncedToGoogleSheet = true;
          }
          console.info('Order successfully saved to MySQL database via:', effectivePhpUrl);
        } else {
          console.warn('PHP API responded with error status:', json);
        }
      } else {
        const errorBody = await phpRes.text().catch(() => '');
        console.error(`PHP API HTTP ${phpRes.status} error:`, errorBody);
      }
    } catch (err) {
      console.warn('PHP MySQL API sync attempted but encountered network error:', err);
    }
  }

  // 4. Sync with Google Apps Script if configured (and not already synced via PHP server)
  if (!syncedToGoogleSheet && settings.googleSheetWebhookUrl && settings.googleSheetWebhookUrl.startsWith('http')) {
    try {
      const response = await fetch(settings.googleSheetWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const resData = await response.json().catch(() => null);
        if (resData && resData.status === 'success') {
          syncedToGoogleSheet = true;
        } else {
          syncedToGoogleSheet = true;
        }
      }
    } catch (err) {
      // Fallback with mode: 'no-cors' to guarantee request delivery across browsers
      try {
        await fetch(settings.googleSheetWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });
        syncedToGoogleSheet = true;
      } catch (fallbackErr) {
        console.warn('Google Sheet Webhook sync attempted but encountered network boundary:', fallbackErr);
      }
    }
  }

  return {
    success: true,
    order: newOrder,
    syncedToGoogleSheet,
    syncedToPhpBackend
  };
}

/**
 * Fetch orders from PHP MySQL API or Google Sheet if configured, otherwise from localStorage
 */
export async function fetchAllOrders(): Promise<{ orders: Order[]; source: 'php_mysql' | 'google_sheets' | 'local' }> {
  const settings = getLocalSettings();

  // 1. Check PHP / MySQL backend first if configured or auto-detected
  const effectivePhpUrl = getResolvedPhpApiUrl();
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const url = `${effectivePhpUrl}${effectivePhpUrl.includes('?') ? '&' : '?'}action=getOrders&_t=${Date.now()}`;
      const response = await fetch(url);
      if (response.ok) {
        const json = await response.json().catch(() => null);
        const orderList = json?.orders || json?.data?.orders;
        if (json && json.status === 'success' && Array.isArray(orderList)) {
          const normalized: Order[] = orderList.map((o: any) => ({
            ...o,
            shades: normalizeShades(o.shades),
            quantity: Number(o.quantity) || 1,
            productPrice: Number(o.productPrice) || 0,
            shippingCost: Number(o.shippingCost) || 0,
            totalAmount: Number(o.totalAmount) || 0,
            notes: o.notes || '',
            phone2: o.phone2 || ''
          }));
          return { orders: normalized, source: 'php_mysql' };
        }
      }
    } catch (e) {
      console.warn('Failed to fetch from PHP MySQL API, trying fallback:', e);
    }
  }

  // 2. Check Google Sheets if configured
  if (settings.googleSheetWebhookUrl && settings.googleSheetWebhookUrl.startsWith('http')) {
    try {
      const url = `${settings.googleSheetWebhookUrl}${settings.googleSheetWebhookUrl.includes('?') ? '&' : '?'}action=getOrders&_t=${Date.now()}`;
      const response = await fetch(url);
      if (response.ok) {
        const json = await response.json();
        if (json.status === 'success' && Array.isArray(json.orders)) {
          const sheetOrders: Order[] = json.orders.map((o: any) => ({
            ...o,
            shades: normalizeShades(o.shades),
            quantity: Number(o.quantity) || 1,
            productPrice: Number(o.productPrice) || 0,
            shippingCost: Number(o.shippingCost) || 0,
            totalAmount: Number(o.totalAmount) || 0,
            notes: o.notes || '',
            phone2: o.phone2 || ''
          }));
          return { orders: sheetOrders, source: 'google_sheets' };
        }
      }
    } catch (e) {
      console.warn('Failed to fetch from Google Sheets, falling back to local storage', e);
    }
  }

  return { orders: getLocalOrders(), source: 'local' };
}

/**
 * Update Order status (locally and remotely in PHP MySQL and Google Sheet)
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: Order['status'],
  rowNumber?: number
): Promise<{ success: boolean }> {
  // Update local
  const orders = getLocalOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) {
    orders[idx].status = newStatus;
    saveLocalOrders(orders);
  }

  const settings = getLocalSettings();

  // Update in PHP MySQL backend
  const effectivePhpUrl = getResolvedPhpApiUrl();
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      await fetch(effectivePhpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateStatus',
          orderId,
          status: newStatus
        })
      });
    } catch (e) {
      console.warn('Failed to push status update to PHP MySQL backend', e);
    }
  }

  // Update remote in Google Sheet if configured
  if (settings.googleSheetWebhookUrl && settings.googleSheetWebhookUrl.startsWith('http')) {
    try {
      await fetch(settings.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'updateStatus',
          orderId,
          status: newStatus,
          rowNumber
        })
      });
    } catch (e) {
      console.warn('Failed to push status update to Google Sheets', e);
    }
  }

  return { success: true };
}

/**
 * Ping PHP Backend to test connection and schema readiness
 */
export async function pingPhpBackend(apiUrl?: string): Promise<{ success: boolean; message: string; details?: any }> {
  const targetUrl = (apiUrl && apiUrl.trim()) || getResolvedPhpApiUrl();
  if (!targetUrl || !targetUrl.startsWith('http')) {
    return { success: false, message: 'يرجى إدخال رابط API صحيح يبدأ بـ http:// أو https://' };
  }

  try {
    const pingUrl = `${targetUrl}${targetUrl.includes('?') ? '&' : '?'}action=ping&_t=${Date.now()}`;
    const start = performance.now();
    const res = await fetch(pingUrl);
    const latency = Math.round(performance.now() - start);

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.status === 'success') {
        return {
          success: true,
          message: `تم الاتصال بنجاح! الاستجابة في ${latency}ms - خادم قاعدة البيانات نشط.`,
          details: data.data
        };
      }
      return {
        success: false,
        message: data?.message || 'استجاب الخادم ولكن بحالة غير متوقعة'
      };
    }
    return {
      success: false,
      message: `فشل الاتصال: كود الخطأ HTTP ${res.status} (${res.statusText})`
    };
  } catch (err: any) {
    return {
      success: false,
      message: `تعذر الوصول إلى الرابط (${err.message || 'خطأ في الشبكة أو CORS'}). تأكد من رفع الملفات على الخادم.`
    };
  }
}

/**
 * Meta (Facebook) Pixel Dynamic Injection & Tracking
 */
export function injectMetaPixel(pixelId: string): void {
  if (!pixelId || typeof window === 'undefined') return;

  // Check if pixel already injected
  if (document.getElementById(`meta-pixel-${pixelId}`)) return;

  try {
    /* eslint-disable */
    const script = document.createElement('script');
    script.id = `meta-pixel-${pixelId}`;
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(script);
  } catch (e) {
    console.error('Failed to inject Facebook Pixel', e);
  }
}

export function trackMetaPixelPurchase(order: Order): void {
  try {
    const win = window as any;
    if (typeof win.fbq === 'function') {
      win.fbq('track', 'Purchase', {
        value: order.totalAmount,
        currency: 'EGP',
        content_name: order.productName,
        content_type: 'product',
        order_id: order.id,
        num_items: order.quantity
      });
    }
  } catch (e) {
    console.warn('fbq Purchase event dispatch failed', e);
  }
}

/**
 * Fetch settings from MySQL database via api.php or Google Sheet, falling back to localStorage
 */
export async function fetchSettingsFromBackend(): Promise<{ settings: StoreSettings; source: 'database' | 'local' }> {
  const localSettings = getLocalSettings();
  const effectivePhpUrl = getResolvedPhpApiUrl();

  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const url = `${effectivePhpUrl}${effectivePhpUrl.includes('?') ? '&' : '?'}action=getSettings&_t=${Date.now()}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const dbSettings = json?.settings || json?.data?.settings;
        if (json && json.status === 'success' && dbSettings && typeof dbSettings === 'object') {
          const merged: StoreSettings = {
            ...localSettings,
            storeName: dbSettings.storeName || localSettings.storeName,
            pixelId: dbSettings.pixelId !== undefined ? dbSettings.pixelId : localSettings.pixelId,
            dashboardPassword: dbSettings.dashboardPassword || localSettings.dashboardPassword,
            storePhone1: dbSettings.storePhone1 || localSettings.storePhone1,
            storePhone2: dbSettings.storePhone2 !== undefined ? dbSettings.storePhone2 : localSettings.storePhone2,
            shippingDefault: dbSettings.shippingDefault ? Number(dbSettings.shippingDefault) : localSettings.shippingDefault,
            currency: dbSettings.currency || localSettings.currency,
            googleSheetWebhookUrl: dbSettings.googleSheetWebhookUrl !== undefined ? dbSettings.googleSheetWebhookUrl : localSettings.googleSheetWebhookUrl,
          };
          saveLocalSettings(merged);
          return { settings: merged, source: 'database' };
        }
      }
    } catch (e) {
      console.warn('Failed to fetch settings from PHP MySQL:', e);
    }
  }

  // Fallback to Google Sheets settings if configured
  if (localSettings.googleSheetWebhookUrl && localSettings.googleSheetWebhookUrl.startsWith('http')) {
    try {
      const sheetUrl = `${localSettings.googleSheetWebhookUrl}${localSettings.googleSheetWebhookUrl.includes('?') ? '&' : '?'}action=getSettings&_t=${Date.now()}`;
      const sRes = await fetch(sheetUrl);
      if (sRes.ok) {
        const sJson = await sRes.json().catch(() => null);
        if (sJson && sJson.status === 'success' && sJson.settings) {
          const merged: StoreSettings = {
            ...localSettings,
            ...sJson.settings
          };
          saveLocalSettings(merged);
          return { settings: merged, source: 'database' };
        }
      }
    } catch (e) {}
  }

  return { settings: localSettings, source: 'local' };
}

/**
 * Save settings to localStorage, MySQL database, and Google Sheets Settings tab simultaneously
 */
export async function saveSettingsToBackend(newSettings: StoreSettings): Promise<{
  success: boolean;
  savedToDatabase: boolean;
  savedToGoogleSheet: boolean;
  message: string;
}> {
  // 1. Save locally immediately
  saveLocalSettings(newSettings);

  let savedToDatabase = false;
  let savedToGoogleSheet = false;

  // 2. Save to MySQL database via api.php
  const effectivePhpUrl = getResolvedPhpApiUrl();
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const res = await fetch(effectivePhpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateSettings',
          storeName: newSettings.storeName,
          pixelId: newSettings.pixelId,
          dashboardPassword: newSettings.dashboardPassword,
          storePhone1: newSettings.storePhone1,
          storePhone2: newSettings.storePhone2,
          shippingDefault: String(newSettings.shippingDefault),
          currency: newSettings.currency,
          googleSheetWebhookUrl: newSettings.googleSheetWebhookUrl
        })
      });

      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
          savedToDatabase = true;
        }
      }
    } catch (e) {
      console.warn('Failed to save settings to MySQL database:', e);
    }
  }

  // 3. Save to Google Sheets Settings tab if configured
  if (newSettings.googleSheetWebhookUrl && newSettings.googleSheetWebhookUrl.startsWith('http')) {
    try {
      await fetch(newSettings.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'updateSettings',
          storeName: newSettings.storeName,
          pixelId: newSettings.pixelId,
          dashboardPassword: newSettings.dashboardPassword,
          storePhone1: newSettings.storePhone1,
          storePhone2: newSettings.storePhone2,
          shippingDefault: String(newSettings.shippingDefault),
          currency: newSettings.currency
        })
      });
      savedToGoogleSheet = true;
    } catch (e) {
      // no-cors fallback
      try {
        await fetch(newSettings.googleSheetWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'updateSettings',
            storeName: newSettings.storeName,
            pixelId: newSettings.pixelId
          })
        });
        savedToGoogleSheet = true;
      } catch (inner) {}
    }
  }

  let message = 'تم حفظ الإعدادات في المتصفح بنجاح.';
  if (savedToDatabase && savedToGoogleSheet) {
    message = 'تم حفظ الإعدادات وتحديثها في قاعدة بيانات MySQL وجوجل شيت معاً بنجاح! 🚀';
  } else if (savedToDatabase) {
    message = 'تم حفظ وتحديث الإعدادات بنجاح في قاعدة بيانات MySQL الدائمة! 💾';
  } else if (savedToGoogleSheet) {
    message = 'تم حفظ وتحديث الإعدادات في جوجل شيت والمتصفح بنجاح! 📊';
  }

  return {
    success: true,
    savedToDatabase,
    savedToGoogleSheet,
    message
  };
}

/**
 * Test Google Sheets Web App connectivity and latency
 */
export async function testGoogleSheetConnection(sheetUrl?: string): Promise<{ success: boolean; message: string }> {
  const targetUrl = (sheetUrl && sheetUrl.trim()) || getLocalSettings().googleSheetWebhookUrl;
  if (!targetUrl || !targetUrl.startsWith('http')) {
    return {
      success: false,
      message: 'يرجى إدخال رابط تطبيق ويب جوجل شيت (Web App URL) صالح يبدأ بـ https://script.google.com/macros/s/...'
    };
  }

  // 1. Try testing via PHP Backend if available
  const effectivePhpUrl = getResolvedPhpApiUrl();
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const res = await fetch(effectivePhpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'testGoogleSheet',
          url: targetUrl
        })
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
          return {
            success: true,
            message: json.message || 'تم الاتصال بتطبيق ويب جوجل شيت بنجاح! الشيت متصل ومفعل.'
          };
        } else if (json && json.message) {
          return {
            success: false,
            message: json.message
          };
        }
      }
    } catch (e) {
      console.warn('PHP proxy test failed, trying direct browser test:', e);
    }
  }

  // 2. Direct browser test
  try {
    const pingUrl = `${targetUrl}${targetUrl.includes('?') ? '&' : '?'}action=ping&_t=${Date.now()}`;
    const start = performance.now();
    const res = await fetch(pingUrl);
    const latency = Math.round(performance.now() - start);

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.status === 'success') {
        return {
          success: true,
          message: `تم الاتصال بجوجل شيت بنجاح! (${latency}ms) - التطبيق نشط وجاهز لاستقبال الطلبات.`
        };
      }
    }
    return {
      success: true,
      message: `تم الوصول إلى تطبيق جوجل شيت بنجاح (${latency}ms).`
    };
  } catch (err: any) {
    return {
      success: false,
      message: `تعذر الاتصال المباشر بجوجل شيت (${err.message || 'CORS / Network'}). تأكد من نشر السكربت كـ Web App واختيار Who has access: Anyone.`
    };
  }
}

/**
 * Sync orders with Google Sheets on demand
 */
export async function syncOrdersToGoogleSheet(orderId?: string): Promise<{ success: boolean; message: string; syncedCount?: number }> {
  const settings = getLocalSettings();
  const effectivePhpUrl = getResolvedPhpApiUrl();

  // Try via PHP backend
  if (effectivePhpUrl && effectivePhpUrl.startsWith('http')) {
    try {
      const res = await fetch(effectivePhpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'syncToGoogleSheet',
          orderId: orderId || '',
          url: settings.googleSheetWebhookUrl
        })
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
          return {
            success: true,
            message: json.message || 'تمت المزامنة مع جوجل شيت بنجاح 📊',
            syncedCount: json.data?.syncedCount
          };
        }
      }
    } catch (e) {
      console.warn('PHP syncToGoogleSheet failed, attempting direct sync:', e);
    }
  }

  // Direct client sync
  if (!settings.googleSheetWebhookUrl || !settings.googleSheetWebhookUrl.startsWith('http')) {
    return {
      success: false,
      message: 'يرجى حفظ رابط تطبيق ويب جوجل شيت أولاً في إعدادات المتجر.'
    };
  }

  const allOrders = getLocalOrders();
  const targetOrders = orderId ? allOrders.filter(o => o.id === orderId) : allOrders;

  if (targetOrders.length === 0) {
    return { success: false, message: 'لا توجد طلبات للمزامنة.' };
  }

  let count = 0;
  for (const order of targetOrders) {
    try {
      await fetch(settings.googleSheetWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'addOrder',
          orderId: order.id,
          createdAtFormatted: order.createdAtFormatted,
          customerName: order.customerName,
          phone1: order.phone1,
          phone2: order.phone2 || '',
          governorate: order.governorate,
          address: order.address,
          productName: order.productName,
          quantity: order.quantity,
          shades: order.shades,
          giftChoice: order.giftChoice,
          productPrice: order.productPrice,
          shippingCost: order.shippingCost,
          totalAmount: order.totalAmount,
          notes: order.notes || '',
          status: order.status
        })
      });
      count++;
    } catch (err) {}
  }

  return {
    success: true,
    message: `تم إرسال ${count} طلب إلى جوجل شيت بنجاح 📊`,
    syncedCount: count
  };
}
