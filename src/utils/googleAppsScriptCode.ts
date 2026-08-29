/**
 * Google Apps Script Code (Code.gs)
 * Ready to copy & deploy as Web App on Google Sheets
 */

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * ==========================================================================
 * PRETTYWOMAN3 - SERVERLESS E-COMMERCE GOOGLE APPS SCRIPT (Code.gs)
 * نظام إدارة ومزامنة الطلبات والمتجر الإلكتروني المتكامل عبر جوجل شيت
 * متوافق 100% مع لوحة التحكم وقاعدة بيانات MySQL
 * ==========================================================================
 */

// إعدادات أسماء أوراق العمل
var ORDERS_SHEET_NAME = "Orders";
var SETTINGS_SHEET_NAME = "Settings";

// أعمدة ورقة الطلبات المعتمدة (15 عموداً شاملاً لكافة تفاصيل الأوردر والدرجات)
var ORDERS_HEADERS = [
  "كود الطلب",
  "تاريخ ووقت الطلب",
  "اسم العميل",
  "رقم الهاتف 1",
  "رقم الهاتف 2",
  "المحافظة",
  "العنوان بالتفصيل",
  "الكمية",
  "درجات الفاونديشن (الألوان)",
  "الهدية المجانية",
  "سعر المنتج (ج.م)",
  "مصاريف الشحن (ج.م)",
  "الإجمالي المطلوب تحصيله (ج.م)",
  "ملاحظات العميل",
  "حالة الطلب"
];

// الحالات المسموحة للطلبات مع القائمة المنسدلة
var STATUS_OPTIONS = ["جديد", "جاري الشحن", "تم التوصيل", "ملغي"];

/**
 * معالج طلبات GET
 */
function doGet(e) {
  return handleRequest(e);
}

/**
 * معالج طلبات POST
 */
function doPost(e) {
  return handleRequest(e);
}

/**
 * معالجة الطلبات المركزية مع قفل التزامن (Concurrency & LockService)
 */
function handleRequest(e) {
  var lock = LockService.getScriptLock();
  // انتظار القفل لمدة تصل إلى 15 ثانية لمنع تداخل الأوردرات أثناء الحمل العالي
  try {
    lock.waitLock(15000);
  } catch (err) {
    return jsonResponse({
      status: "error",
      message: "الخادم مشغول حالياً، يرجى المحاولة مرة أخرى بعد ثوانٍ (Server busy / Lock timeout)"
    });
  }

  try {
    // التأكد من تهيئة الشيت وتنسيقه تلقائياً
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    initializeSheets(ss);

    // استخراج المعاملات سواء عبر URL Query أو عبر Body JSON
    var params = {};
    if (e && e.parameter) {
      for (var key in e.parameter) {
        params[key] = e.parameter[key];
      }
    }

    if (e && e.postData && e.postData.contents) {
      try {
        var postJson = JSON.parse(e.postData.contents);
        for (var pKey in postJson) {
          params[pKey] = postJson[pKey];
        }
      } catch (jsonErr) {
        // ليس JSON صالحاً، الاعتماد على المعاملات العادية
      }
    }

    var action = params.action || "getOrders";

    // التوجيه حسب الإجراء المطلوب
    switch (action) {
      case "addOrder":
        return addOrder(ss, params);

      case "getOrders":
        return getOrders(ss);

      case "updateStatus":
        return updateOrderStatus(ss, params);

      case "getSettings":
        return getSettings(ss);

      case "updateSettings":
        return updateSettings(ss, params);

      case "ping":
        return jsonResponse({
          status: "success",
          message: "Google Sheets Web App متصل بنجاح وجاهز لاستقبال وتحديث الطلبات!",
          timestamp: new Date().toISOString()
        });

      default:
        return jsonResponse({
          status: "error",
          message: "إجراء غير معروف: " + action
        });
    }

  } catch (error) {
    return jsonResponse({
      status: "error",
      message: error.toString()
    });
  } finally {
    // فك القفل دائماً
    lock.releaseLock();
  }
}

