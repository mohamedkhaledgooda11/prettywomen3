-- ==============================================================================
-- PRETTYWOMAN3 - MYSQL DATABASE SCHEMA (schema.sql)
-- هيكل قاعدة بيانات متجر prettywoman3 لجدول الطلبات وجدول الإعدادات
-- متوافق بالكامل مع MySQL 5.7+ و MySQL 8.x و MariaDB
-- ==============================================================================

-- 1. إنشاء قاعدة البيانات مع الترميز العربي الكامل utf8mb4_unicode_ci
CREATE DATABASE IF NOT EXISTS `u743646196_prettywoman3`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `u743646196_prettywoman3`;

-- 2. جدول الطلبات الرئيسي (orders)
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT 'المعرف التلقائي للطلب',
  `order_code` VARCHAR(50) NOT NULL UNIQUE COMMENT 'كود الطلب المعروض للعميل مثل ORDER-123456',
  `created_at_formatted` VARCHAR(150) NOT NULL COMMENT 'التاريخ والوقت بالعربي بتوقيت مصر',
  `created_at_timestamp` BIGINT NOT NULL COMMENT 'طابع الوقت بالملي ثانية أو الثواني',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'تاريخ ووقت النظام SQL',
  `customer_name` VARCHAR(255) NOT NULL COMMENT 'اسم العميل ثلاثي',
  `phone1` VARCHAR(30) NOT NULL COMMENT 'رقم الهاتف الأساسي',
  `phone2` VARCHAR(30) NULL DEFAULT '' COMMENT 'رقم هاتف إضافي',
  `governorate` VARCHAR(100) NOT NULL COMMENT 'المحافظة',
  `address` TEXT NOT NULL COMMENT 'العنوان التفصيلي للعميل',
  `product_name` TEXT NOT NULL COMMENT 'اسم المنتج وتفاصيل العرض',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT 'الكمية (1 أو 2 أو 3 قطع)',
  `shades` TEXT NULL COMMENT 'الدرجات المختارة مفصولة بفواصل',
  `gift_choice` VARCHAR(255) NULL DEFAULT '' COMMENT 'الهدية المجانية المختارة',
  `product_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'سعر المنتجات بالجنيه المصري',
  `shipping_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'مصاريف الشحن (مجاناً للعروض)',
  `total_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'المبلغ الإجمالي المستحق عند الاستلام',
  `notes` TEXT NULL COMMENT 'ملاحظات وتوصيات خاصة من العميل',
  `status` ENUM('جديد', 'جاري الشحن', 'تم التوصيل', 'ملغي') NOT NULL DEFAULT 'جديد' COMMENT 'حالة معالجة الطلب',
  
  -- فهارس للبحث والفلترة السريعة
  INDEX `idx_order_code` (`order_code`),
  INDEX `idx_customer_name` (`customer_name`(50)),
  INDEX `idx_phone1` (`phone1`),
  INDEX `idx_governorate` (`governorate`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='جدول طلبات متجر prettywoman3';

-- 3. جدول إعدادات المتجر (settings)
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `key_name` VARCHAR(100) PRIMARY KEY COMMENT 'مفتاح الإعداد',
  `key_value` TEXT NOT NULL COMMENT 'قيمة الإعداد',
  `description` VARCHAR(255) NULL COMMENT 'وصف الإعداد',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'تاريخ آخر تعديل'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='جدول إعدادات متجر prettywoman3';

-- 4. إدراج الإعدادات الافتراضية
INSERT INTO `settings` (`key_name`, `key_value`, `description`) VALUES
('storeName', 'prettywoman3', 'اسم المتجر'),
('pixelId', '', 'معرف بيكسل فيسبوك Meta Pixel ID'),
('dashboardPassword', 'admin', 'كلمة سر لوحة التحكم'),
('storePhone1', '01018898852', 'رقم واتساب خدمة العملاء 1'),
('storePhone2', '01123456789', 'رقم الدعم الإضافي 2'),
('shippingDefault', '50', 'مصاريف الشحن الافتراضية للقطعة الواحدة'),
('currency', 'ج.م', 'رمز العملة الرسمية'),
('googleSheetWebhookUrl', '', 'رابط تطبيق ويب جوجل شيت Web App URL لمزامنة الأوردرات تلقائياً')
ON DUPLICATE KEY UPDATE `key_value` = VALUES(`key_value`);

-- 5. إدراج نماذج طلبات تجريبية أولية لاختبار لوحة التحكم فوراً
INSERT INTO `orders` (
  `order_code`, `created_at_formatted`, `created_at_timestamp`, `customer_name`, `phone1`, `phone2`,
  `governorate`, `address`, `product_name`, `quantity`, `shades`, `gift_choice`,
  `product_price`, `shipping_cost`, `total_amount`, `notes`, `status`
) VALUES
('ORDER-748921', 'الخميس، 27 أغسطس 2026 - 05:30 م', 1787844600, 'سارة أحمد محمود', '01098765432', '01234567890', 'القاهرة', 'مدينة نصر - الحي السابع - عمارة 14 الدور الثالث', 'فاونديشن مونايا (Monaya Foundation)', 2, '1 - فاتح (Light) ، 2 - وسط (Medium)', 'كحل أسود كاجال ضد الماء', 460.00, 0.00, 460.00, 'التسليم بعد الساعة 5 مساءً لو سمحتم', 'جديد'),
('ORDER-639144', 'الأربعاء، 26 أغسطس 2026 - 02:15 م', 1787753700, 'مريم حسن إبراهيم', '01154321987', '', 'الجيزة', 'الدقي - شارع مصدق أمام بنك مصر', 'فاونديشن مونايا (Monaya Foundation)', 1, '2 - وسط (Medium)', 'آيلاينر سائل أسود ثابت دقيق', 230.00, 50.00, 280.00, '', 'جاري الشحن'),
('ORDER-512879', 'الثلاثاء، 25 أغسطس 2026 - 11:40 ص', 1787658000, 'نورهان عبد الرحمن', '01278901234', '01011223344', 'الإسكندرية', 'سموحة - ش فوزي معاذ بجوار مسجد علي بن أبي طالب', 'فاونديشن مونايا (Monaya Foundation)', 3, '1 - فاتح (Light) ، 1 - فاتح (Light) ، 2 - وسط (Medium)', 'كحل أسود كاجال ضد الماء', 660.00, 0.00, 660.00, 'يرجى الاتصال قبل الوصول بنصف ساعة', 'تم التوصيل');
