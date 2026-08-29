<?php
/**
 * ==============================================================================
 * PRETTYWOMAN3 - PHP & MYSQL BACKEND CONFIGURATION (config.php)
 * ملف الإعدادات والاتصال بقاعدة البيانات وإدارة الرؤوس والتنسيق العربي
 * ==============================================================================
 */

// 1. تفعيل عرض الأخطاء أثناء التطوير (يمكن تعطيلها في بيئة الإنتاج)
ini_set('display_errors', 0);
error_reporting(E_ALL);

// 2. ضبط المنطقة الزمنية رسمياً على توقيت مصر (Africa/Cairo)
date_default_timezone_set('Africa/Cairo');

// 3. إعدادات بيانات الاتصال بقاعدة بيانات MySQL
// تم ضبطها لبيانات قاعدة بيانات هوستنجر (Hostinger)
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'u743646196_prettywoman3');
define('DB_USER', getenv('DB_USER') ?: 'u743646196_prettywoman3');
define('DB_PASS', getenv('DB_PASS') ?: 'Mohamed2022@551998@');
define('DB_CHARSET', 'utf8mb4');

// 4. إعدادات المتجر الافتراضية
define('STORE_NAME', 'prettywoman3');
define('STORE_DEFAULT_PASSWORD', 'admin');

// 5. رؤوس CORS للسماح بالاتصال من واجهة المتجر من أي دومين أو لوكال هوست
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-API-KEY');
header('Content-Type: application/json; charset=UTF-8');

// التعامل مع طلبات فحص الصلاحية CORS Pre-flight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

/**
 * دالة إنشاء أو جلب كائن الاتصال بقاعدة البيانات PDO
 * مع الحماية من حقن SQL ودعم الأحرف العربية بالكامل
 * 
 * @return PDO
 */
function getDbConnection() {
    static $pdo = null;

    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_PORT,
            DB_NAME,
            DB_CHARSET
        );

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
        ];

        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
            // التأكد من وجود الجداول تلقائياً بدون الحاجة لإنشائها يدوياً
            initDatabaseTables($pdo);
        } catch (PDOException $e) {
            // محاولة إنشاء قاعدة البيانات إذا لم تكن موجودة
            if ($e->getCode() == 1049) {
                try {
                    $rootDsn = sprintf('mysql:host=%s;port=%s;charset=%s', DB_HOST, DB_PORT, DB_CHARSET);
                    $tempPdo = new PDO($rootDsn, DB_USER, DB_PASS, $options);
                    $tempPdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
                    initDatabaseTables($pdo);
                    return $pdo;
                } catch (Exception $innerEx) {
                    sendJsonResponse('error', null, 'فشل الاتصال بقاعدة البيانات: ' . $e->getMessage(), 500);
                }
            }
            sendJsonResponse('error', null, 'فشل الاتصال بقاعدة البيانات: ' . $e->getMessage(), 500);
        }
    }

    return $pdo;
}

/**
 * دالة التهيئة التلقائية لجداول قاعدة البيانات (Auto Schema Migration)
 * تنشئ الجداول تلقائياً بمجرد تشغيل الـ API لأول مرة
 * 
 * @param PDO $pdo
 */