/**
 * دالة إرجاع JSON نظيفة مع رأس ContentService.MimeType.JSON
 */
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * التهيئة التلقائية للأوراق والعناوين والاتجاه من اليمين لليسار مع التنسيقات الجمالية
 */
function initializeSheets(ss) {
  // 1. ورقة الطلبات Orders
  var ordersSheet = ss.getSheetByName(ORDERS_SHEET_NAME);
  if (!ordersSheet) {
    ordersSheet = ss.insertSheet(ORDERS_SHEET_NAME);
    ordersSheet.appendRow(ORDERS_HEADERS);
    ordersSheet.setFrozenRows(1);
    ordersSheet.setRightToLeft(true);
    
    // تنسيق ترويسة الجدول باللون الوردي الداكن لمتجر PrettyWoman3
    var headerRange = ordersSheet.getRange(1, 1, 1, ORDERS_HEADERS.length);
    headerRange.setBackground("#E11D48"); // Rose-600
    headerRange.setFontColor("#FFFFFF");
    headerRange.setFontWeight("bold");
    headerRange.setFontFamily("Cairo");
    headerRange.setFontSize(11);
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");

    // ضبط ارتفاع سطر الترويسة
    ordersSheet.setRowHeight(1, 40);
  } else {
    // إذا كانت الورقة موجودة مسبقاً، تأكد من وجود ترويسة
    if (ordersSheet.getLastRow() === 0) {
      ordersSheet.appendRow(ORDERS_HEADERS);
      ordersSheet.setFrozenRows(1);
      ordersSheet.setRightToLeft(true);
    }
  }

  // 2. ورقة الإعدادات Settings
  var settingsSheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SETTINGS_SHEET_NAME);
    settingsSheet.appendRow(["المفتاح (Key)", "القيمة (Value)", "الوصف"]);
    settingsSheet.setFrozenRows(1);
    settingsSheet.setRightToLeft(true);

    var defaultSettings = [
      ["storeName", "prettywoman3", "اسم المتجر"],
      ["pixelId", "", "معرف بيكسل فيسبوك Meta Pixel ID"],
      ["dashboardPassword", "admin", "كلمة سر لوحة التحكم"],
      ["storePhone1", "01018898852", "رقم واتساب خدمة العملاء 1"],
      ["storePhone2", "01123456789", "رقم واتساب الدعم 2"],
      ["shippingDefault", "50", "مصاريف الشحن الافتراضية للقطعة"],
      ["currency", "ج.م", "العملة الرسمية"]
    ];

    for (var i = 0; i < defaultSettings.length; i++) {
      settingsSheet.appendRow(defaultSettings[i]);
    }

    var sHeaderRange = settingsSheet.getRange(1, 1, 1, 3);
    sHeaderRange.setBackground("#1E293B");
    sHeaderRange.setFontColor("#FFFFFF");
    sHeaderRange.setFontWeight("bold");
    sHeaderRange.setFontFamily("Cairo");
    sHeaderRange.setHorizontalAlignment("center");
  }
}

/**
 * استخراج خريطة الأعمدة ديناميكياً لدعم الشيتات المنشأة حديثاً أو القديمة
 */
function getHeaderMap(sheet) {
  var headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var title = String(headers[i] || "").trim();
    if (title) {
      map[title] = i + 1; // 1-based index
    }
  }
  return map;
}

/**
 * تنسيق درجات الفاونديشن كنص واضح لكل قطعة
 */
