import { Order } from '../types';

export interface ParsedShade {
  id: string;
  name: string;
  shortName: string;
  englishName: string;
  hex: string;
  description?: string;
}

/**
 * Normalizes shades data from array, string, JSON, or comma-separated lists
 */
export function normalizeShades(shades: any): string[] {
  if (!shades) return [];
  if (Array.isArray(shades)) {
    return shades.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof shades === 'string') {
    const trimmed = shades.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch (e) {
        // ignore parse error and proceed with delimiter splitting
      }
    }
    if (trimmed.includes(' ، ')) {
      return trimmed.split(' ، ').map((s) => s.trim()).filter(Boolean);
    }
    if (trimmed.includes(',')) {
      return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (trimmed.includes('\n')) {
      return trimmed.split('\n').map((s) => s.trim()).filter(Boolean);
    }
    return [trimmed];
  }
  return [];
}

/**
 * Returns structured shade info with exact hex color swatch, name, and description
 */
export function getShadeInfo(shadeString: string): ParsedShade {
  if (!shadeString) {
    return {
      id: '1',
      name: 'درجة 1 (فاتح)',
      shortName: 'فاتح',
      englishName: 'Light',
      hex: '#F7E6D4',
      description: 'للبشرة الفاتحة'
    };
  }

  const normalized = shadeString.toLowerCase();

  if (
    normalized.includes('1') ||
    normalized.includes('فاتح') ||
    normalized.includes('light') ||
    normalized.includes('porcelain')
  ) {
    return {
      id: '1',
      name: 'درجة 1 - فاتح (Light)',
      shortName: 'درجة 1 (فاتح)',
      englishName: 'Light Porcelain',
      hex: '#F7E6D4',
      description: 'للبشرة الفاتحة والبيضاء'
    };
  }

  if (
    normalized.includes('2') ||
    normalized.includes('وسط') ||
    normalized.includes('medium') ||
    normalized.includes('natural')
  ) {
    return {
      id: '2',
      name: 'درجة 2 - وسط (Medium)',
      shortName: 'درجة 2 (وسط)',
      englishName: 'Natural Beige',
      hex: '#E9CCA9',
      description: 'للبشرة الحنطية والبيج الطبيعي'
    };
  }

  if (
    normalized.includes('3') ||
    normalized.includes('خمري') ||
    normalized.includes('tan') ||
    normalized.includes('warm')
  ) {
    return {
      id: '3',
      name: 'درجة 3 - خمري (Tan)',
      shortName: 'درجة 3 (خمري)',
      englishName: 'Warm Tan',
      hex: '#D1A378',
      description: 'للبشرة السمراء والخمرية'
    };
  }

  return {
    id: 'custom',
    name: shadeString,
    shortName: shadeString,
    englishName: '',
    hex: '#E5C4A6',
    description: ''
  };
}

/**
 * Generates an all-in-one formatted text receipt slip ready for WhatsApp or Courier delivery
 */
export function generateOrderSlipText(order: Order): string {
  const shades = normalizeShades(order.shades);
  const shadesText =
    shades.length > 0
      ? shades
          .map((s, idx) => `  • القطعة ${idx + 1}: ${getShadeInfo(s).name}`)
          .join('\n')
      : '  • درجة قياسية';

  return `📦 بوليصة وتفاصيل الطلب [${order.id}]
━━━━━━━━━━━━━━━━━━━
👤 اسم العميل: ${order.customerName}
📞 رقم الموبايل 1: ${order.phone1}${order.phone2 ? `\n📱 رقم موبايل 2: ${order.phone2}` : ''}
📍 المحافظة: ${order.governorate}
🏠 العنوان بالتفصيل: ${order.address}
${order.notes ? `📝 ملاحظات العميل: ${order.notes}\n` : ''}━━━━━━━━━━━━━━━━━━━
🛍️ المنتج: ${order.productName}
🔢 الكمية المطلوبة: ${order.quantity} ${order.quantity === 1 ? 'قطعة' : 'قطع'}
🎨 درجات الفاونديشن المختارة:
${shadesText}
🎁 الهدية المجانية: ${order.giftChoice}
━━━━━━━━━━━━━━━━━━━
💰 سعر المنتجات: ${order.productPrice} ج.م
🚚 مصاريف الشحن: ${order.shippingCost === 0 ? 'مجاناً (0 ج.م)' : `${order.shippingCost} ج.م`}
💵 إجمالي المبلغ المطلوب تحصيله: ${order.totalAmount} ج.م
━━━━━━━━━━━━━━━━━━━
📅 تاريخ الطلب: ${order.createdAtFormatted}`;
}