function initDatabaseTables($pdo) {
    // 1. جدول الطلبات (Orders Table)
    $ordersSql = "CREATE TABLE IF NOT EXISTS `orders` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `order_code` VARCHAR(50) NOT NULL UNIQUE,
        `created_at_formatted` VARCHAR(150) NOT NULL,
        `created_at_timestamp` BIGINT NOT NULL,
        `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
        `customer_name` VARCHAR(255) NOT NULL,
        `phone1` VARCHAR(30) NOT NULL,
        `phone2` VARCHAR(30) NULL DEFAULT '',
        `governorate` VARCHAR(100) NOT NULL,
        `address` TEXT NOT NULL,
        `product_name` TEXT NOT NULL,
        `quantity` INT NOT NULL DEFAULT 1,
        `shades` TEXT NULL,
        `gift_choice` VARCHAR(255) NULL DEFAULT '',
        `product_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `shipping_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `total_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `notes` TEXT NULL,
        `status` ENUM('جديد', 'جاري الشحن', 'تم التوصيل', 'ملغي') NOT NULL DEFAULT 'جديد',
        INDEX `idx_order_code` (`order_code`),
        INDEX `idx_phone1` (`phone1`),
        INDEX `idx_status` (`status`),
        INDEX `idx_created_at` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

    // 2. جدول الإعدادات (Settings Table)
    $settingsSql = "CREATE TABLE IF NOT EXISTS `settings` (
        `key_name` VARCHAR(100) PRIMARY KEY,
        `key_value` TEXT NOT NULL,
        `description` VARCHAR(255) NULL,
        `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

    $pdo->exec($ordersSql);
    $pdo->exec($settingsSql);

    // زراعة الإعدادات الافتراضية والتأكد من وجود مفتاح googleSheetWebhookUrl
    $defaultSettings = [
        ['storeName', 'prettywoman3', 'اسم المتجر'],
        ['pixelId', '', 'معرف بيكسل فيسبوك Meta Pixel ID'],
        ['dashboardPassword', 'admin', 'كلمة سر لوحة التحكم'],
        ['storePhone1', '01018898852', 'رقم خدمة العملاء الأساسي'],
        ['storePhone2', '01123456789', 'رقم الدعم الإضافي'],
        ['shippingDefault', '50', 'مصاريف الشحن الافتراضية للقطعة'],
        ['currency', 'ج.م', 'العملة الرسمية للمتجر'],
        ['googleSheetWebhookUrl', '', 'رابط تطبيق ويب جوجل شيت Web App URL لمزامنة الطلبات تلقائياً مع Google Sheets']
    ];

    $insStmt = $pdo->prepare("INSERT INTO `settings` (`key_name`, `key_value`, `description`) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE `description` = VALUES(`description`)");
    foreach ($defaultSettings as $setting) {
        $insStmt->execute($setting);
    }
}

/**
 * دالة قراءة المعاملات المستقبلة سواء كانت عبر JSON Body أو $_POST أو $_GET
 * 
 * @return array
 */
function getRequestParams() {
    $params = [];

    // دمج معاملات GET
    if (!empty($_GET)) {
        $params = array_merge($params, $_GET);
    }

    // دمج معاملات POST
    if (!empty($_POST)) {
        $params = array_merge($params, $_POST);
    }

    // فحص مدخلات JSON عبر php://input
    $rawInput = file_get_contents('php://input');
    if (!empty($rawInput)) {
        $jsonData = json_decode($rawInput, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($jsonData)) {
            $params = array_merge($params, $jsonData);
        }
    }

    return $params;
}

/**
 * إرسال استجابة JSON موحدة ومنظمة
 * 
 * @param string $status 'success' أو 'error'
 * @param mixed $data البيانات المرجعة
 * @param string $message رسالة توضيحية
 * @param int $httpCode كود استجابة HTTP
 */
function sendJsonResponse($status, $data = null, $message = '', $httpCode = 200) {
    http_response_code($httpCode);
    $response = [
        'status' => $status,
        'timestamp' => time(),
        'message' => $message
    ];

    if ($data !== null) {
        if (is_array($data) && isset($data['orders'])) {
            $response = array_merge($response, $data);
        } else {
            $response['data'] = $data;
        }
    }

    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

/**
 * تنسيق التاريخ والوقت الحالي بالعربي بتوقيت القاهرة
 * مثال: الخميس، 28 أغسطس 2026 - 10:30 م
 * 
 * @param int|null $timestamp
 * @return string
 */
function formatArabicCairoDateNow($timestamp = null) {
    $ts = $timestamp ?: time();

    $days = [
        0 => 'الأحد',
        1 => 'الإثنين',
        2 => 'الثلاثاء',
        3 => 'الأربعاء',
        4 => 'الخميس',
        5 => 'الجمعة',
        6 => 'السبت'
    ];

    $months = [
        1 => 'يناير',
        2 => 'فبراير',
        3 => 'مارس',
        4 => 'أبريل',
        5 => 'مايو',
        6 => 'يونيو',
        7 => 'يوليو',
        8 => 'أغسطس',
        9 => 'سبتمبر',
        10 => 'أكتوبر',
        11 => 'نوفمبر',
        12 => 'ديسمبر'
    ];

    $w = (int)date('w', $ts);
    $dayName = $days[$w];

    $dayNum = date('j', $ts);
    $monthNum = (int)date('n', $ts);
    $monthName = $months[$monthNum];
    $year = date('Y', $ts);

    $hour12 = date('g', $ts);
    $minute = date('i', $ts);
    $ampm = date('A', $ts) === 'PM' ? 'م' : 'ص';

    return "{$dayName}، {$dayNum} {$monthName} {$year} - {$hour12}:{$minute} {$ampm}";
}