function formatShadesForSheet(shadesRaw, quantity) {
  if (!shadesRaw) return "درجة قياسية";

  var shadesArr = [];
  if (Array.isArray(shadesRaw)) {
    shadesArr = shadesRaw;
  } else if (typeof shadesRaw === "string") {
    var trimmed = shadesRaw.trim();
    if (trimmed.charAt(0) === "[" && trimmed.charAt(trimmed.length - 1) === "]") {
      try {
        var parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) shadesArr = parsed;
      } catch (e) {}
    }
    if (shadesArr.length === 0) {
      if (trimmed.indexOf(" ، ") !== -1) {
        shadesArr = trimmed.split(" ، ");
      } else if (trimmed.indexOf(",") !== -1) {
        shadesArr = trimmed.split(",");
      } else if (trimmed.indexOf("\\n") !== -1) {
        shadesArr = trimmed.split("\\n");
      } else {
        shadesArr = [trimmed];
      }
    }
  }

  shadesArr = shadesArr.map(function(s) { return String(s).trim(); }).filter(function(s) { return s.length > 0; });

  if (shadesArr.length === 0) return "درجة قياسية";

  if (shadesArr.length === 1 && (quantity === 1 || !quantity)) {
    return shadesArr[0];
  }

  // في حالة قطعتين أو 3 قطع، تنسيق تفصيلي لكل قطعة
  var pieces = [];
  for (var i = 0; i < shadesArr.length; i++) {
    pieces.push("قطعة " + (i + 1) + ": " + shadesArr[i]);
  }
  return pieces.join(" | ");
}

/**
 * إضافة طلب جديد إلى شيت Orders
 */
function addOrder(ss, params) {
  var sheet = ss.getSheetByName(ORDERS_SHEET_NAME);
  if (!sheet) {
    initializeSheets(ss);
    sheet = ss.getSheetByName(ORDERS_SHEET_NAME);
  }

  var headerMap = getHeaderMap(sheet);

  // توليد كود الطلب الفريد
  var randomNum = Math.floor(100000 + Math.random() * 900000);
  var orderId = params.orderId || ("ORDER-" + randomNum);

  // تنسيق التاريخ بالعربي بتوقيت مصر Africa/Cairo
  var dateStr = params.createdAtFormatted || formatArabicCairoDateNow();

  var customerName = params.customerName || "";
  var phone1 = String(params.phone1 || "").trim();
  var phone2 = String(params.phone2 || "").trim();
  var governorate = params.governorate || "";
  var address = params.address || "";
  var quantity = Number(params.quantity) || 1;

  // تفصيل الدرجات والهدية
  var shadesFormatted = formatShadesForSheet(params.shades, quantity);
  var giftChoice = params.giftChoice || "كحل أسود كاجال ضد الماء";

  var productPrice = Number(params.productPrice) || (quantity === 1 ? 230 : (quantity === 2 ? 460 : 660));
  var shippingCost = Number(params.shippingCost !== undefined ? params.shippingCost : (quantity >= 2 ? 0 : 50));
  var totalAmount = Number(params.totalAmount) || (productPrice + shippingCost);
  var notes = params.notes || "";
  var status = params.status || "جديد";

  // تحضير سطر البيانات حسب الأعمدة المعتمدة
  var rowData;
  if (headerMap["درجات الفاونديشن (الألوان)"]) {
    // الشيت المحدث مع 15 عموداً مستقلاً
    rowData = [
      orderId,
      dateStr,
      customerName,
      "'" + phone1, // علامة ' لمنع تحويل الرقم إلى صيغة علمية والحفاظ على الصفر بالبداية
      phone2 ? "'" + phone2 : "",
      governorate,
      address,
      quantity,
      shadesFormatted,
      giftChoice,
      productPrice,
      shippingCost,
      totalAmount,
      notes,
      status
    ];
  } else {
    // توافق مع الشيتات القديمة التي تدمج التفاصيل في اسم المنتج
    var combinedProduct = "فاونديشن مونايا (" + quantity + " قطع) | " + shadesFormatted + " | الهدية: " + giftChoice;
    rowData = [
      orderId,
      dateStr,
      customerName,
      "'" + phone1,
      phone2 ? "'" + phone2 : "",
      governorate,
      address,
      combinedProduct,
      quantity,
      productPrice,
      shippingCost,
      totalAmount,
      notes,
      status
    ];
  }

  sheet.appendRow(rowData);
  var lastRow = sheet.getLastRow();

  // تنسيق السطر المضاف (خط، محاذاة، تلوين خفيف)
  try {
    var rowRange = sheet.getRange(lastRow, 1, 1, rowData.length);
    rowRange.setFontFamily("Cairo");
    rowRange.setFontSize(10);
    rowRange.setVerticalAlignment("middle");
    sheet.setRowHeight(lastRow, 32);

    // تلوين الأسطر بالتبادل
    if (lastRow % 2 === 0) {
      rowRange.setBackground("#FFF8F9"); // Rose tint
    } else {
      rowRange.setBackground("#FFFFFF");
    }

    // إضافة قائمة منسدلة لحالة الطلب (Data Validation)
    var statusCol = headerMap["حالة الطلب"] || (headerMap["درجات الفاونديشن (الألوان)"] ? 15 : 14);
    var statusCell = sheet.getRange(lastRow, statusCol);
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(STATUS_OPTIONS, true)
      .setAllowInvalid(false)
      .build();
    statusCell.setDataValidation(rule);
  } catch (styleErr) {
    // لا يؤثر على نجاح حفظ البيانات
  }

  return jsonResponse({
    status: "success",
    message: "تم تسجيل الطلب بنجاح في جوجل شيت",
    order: {
      id: orderId,
      rowNumber: lastRow,
      createdAtFormatted: dateStr,
      customerName: customerName,
      phone1: phone1,
      phone2: phone2,
      governorate: governorate,
      address: address,
      quantity: quantity,
      shades: shadesFormatted,
      giftChoice: giftChoice,
      productPrice: productPrice,
      shippingCost: shippingCost,
      totalAmount: totalAmount,
      notes: notes,
      status: status
    }
  });
}

