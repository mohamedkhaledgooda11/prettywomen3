/**
 * Custom Arabic Date Formatter (Africa/Cairo timezone)
 * Strictly formats date as: الخميس، 28 أغسطس 2026 - 10:30 م
 */

const ARABIC_DAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت'
];

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر'
];

export function formatArabicCairoDate(dateInput: Date | number = new Date()): string {
  const date = typeof dateInput === 'number' ? new Date(dateInput) : dateInput;

  try {
    // Format using Cairo timezone
    const cairoDateStr = date.toLocaleString('en-US', {
      timeZone: 'Africa/Cairo',
      hour12: true,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      weekday: 'short'
    });

    const cairoDate = new Date(date.toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
    const dayName = ARABIC_DAYS[cairoDate.getDay()];
    const dayNumber = cairoDate.getDate();
    const monthName = ARABIC_MONTHS[cairoDate.getMonth()];
    const year = cairoDate.getFullYear();

    let hours = cairoDate.getHours();
    const minutes = cairoDate.getMinutes().toString().padStart(2, '0');
    const period = hours >= 12 ? 'م' : 'ص';
    hours = hours % 12;
    if (hours === 0) hours = 12;

    return `${dayName}، ${dayNumber} ${monthName} ${year} - ${hours}:${minutes} ${period}`;
  } catch {
    // Fallback if timezone conversion fails
    const dayName = ARABIC_DAYS[date.getDay()];
    const dayNumber = date.getDate();
    const monthName = ARABIC_MONTHS[date.getMonth()];
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const period = hours >= 12 ? 'م' : 'ص';
    hours = hours % 12;
    if (hours === 0) hours = 12;

    return `${dayName}، ${dayNumber} ${monthName} ${year} - ${hours}:${minutes} ${period}`;
  }
}
