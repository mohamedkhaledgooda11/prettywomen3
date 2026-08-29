/**
 * PHP & MySQL Backend Code Strings
 * Provides ready-to-copy and ready-to-download code for:
 * 1. config.php
 * 2. api.php
 * 3. schema.sql
 */

export const PHP_CONFIG_CODE = `<?php
/**
 * ==============================================================================
 * PRETTYWOMAN3 - PHP & MYSQL BACKEND CONFIGURATION (config.php)
 * ملف الإعدادات والاتصال بقاعدة البيانات وإدارة الرؤوس والتنسيق العربي
 * ==============================================================================
 */

// 1. تفعيل أو إيقاف إظهار الأخطاء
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

// 5. رؤوس CORS للسماح بالاتصال من واجهة المتجر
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
            initDatabaseTables($pdo);
        } catch (PDOException $e) {
            // محاولة إنشاء قاعدة البيانات إذا لم تكن موجودة
            if ($e->getCode() == 1049) {
                try {
                    $rootDsn = sprintf('mysql:host=%s;port=%s;charset=%s', DB_HOST, DB_PORT, DB_CHARSET);
                    $tempPdo = new PDO($rootDsn, DB_USER, DB_PASS, $options);
                    $tempPdo->exec("CREATE DATABASE IF NOT EXISTS \`" . DB_NAME . "\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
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
 * دالة التهيئة التلقائية لجداول قاعدة البيانات
 * @param PDO $pdo
 */
function initDatabaseTables($pdo) {
    // 1. جدول الطلبات (Orders Table)
    $ordersSql = "CREATE TABLE IF NOT EXISTS \`orders\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`order_code\` VARCHAR(50) NOT NULL UNIQUE,
        \`created_at_formatted\` VARCHAR(150) NOT NULL,
        \`created_at_timestamp\` BIGINT NOT NULL,
        \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        \`customer_name\` VARCHAR(255) NOT NULL,
        \`phone1\` VARCHAR(30) NOT NULL,
        \`phone2\` VARCHAR(30) NULL DEFAULT '',
        \`governorate\` VARCHAR(100) NOT NULL,
        \`address\` TEXT NOT NULL,
        \`product_name\` TEXT NOT NULL,
        \`quantity\` INT NOT NULL DEFAULT 1,
        \`shades\` TEXT NULL,
        \`gift_choice\` VARCHAR(255) NULL DEFAULT '',
        \`product_price\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`shipping_cost\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`total_amount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`notes\` TEXT NULL,
        \`status\` ENUM('جديد', 'جاري الشحن', 'تم التوصيل', 'ملغي') NOT NULL DEFAULT 'جديد',
        INDEX \`idx_order_code\` (\`order_code\`),
        INDEX \`idx_phone1\` (\`phone1\`),
        INDEX \`idx_status\` (\`status\`),
        INDEX \`idx_created_at\` (\`created_at\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

    // 2. جدول الإعدادات (Settings Table)
    $settingsSql = "CREATE TABLE IF NOT EXISTS \`settings\` (
        \`key_name\` VARCHAR(100) PRIMARY KEY,
        \`key_value\` TEXT NOT NULL,
        \`description\` VARCHAR(255) NULL,
        \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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

    $insStmt = $pdo->prepare("INSERT INTO \`settings\` (\`key_name\`, \`key_value\`, \`description\`) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE \`description\` = VALUES(\`description\`)");
    foreach ($defaultSettings as $setting) {
        $insStmt->execute($setting);
    }
}

/**
 * دالة قراءة المعاملات المستقبلة
 * @return array
 */
function getRequestParams() {
    $params = [];

    if (!empty($_GET)) {
        $params = array_merge($params, $_GET);
    }

    if (!empty($_POST)) {
        $params = array_merge($params, $_POST);
    }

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
 * إرسال استجابة JSON موحدة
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
 * تنسيق التاريخ والوقت الحالي بالعربي بتوقيت مصر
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
`;

