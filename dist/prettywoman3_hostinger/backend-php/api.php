<?php
/**
 * ==============================================================================
 * PRETTYWOMAN3 - PHP REST API (api.php)
 * واجهة برمجة التطبيقات لمعالجة الطلبات، التحديثات، والإحصائيات
 * ==============================================================================
 */

// تضمين ملف الإعدادات وقاعدة البيانات
require_once __DIR__ . '/config.php';

// الحصول على اتصال قاعدة البيانات
$pdo = getDbConnection();

// استخراج المعاملات المرسلة
$params = getRequestParams();
$action = isset($params['action']) ? trim($params['action']) : (isset($_GET['action']) ? trim($_GET['action']) : 'getOrders');

// توجيه الطلب حسب الإجراء المطلوب (Action Router)
switch ($action) {

    // --------------------------------------------------------------------------
    // 1. إضافة طلب جديد (addOrder)
    // --------------------------------------------------------------------------
    case 'addOrder':
        handleAddOrder($pdo, $params);
        break;

    // --------------------------------------------------------------------------
    // 2. جلب الطلبات مع دعم الفلترة والبحث (getOrders)
    // --------------------------------------------------------------------------
    case 'getOrders':
        handleGetOrders($pdo, $params);
        break;

    // --------------------------------------------------------------------------
    // 3. تحديث حالة الطلب (updateStatus)
    // --------------------------------------------------------------------------
    case 'updateStatus':
        handleUpdateStatus($pdo, $params);
        break;

    // --------------------------------------------------------------------------
    // 4. جلب إعدادات المتجر (getSettings)
    // --------------------------------------------------------------------------
    case 'getSettings':
        handleGetSettings($pdo);
        break;

    // --------------------------------------------------------------------------
    // 5. حفظ وتحديث إعدادات المتجر (updateSettings)
    // --------------------------------------------------------------------------
    case 'updateSettings':
        handleUpdateSettings($pdo, $params);
        break;

    // --------------------------------------------------------------------------
    // 6. جلب إحصائيات لوحة التحكم (stats)
    // --------------------------------------------------------------------------
    case 'stats':
        handleGetStats($pdo);
        break;

    // --------------------------------------------------------------------------
    // 7. فحص الاتصال بالخادم وقاعدة البيانات (ping)
    // --------------------------------------------------------------------------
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
    // التحقق من الحقول الأساسية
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

    // تجهيز كود الطلب الفريد
    $orderId = isset($params['orderId']) && !empty($params['orderId'])
        ? trim($params['orderId'])
        : ('ORDER-' . mt_rand(100000, 999999));

    // التأكد من عدم تكرار الكود
    $chkStmt = $pdo->prepare("SELECT COUNT(*) FROM `orders` WHERE `order_code` = ?");
    $chkStmt->execute([$orderId]);
    if ($chkStmt->fetchColumn() > 0) {
        $orderId = 'ORDER-' . mt_rand(100000, 999999);
    }

    // التاريخ بتوقيت القاهرة
    $now = time();
    $createdAtFormatted = isset($params['createdAtFormatted']) && !empty($params['createdAtFormatted'])
        ? $params['createdAtFormatted']
        : formatArabicCairoDateNow($now);

    // تفاصيل المنتج والدرجات والهدية
    $quantity = isset($params['quantity']) ? max(1, min(3, (int)$params['quantity'])) : 1;
    
    // حساب أسعار الباقات الرسمية لمتجر prettywoman3
    // 1 قطعة: 230 + 50 شحن = 280
    // 2 قطعة: 460 (شحن مجاني)
    // 3 قطع: 660 (شحن مجاني)
    $defaultPrice = ($quantity === 1) ? 230 : (($quantity === 2) ? 460 : 660);
    $defaultShipping = ($quantity >= 2) ? 0 : 50;

    $productPrice = isset($params['productPrice']) ? (float)$params['productPrice'] : $defaultPrice;
    $shippingCost = isset($params['shippingCost']) ? (float)$params['shippingCost'] : $defaultShipping;
    $totalAmount = isset($params['totalAmount']) ? (float)$params['totalAmount'] : ($productPrice + $shippingCost);

    $productName = isset($params['productName']) ? trim($params['productName']) : 'فاونديشن مونايا (Monaya Foundation)';
    
    // تجهيز الدرجات المختارة
    $shadesStr = '';
    if (isset($params['shades'])) {
        if (is_array($params['shades'])) {
            $shadesStr = implode(' ، ', $params['shades']);
        } else {
            $shadesStr = trim($params['shades']);
        }
    }

    // الهدية المختارة
    $giftChoice = isset($params['giftChoice']) ? trim($params['giftChoice']) : 'كحل أسود كاجال ضد الماء';
    $notes = isset($params['notes']) ? trim($params['notes']) : '';
    $status = 'جديد';

    // تنفيذ الإدخال داخل جدول orders
    $sql = "INSERT INTO `orders` (
        `order_code`, `created_at_formatted`, `created_at_timestamp`,
        `customer_name`, `phone1`, `phone2`,
        `governorate`, `address`, `product_name`,
        `quantity`, `shades`, `gift_choice`,
        `product_price`, `shipping_cost`, `total_amount`,
        `notes`, `status`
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

        sendJsonResponse('success', [
            'order' => $createdOrder
        ], 'تم تسجيل الطلب بنجاح في قاعدة بيانات MySQL', 201);

    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل حفظ الطلب: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الطلبات مع خيارات الفلترة
 */
function handleGetOrders($pdo, $params) {
    $where = [];
    $binds = [];

    // فلترة الحالة
    if (!empty($params['status']) && $params['status'] !== 'all') {
        $where[] = "`status` = ?";
        $binds[] = $params['status'];
    }

    // البحث في كود الطلب أو اسم العميل أو الهاتف أو المحافظة
    if (!empty($params['search'])) {
        $searchTerm = '%' . trim($params['search']) . '%';
        $where[] = "(`order_code` LIKE ? OR `customer_name` LIKE ? OR `phone1` LIKE ? OR `governorate` LIKE ?)";
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
        $binds[] = $searchTerm;
    }

    $whereClause = !empty($where) ? ('WHERE ' . implode(' AND ', $where)) : '';

    $limit = isset($params['limit']) ? (int)$params['limit'] : 500;
    $offset = isset($params['offset']) ? (int)$params['offset'] : 0;

    $sql = "SELECT * FROM `orders` {$whereClause} ORDER BY `id` DESC LIMIT {$limit} OFFSET {$offset}";

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($binds);
        $rows = $stmt->fetchAll();

        $orders = [];
        foreach ($rows as $row) {
            $shadesArray = !empty($row['shades']) ? explode(' ، ', $row['shades']) : [];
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

        // جلب إحصائيات سريعة
        $countStmt = $pdo->query("SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN `status` = 'جديد' THEN 1 ELSE 0 END) as new_orders,
            SUM(CASE WHEN `status` = 'جاري الشحن' THEN 1 ELSE 0 END) as shipping_orders,
            SUM(CASE WHEN `status` = 'تم التوصيل' THEN 1 ELSE 0 END) as delivered_orders,
            SUM(CASE WHEN `status` = 'ملغي' THEN 1 ELSE 0 END) as canceled_orders,
            COALESCE(SUM(CASE WHEN `status` != 'ملغي' THEN `total_amount` ELSE 0 END), 0) as total_revenue
        FROM `orders`");
        $stats = $countStmt->fetch();

        sendJsonResponse('success', [
            'count' => count($orders),
            'orders' => $orders,
            'stats' => [
                'total' => (int)$stats['total'],
                'newOrders' => (int)$stats['new_orders'],
                'shipping' => (int)$stats['shipping_orders'],
                'delivered' => (int)$stats['delivered_orders'],
                'canceled' => (int)$stats['canceled_orders'],
                'totalRevenue' => (float)$stats['total_revenue']
            ]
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
        sendJsonResponse('error', null, 'حالة غير صالحة. الحالات المسموحة: ' . implode('، ', $allowedStatuses), 422);
    }

    try {
        $stmt = $pdo->prepare("UPDATE `orders` SET `status` = ? WHERE `order_code` = ? OR `id` = ?");
        $stmt->execute([$newStatus, $orderId, $orderId]);

        if ($stmt->rowCount() > 0) {
            sendJsonResponse('success', [
                'orderId' => $orderId,
                'status' => $newStatus
            ], "تم تحديث حالة الطلب {$orderId} إلى '{$newStatus}' بنجاح");
        } else {
            sendJsonResponse('error', null, "لم يتم العثور على الطلب {$orderId} أو لم تتغير الحالة", 404);
        }
    } catch (PDOException $e) {
        sendJsonResponse('error', null, 'فشل تحديث الحالة: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الإعدادات
 */
function handleGetSettings($pdo) {
    try {
        $stmt = $pdo->query("SELECT `key_name`, `key_value` FROM `settings`");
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
 * معالجة تحديث إعدادات المتجر
 */
function handleUpdateSettings($pdo, $params) {
    $updatedKeys = [];
    $stmt = $pdo->prepare("INSERT INTO `settings` (`key_name`, `key_value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `key_value` = VALUES(`key_value`)");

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
        ], 'تم حفظ الإعدادات بنجاح في قاعدة البيانات');
    } catch (PDOException $e) {
        $pdo->rollBack();
        sendJsonResponse('error', null, 'فشل حفظ الإعدادات: ' . $e->getMessage(), 500);
    }
}

/**
 * معالجة جلب الإحصائيات الشاملة
 */
function handleGetStats($pdo) {
    try {
        $stmt = $pdo->query("SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN `status` = 'جديد' THEN 1 ELSE 0 END) as new_orders,
            SUM(CASE WHEN `status` = 'جاري الشحن' THEN 1 ELSE 0 END) as shipping_orders,
            SUM(CASE WHEN `status` = 'تم التوصيل' THEN 1 ELSE 0 END) as delivered_orders,
            SUM(CASE WHEN `status` = 'ملغي' THEN 1 ELSE 0 END) as canceled_orders,
            COALESCE(SUM(CASE WHEN `status` != 'ملغي' THEN `total_amount` ELSE 0 END), 0) as total_revenue
        FROM `orders`");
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