/**
 * جلب جميع الطلبات من ورقة Orders
 */
function getOrders(ss) {
  var sheet = ss.getSheetByName(ORDERS_SHEET_NAME);
  if (!sheet) {
    return jsonResponse({ status: "success", orders: [] });
  }

  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return jsonResponse({ status: "success", orders: [] });
  }

  var headerMap = getHeaderMap(sheet);
  var orders = [];

  // البدء من الصف الثاني لتخطي الترويسة
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var orderId = String(row[0] || "");
    if (!orderId) continue;

    var orderObj = {
      rowNumber: i + 1,
      id: orderId,
      createdAtFormatted: String(row[1] || ""),
      customerName: String(row[2] || ""),
      phone1: String(row[3] || "").replace(/^'/, ""),
      phone2: String(row[4] || "").replace(/^'/, ""),
      governorate: String(row[5] || ""),
      address: String(row[6] || "")
    };

    if (headerMap["درجات الفاونديشن (الألوان)"]) {
      orderObj.quantity = Number(row[7]) || 1;
      orderObj.shades = String(row[8] || "");
      orderObj.giftChoice = String(row[9] || "");
      orderObj.productPrice = Number(row[10]) || 0;
      orderObj.shippingCost = Number(row[11]) || 0;
      orderObj.totalAmount = Number(row[12]) || 0;
      orderObj.notes = String(row[13] || "");
      orderObj.status = String(row[14] || "جديد");
      orderObj.productName = "كريم أساس بريتي وومان الأصلي";
    } else {
      orderObj.productName = String(row[7] || "");
      orderObj.quantity = Number(row[8]) || 1;
      orderObj.productPrice = Number(row[9]) || 0;
      orderObj.shippingCost = Number(row[10]) || 0;
      orderObj.totalAmount = Number(row[11]) || 0;
      orderObj.notes = String(row[12] || "");
      orderObj.status = String(row[13] || "جديد");
      orderObj.shades = "";
      orderObj.giftChoice = "";
    }

    orders.push(orderObj);
  }

  // ترتيب عكسي (الأحدث أولاً)
  orders.reverse();

  return jsonResponse({
    status: "success",
    count: orders.length,
    orders: orders
  });
}

/**
 * تحديث حالة طلب معين في الشيت
 */