export const PHP_API_CODE = `<?php
/**
 * ==============================================================================
 * PRETTYWOMAN3 - PHP REST API (api.php)
 * واجهة برمجة التطبيقات لمعالجة الطلبات، التحديثات، والإحصائيات
 * مدعومة بنظام المزامنة الفورية مع Google Sheets Web App
 * ==============================================================================
 */

// تضمين ملف الإعدادات وقاعدة البيانات
require_once __DIR__ . '/config.php';

// الحصول على اتصال قاعدة البيانات
$pdo = getDbConnection();

// استخراج المعاملات المرسلة
$params = getRequestParams();
$action = isset($params['action']) ? trim($params['action']) : (isset($_GET['action']) ? trim($_GET['action']) : 'getOrders');

// توجيه الطلب حسب الإجراء المطلوب
switch ($action) {

    case 'addOrder':
        handleAddOrder($pdo, $params);
        break;

    case 'getOrders':
        handleGetOrders($pdo, $params);
        break;

    case 'updateStatus':
        handleUpdateStatus($pdo, $params);
        break;

    case 'getSettings':
        handleGetSettings($pdo);
        break;

    case 'updateSettings':
        handleUpdateSettings($pdo, $params);
        break;

    case 'stats':
        handleGetStats($pdo);
        break;

    case 'testGoogleSheet':
        handleTestGoogleSheet($pdo, $params);
        break;

    case 'syncToGoogleSheet':
        handleSyncToGoogleSheet($pdo, $params);
        break;

    case 'ping':
        sendJsonResponse('success', [
            'database' => 'connected',
            'server_time_cairo' => formatArabicCairoDateNow(),
            'php_version' => PHP_VERSION,
            'store' => STORE_NAME
        ], 'اتصال PHP و MySQL نشط ويعمل بنجاح');
        break;

    default:
        sendJsonResponse('error', null, 'إجراء غير معروف: ' . htmlspecialchars($action), 400);
        break;
}

/**
 * معالجة إضافة طلب جديد
 */
function handleAddOrder($pdo, $params) {
    $customerName = isset($params['customerName']) ? trim($params['customerName']) : '';
    $phone1 = isset($params['phone1']) ? trim($params['phone1']) : '';
    $phone2 = isset($params['phone2']) ? trim($params['phone2']) : '';
    $governorate = isset($params['governorate']) ? trim($params['governorate']) : '';
    $address = isset($params['address']) ? trim($params['address']) : '';

    if (empty($customerName)) {
        sendJsonResponse('error', null, 'اسم العميل مطلوب', 422);
    }
    if (empty($phone1)) {
        sendJsonResponse('error', null, 'رقم الهاتف الأساسي مطلوب', 422);
    }
    if (empty($governorate)) {
        sendJsonResponse('error', null, 'المحافظة مطلوبة', 422);
    }
    if (empty($address)) {
        sendJsonResponse('error', null, 'العنوان بالتفصيل مطلوب', 422);
    }

    $orderId = isset($params['orderId']) && !empty($params['orderId'])
        ? trim($params['orderId'])
        : ('ORDER-' . mt_rand(100000, 999999));

    $chkStmt = $pdo->prepare("SELECT COUNT(*) FROM \`orders\` WHERE \`order_code\` = ?");
    $chkStmt->execute([$orderId]);
    if ($chkStmt->fetchColumn() > 0) {
        $orderId = 'ORDER-' . mt_rand(100000, 999999);
    }

    $now = time();
    $createdAtFormatted = isset($params['createdAtFormatted']) && !empty($params['createdAtFormatted'])
        ? $params['createdAtFormatted']
        : formatArabicCairoDateNow($now);

    $quantity = isset($params['quantity']) ? max(1, min(3, (int)$params['quantity'])) : 1;
    
    // حساب أسعار الباقات لمتجر prettywoman3
    $defaultPrice = ($quantity === 1) ? 230 : (($quantity === 2) ? 460 : 660);
    $defaultShipping = ($quantity >= 2) ? 0 : 50;

    $productPrice = isset($params['productPrice']) ? (float)$params['productPrice'] : $defaultPrice;
    $shippingCost = isset($params['shippingCost']) ? (float)$params['shippingCost'] : $defaultShipping;
    $totalAmount = isset($params['totalAmount']) ? (float)$params['totalAmount'] : ($productPrice + $shippingCost);

    $productName = isset($params['productName']) ? trim($params['productName']) : 'فاونديشن مونايا (Monaya Foundation)';
    
    $shadesStr = '';
    if (isset($params['shades'])) {
        if (is_array($params['shades'])) {
            $shadesStr = implode(' ، ', $params['shades']);
        } else {
            $shadesStr = trim($params['shades']);
        }
    }

    $giftChoice = isset($params['giftChoice']) ? trim($params['giftChoice']) : 'كحل أسود كاجال ضد الماء';
    $notes = isset($params['notes']) ? trim($params['notes']) : '';
    $status = 'جديد';

    $sql = "INSERT INTO \`orders\` (
        \`order_code\`, \`created_at_formatted\`, \`created_at_timestamp\`,
        \`customer_name\`, \`phone1\`, \`phone2\`,
        \`governorate\`, \`address\`, \`product_name\`,
        \`quantity\`, \`shades\`, \`gift_choice\`,
        \`product_price\`, \`shipping_cost\`, \`total_amount\`,
        \`notes\`, \`status\`
    ) VALUES (
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?
    )";

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $orderId, $createdAtFormatted, $now,
            $customerName, $phone1, $phone2,
            $governorate, $address, $productName,
            $quantity, $shadesStr, $giftChoice,
            $productPrice, $shippingCost, $totalAmount,
            $notes, $status
        ]);

        $dbId = $pdo->lastInsertId();

        $createdOrder = [
            'id' => $orderId,
            'dbId' => (int)$dbId,
            'createdAtFormatted' => $createdAtFormatted,
            'createdAtTimestamp' => $now,
            'customerName' => $customerName,
            'phone1' => $phone1,
            'phone2' => $phone2,
            'governorate' => $governorate,
            'address' => $address,
            'productName' => $productName,
            'quantity' => $quantity,
            'shades' => $shadesStr ? explode(' ، ', $shadesStr) : [],
            'giftChoice' => $giftChoice,
            'productPrice' => $productPrice,
            'shippingCost' => $shippingCost,
            'totalAmount' => $totalAmount,
            'notes' => $notes,
            'status' => $status
        ];

        // المزامنة التلقائية مع جوجل شيت (Google Sheets Web App Auto-Sync)
        $syncedToGoogleSheet = false;
        $googleSheetUrl = '';
        try {
            $gStmt = $pdo->prepare("SELECT \`key_value\` FROM \`settings\` WHERE \`key_name\` IN ('googleSheetWebhookUrl', 'googleSheetUrl') AND \`key_value\` != '' LIMIT 1");
            $gStmt->execute();
            $gRow = $gStmt->fetch();
            if ($gRow && !empty(trim($gRow['key_value']))) {
                $googleSheetUrl = trim($gRow['key_value']);
            }
        } catch (Exception $e) {}

        if (!empty($googleSheetUrl) && filter_var($googleSheetUrl, FILTER_VALIDATE_URL)) {
            $syncedToGoogleSheet = syncOrderToGoogleSheet([
                'action' => 'addOrder',
                'orderId' => $orderId,
                'createdAtFormatted' => $createdAtFormatted,
                'customerName' => $customerName,
                'phone1' => $phone1,
                'phone2' => $phone2,
                'governorate' => $governorate,
                'address' => $address,
                'productName' => $productName,
                'quantity' => $quantity,
                'shades' => $shadesStr,
                'giftChoice' => $giftChoice,
                'productPrice' => $productPrice,
                'shippingCost' => $shippingCost,
                'totalAmount' => $totalAmount,
                'notes' => $notes,
                'status' => $status
            ], $googleSheetUrl);
        }

        sendJsonResponse('success', [
            'order' => $createdOrder,
            'syncedToGoogleSheet' => $syncedToGoogleSheet
        ], 'تم تسجيل الطلب بنجاح في قاعدة بيانات MySQL' . ($syncedToGoogleSheet ? ' وتمت مزامنته تلقائياً مع جوجل شيت 📊' : ''), 201);

    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل حفظ الطلب: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الطلبات
 */
function handleGetOrders($pdo, $params) {
    $where = [];
    $binds = [];

    if (!empty($params['status']) && $params['status'] !== 'all') {
        $where[] = "\`status\` = ?";
        $binds[] = $params['status'];
    }

    if (!empty($params['search'])) {
        $searchTerm = '%' . trim($params['search']) . '%';
        $where[] = "(\`order_code\` LIKE ? OR \`customer_name\` LIKE ? OR \`phone1\` LIKE ? OR \`governorate\` LIKE ?)";
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
    }

    $whereClause = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';
    $limit = isset($params['limit']) ? (int)$params['limit'] : 500;
    $offset = isset($params['offset']) ? (int)$params['offset'] : 0;

    $sql = "SELECT * FROM \`orders\` {$whereClause} ORDER BY \`id\` DESC LIMIT {$limit} OFFSET {$offset}";

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($binds);
        $rows = $stmt->fetchAll();

        $orders = [];
        foreach ($rows as $row) {
            $shadesRaw = !empty($row['shades']) ? trim($row['shades']) : '';
            $shadesArray = [];
            if ($shadesRaw !== '') {
                if (substr($shadesRaw, 0, 1) === '[' && substr($shadesRaw, -1) === ']') {
                    $decoded = json_decode($shadesRaw, true);
                    if (is_array($decoded)) {
                        $shadesArray = $decoded;
                    }
                }
                if (empty($shadesArray)) {
                    if (strpos($shadesRaw, ' ، ') !== false) {
                        $shadesArray = explode(' ، ', $shadesRaw);
                    } elseif (strpos($shadesRaw, ',') !== false) {
                        $shadesArray = explode(',', $shadesRaw);
                    } elseif (strpos($shadesRaw, "\\n") !== false) {
                        $shadesArray = explode("\\n", $shadesRaw);
                    } else {
                        $shadesArray = [$shadesRaw];
                    }
                }
                $shadesArray = array_values(array_filter(array_map('trim', $shadesArray)));
            }

            $orders[] = [
                'id' => $row['order_code'],
                'dbId' => (int)$row['id'],
                'createdAtFormatted' => $row['created_at_formatted'],
                'createdAtTimestamp' => (int)$row['created_at_timestamp'],
                'customerName' => $row['customer_name'],
                'phone1' => $row['phone1'],
                'phone2' => $row['phone2'],
                'governorate' => $row['governorate'],
                'address' => $row['address'],
                'productName' => $row['product_name'],
                'quantity' => (int)$row['quantity'],
                'shades' => $shadesArray,
                'giftChoice' => $row['gift_choice'],
                'productPrice' => (float)$row['product_price'],
                'shippingCost' => (float)$row['shipping_cost'],
                'totalAmount' => (float)$row['total_amount'],
                'notes' => $row['notes'],
                'status' => $row['status']
            ];
        }

        sendJsonResponse('success', [
            'count' => count($orders),
            'orders' => $orders
        ], 'تم جلب الطلبات بنجاح');

    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل جلب الطلبات: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة تحديث حالة الطلب
 */
function handleUpdateStatus($pdo, $params) {
    $orderId = isset($params['orderId']) ? trim($params['orderId']) : (isset($params['id']) ? trim($params['id']) : '');
    $newStatus = isset($params['status']) ? trim($params['status']) : '';

    $allowedStatuses = ['جديد', 'جاري الشحن', 'تم التوصيل', 'ملغي'];

    if (empty($orderId)) {
        sendJsonResponse('error', null, 'كود الطلب مطلوب', 422);
    }

    if (!in_array($newStatus, $allowedStatuses)) {
        sendJsonResponse('error', null, 'حالة غير صالحة', 422);
    }

    try {
        $stmt = $pdo->prepare("UPDATE \`orders\` SET \`status\` = ? WHERE \`order_code\` = ? OR \`id\` = ?");
        $stmt->execute([$newStatus, $orderId, $orderId]);

        sendJsonResponse('success', [
            'orderId' => $orderId,
            'status' => $newStatus
        ], "تم تحديث حالة الطلب إلى {$newStatus}");
    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل تحديث الحالة: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الإعدادات
 */
function handleGetSettings($pdo) {
    try {
        $stmt = $pdo->query("SELECT \`key_name\`, \`key_value\` FROM \`settings\`");
        $rows = $stmt->fetchAll();

        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['key_name']] = $row['key_value'];
        }

        sendJsonResponse('success', [
            'settings' => $settings
        ], 'تم جلب الإعدادات بنجاح');
    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل جلب الإعدادات: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة تحديث الإعدادات
 */
function handleUpdateSettings($pdo, $params) {
    $updatedKeys = [];
    $stmt = $pdo->prepare("INSERT INTO \`settings\` (\`key_name\`, \`key_value\`) VALUES (?, ?) ON DUPLICATE KEY UPDATE \`key_value\` = VALUES(\`key_value\`)");

    try {
        $pdo->beginTransaction();
        foreach ($params as $key => $val) {
            if ($key === 'action') continue;
            $stmt->execute([$key, (string)$val]);
            $updatedKeys[] = $key;
        }
        $pdo->commit();

        sendJsonResponse('success', [
            'updatedKeys' => $updatedKeys
        ], 'تم حفظ الإعدادات بنجاح');
    } catch (PDOException $e) {
        $pdo->rollBack();
        sendJsonResponse('error', null, 'فشل حفظ الإعدادات: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الإحصائيات
 */
function handleGetStats($pdo) {
    try {
        $stmt = $pdo->query("SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN \`status\` = 'جديد' THEN 1 ELSE 0 END) as new_orders,
            SUM(CASE WHEN \`status\` = 'جاري الشحن' THEN 1 ELSE 0 END) as shipping_orders,
            SUM(CASE WHEN \`status\` = 'تم التوصيل' THEN 1 ELSE 0 END) as delivered_orders,
            SUM(CASE WHEN \`status\` = 'ملغي' THEN 1 ELSE 0 END) as canceled_orders,
            COALESCE(SUM(CASE WHEN \`status\` != 'ملغي' THEN \`total_amount\` ELSE 0 END), 0) as total_revenue
        FROM \`orders\`");
        $stats = $stmt->fetch();

        sendJsonResponse('success', [
            'totalOrders' => (int)$stats['total'],
            'newOrders' => (int)$stats['new_orders'],
            'shipping' => (int)$stats['shipping_orders'],
            'delivered' => (int)$stats['delivered_orders'],
            'canceled' => (int)$stats['canceled_orders'],
            'totalRevenue' => (float)$stats['total_revenue']
        ], 'تم جلب الإحصائيات بنجاح');
    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل جلب الإحصائيات: ' . $e->getMessage(), 500);
    }
}

/**
 * دالة إرسال الطلب إلى تطبيق ويب جوجل شيت
 */
function syncOrderToGoogleSheet($payloadData, $sheetUrl) {
    if (empty($sheetUrl) || !filter_var($sheetUrl, FILTER_VALIDATE_URL)) {
        return false;
    }

    $jsonString = json_encode($payloadData, JSON_UNESCAPED_UNICODE);

    if (function_exists('curl_init')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $sheetUrl);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonString);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: text/plain;charset=utf-8',
            'Accept: application/json'
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        if (defined('CURLOPT_POSTREDIR')) {
            curl_setopt($ch, CURLOPT_POSTREDIR, 3);
        }
        curl_setopt($ch, CURLOPT_MAXREDIRS, 5);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 4);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($response && ($httpCode === 200 || $httpCode === 302)) {
            $decoded = json_decode($response, true);
            if ($decoded && isset($decoded['status']) && $decoded['status'] === 'success') {
                return true;
            }
            if ($httpCode === 200) {
                return true;
            }
        }
    } else {
        $options = [
            'http' => [
                'header'  => "Content-Type: text/plain;charset=utf-8\\r\\n",
                'method'  => 'POST',
                'content' => $jsonString,
                'timeout' => 5,
                'ignore_errors' => true
            ]
        ];
        $context = stream_context_create($options);
        $res = @file_get_contents($sheetUrl, false, $context);
        if ($res !== false) {
            return true;
        }
    }

    return false;
}

/**
 * اختبار الاتصال بتطبيق ويب جوجل شيت (Ping Test)
 */
function handleTestGoogleSheet($pdo, $params) {
    $url = isset($params['url']) ? trim($params['url']) : '';

    if (empty($url)) {
        try {
            $gStmt = $pdo->prepare("SELECT \`key_value\` FROM \`settings\` WHERE \`key_name\` IN ('googleSheetWebhookUrl', 'googleSheetUrl') AND \`key_value\` != '' LIMIT 1");
            $gStmt->execute();
            $gRow = $gStmt->fetch();
            if ($gRow && !empty(trim($gRow['key_value']))) {
                $url = trim($gRow['key_value']);
            }
        } catch (Exception $e) {}
    }

    if (empty($url) || !filter_var($url, FILTER_VALIDATE_URL)) {
        sendJsonResponse('error', null, 'يرجى إدخال رابط صالح لتطبيق ويب جوجل شيت (Web App URL)', 422);
    }

    $ok = syncOrderToGoogleSheet(['action' => 'ping'], $url);

    if ($ok) {
        sendJsonResponse('success', [
            'url' => $url,
            'connected' => true
        ], 'تم الاتصال بتطبيق ويب جوجل شيت بنجاح! الشيت متصل ومفعل لاستقبال الطلبات.');
    } else {
        sendJsonResponse('error', [
            'url' => $url,
            'connected' => false
        ], 'تعذر الاتصال بتطبيق ويب جوجل شيت. يرجى التأكد من نشر الكود كـ Web App واختيار Who has access: Anyone.', 502);
    }
}

/**
 * مزامنة طلب أو كافة الطلبات يدوياً مع جوجل شيت
 */
function handleSyncToGoogleSheet($pdo, $params) {
    $url = isset($params['url']) ? trim($params['url']) : '';
    if (empty($url)) {
        try {
            $gStmt = $pdo->prepare("SELECT \`key_value\` FROM \`settings\` WHERE \`key_name\` IN ('googleSheetWebhookUrl', 'googleSheetUrl') AND \`key_value\` != '' LIMIT 1");
            $gStmt->execute();
            $gRow = $gStmt->fetch();
            if ($gRow && !empty(trim($gRow['key_value']))) {
                $url = trim($gRow['key_value']);
            }
        } catch (Exception $e) {}
    }

    if (empty($url) || !filter_var($url, FILTER_VALIDATE_URL)) {
        sendJsonResponse('error', null, 'رابط تطبيق ويب جوجل شيت غير مسجل في قاعدة البيانات أو غير صالح', 422);
    }

    $orderId = isset($params['orderId']) ? trim($params['orderId']) : '';
    if (!empty($orderId)) {
        $stmt = $pdo->prepare("SELECT * FROM \`orders\` WHERE \`order_code\` = ? OR \`id\` = ? LIMIT 1");
        $stmt->execute([$orderId, $orderId]);
        $order = $stmt->fetch();
        if (!$order) {
            sendJsonResponse('error', null, 'الطلب غير موجود بقاعدة البيانات', 404);
        }

        $ok = syncOrderToGoogleSheet([
            'action' => 'addOrder',
            'orderId' => $order['order_code'],
            'createdAtFormatted' => $order['created_at_formatted'],
            'customerName' => $order['customer_name'],
            'phone1' => $order['phone1'],
            'phone2' => $order['phone2'],
            'governorate' => $order['governorate'],
            'address' => $order['address'],
            'productName' => $order['product_name'],
            'quantity' => (int)$order['quantity'],
            'shades' => $order['shades'],
            'giftChoice' => $order['gift_choice'],
            'productPrice' => (float)$order['product_price'],
            'shippingCost' => (float)$order['shipping_cost'],
            'totalAmount' => (float)$order['total_amount'],
            'notes' => $order['notes'],
            'status' => $order['status']
        ], $url);

        if ($ok) {
            sendJsonResponse('success', ['orderId' => $orderId], "تم إرسال الطلب ({$orderId}) بنجاح إلى جوجل شيت 📊");
        } else {
            sendJsonResponse('error', null, "فشل إرسال الطلب ({$orderId}) إلى جوجل شيت", 502);
        }
    } else {
        $stmt = $pdo->query("SELECT * FROM \`orders\` ORDER BY \`id\` DESC LIMIT 100");
        $orders = $stmt->fetchAll();
        $syncedCount = 0;

        foreach ($orders as $order) {
            $ok = syncOrderToGoogleSheet([
                'action' => 'addOrder',
                'orderId' => $order['order_code'],
                'createdAtFormatted' => $order['created_at_formatted'],
                'customerName' => $order['customer_name'],
                'phone1' => $order['phone1'],
                'phone2' => $order['phone2'],
                'governorate' => $order['governorate'],
                'address' => $order['address'],
                'productName' => $order['product_name'],
                'quantity' => (int)$order['quantity'],
                'shades' => $order['shades'],
                'giftChoice' => $order['gift_choice'],
                'productPrice' => (float)$order['product_price'],
                'shippingCost' => (float)$order['shipping_cost'],
                'totalAmount' => (float)$order['total_amount'],
                'notes' => $order['notes'],
                'status' => $order['status']
            ], $url);

            if ($ok) $syncedCount++;
        }

        sendJsonResponse('success', [
            'syncedCount' => $syncedCount,
            'total' => count($orders)
        ], "تمت مزامنة {$syncedCount} من أصل " . count($orders) . " طلب مع جوجل شيت بنجاح 📊");
    }
}
`;