function updateOrderStatus(ss, params) {
  var sheet = ss.getSheetByName(ORDERS_SHEET_NAME);
  if (!sheet) {
    return jsonResponse({ status: "error", message: "ورقة الطلبات غير موجودة" });
  }

  var orderId = params.orderId || params.id;
  var newStatus = params.status;
  var rowNumber = Number(params.rowNumber);

  if (!newStatus) {
    return jsonResponse({ status: "error", message: "الحالة الجديدة مطلوبة" });
  }

  var headerMap = getHeaderMap(sheet);
  var statusCol = headerMap["حالة الطلب"] || (headerMap["درجات الفاونديشن (الألوان)"] ? 15 : 14);

  // إذا تم إرسال رقم الصف مباشرة
  if (rowNumber && rowNumber > 1 && rowNumber <= sheet.getLastRow()) {
    var currentId = sheet.getRange(rowNumber, 1).getValue();
    if (!orderId || currentId == orderId) {
      sheet.getRange(rowNumber, statusCol).setValue(newStatus);
      return jsonResponse({
        status: "success",
        message: "تم تحديث حالة الطلب رقم " + rowNumber + " إلى " + newStatus
      });
    }
  }

  // البحث عن الطلب بمعرفه (orderId)
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(orderId)) {
      sheet.getRange(i + 1, statusCol).setValue(newStatus);
      return jsonResponse({
        status: "success",
        message: "تم تحديث حالة الطلب " + orderId + " إلى " + newStatus,
        rowNumber: i + 1
      });
    }
  }

  return jsonResponse({
    status: "error",
    message: "لم يتم العثور على الطلب: " + orderId
  });
}

/**
 * جلب إعدادات المتجر من ورقة Settings
 */
function getSettings(ss) {
  var sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet) {
    initializeSheets(ss);
    sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  }

  var data = sheet.getDataRange().getValues();
  var settings = {};
  for (var i = 1; i < data.length; i++) {
    var key = String(data[i][0]).trim();
    var val = String(data[i][1]).trim();
    if (key) {
      settings[key] = val;
    }
  }

  return jsonResponse({
    status: "success",
    settings: settings
  });
}

/**
 * تحديث إعدادات المتجر في ورقة Settings
 */
function updateSettings(ss, params) {
  var sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet) {
    initializeSheets(ss);
    sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  }

  var data = sheet.getDataRange().getValues();
  var updated = [];

  for (var key in params) {
    if (key === "action") continue;
    var found = false;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === key) {
        sheet.getRange(i + 1, 2).setValue(params[key]);
        found = true;
        updated.push(key);
        break;
      }
    }
    // إذا لم يكن المفتاح موجوداً يتم إضافته كصف جديد
    if (!found) {
      sheet.appendRow([key, params[key], "إعداد مخصص"]);
      updated.push(key);
    }
  }

  return jsonResponse({
    status: "success",
    message: "تم حفظ الإعدادات بنجاح",
    updatedKeys: updated
  });
}

/**
 * تنسيق التاريخ والوقت بالعربي بتوقيت مصر (Africa/Cairo)
 * الصيغة: الخميس، 28 أغسطس 2026 - 10:30 م
 */
function formatArabicCairoDateNow() {
  var months = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];
  var days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  var d = new Date();
  var dateStr = Utilities.formatDate(d, "Africa/Cairo", "u-d-M-yyyy-h-m-a");
  var parts = dateStr.split("-");
  
  var dayNum = parts[1];
  var monthNum = Number(parts[2]) - 1;
  var yearNum = parts[3];
  var hourNum = parts[4];
  var minNum = parts[5].length === 1 ? "0" + parts[5] : parts[5];
  var ampm = parts[6].toLowerCase() === "pm" ? "م" : "ص";

  var dayName = days[d.getDay()];
  var monthName = months[monthNum];

  return dayName + "، " + dayNum + " " + monthName + " " + yearNum + " - " + hourNum + ":" + minNum + " " + ampm;
}
`;