export const MYSQL_SCHEMA_CODE = `-- ==============================================================================
-- PRETTYWOMAN3 - MYSQL DATABASE SCHEMA (schema.sql)
-- هيكل قاعدة بيانات متجر prettywoman3 لجدول الطلبات وجدول الإعدادات
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS \`u743646196_prettywoman3\`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE \`u743646196_prettywoman3\`;

-- 1. جدول الطلبات الرئيسي (orders)
DROP TABLE IF EXISTS \`orders\`;
CREATE TABLE \`orders\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_code\` VARCHAR(50) NOT NULL UNIQUE,
  \`created_at_formatted\` VARCHAR(150) NOT NULL,
  \`created_at_timestamp\` BIGINT NOT NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  \`customer_name\` VARCHAR(255) NOT NULL,
  \`phone1\` VARCHAR(30) NOT NULL,
  \`phone2\` VARCHAR(30) NULL DEFAULT '',
  \`governorate\` VARCHAR(100) NOT NULL,
  \`address\` TEXT NOT NULL,
  \`product_name\` TEXT NOT NULL,
  \`quantity\` INT NOT NULL DEFAULT 1,
  \`shades\` TEXT NULL,
  \`gift_choice\` VARCHAR(255) NULL DEFAULT '',
  \`product_price\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  \`shipping_cost\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  \`total_amount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  \`notes\` TEXT NULL,
  \`status\` ENUM('جديد', 'جاري الشحن', 'تم التوصيل', 'ملغي') NOT NULL DEFAULT 'جديد',
  
  INDEX \`idx_order_code\` (\`order_code\`),
  INDEX \`idx_customer_name\` (\`customer_name\`(50)),
  INDEX \`idx_phone1\` (\`phone1\`),
  INDEX \`idx_governorate\` (\`governorate\`),
  INDEX \`idx_status\` (\`status\`),
  INDEX \`idx_created_at\` (\`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. جدول إعدادات المتجر (settings)
DROP TABLE IF EXISTS \`settings\`;
CREATE TABLE \`settings\` (
  \`key_name\` VARCHAR(100) PRIMARY KEY,
  \`key_value\` TEXT NOT NULL,
  \`description\` VARCHAR(255) NULL,
  \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. إدراج الإعدادات الافتراضية
INSERT INTO \`settings\` (\`key_name\`, \`key_value\`, \`description\`) VALUES
('storeName', 'prettywoman3', 'اسم المتجر'),
('pixelId', '', 'معرف بيكسل فيسبوك Meta Pixel ID'),
('dashboardPassword', 'admin', 'كلمة سر لوحة التحكم'),
('storePhone1', '01018898852', 'رقم واتساب خدمة العملاء 1'),
('storePhone2', '01123456789', 'رقم الدعم الإضافي 2'),
('shippingDefault', '50', 'مصاريف الشحن الافتراضية للقطعة الواحدة'),
('currency', 'ج.م', 'رمز العملة الرسمية'),
('googleSheetWebhookUrl', '', 'رابط تطبيق ويب جوجل شيت Web App URL لمزامنة الأوردرات تلقائياً')
ON DUPLICATE KEY UPDATE \`key_value\` = VALUES(\`key_value\`);
`;
