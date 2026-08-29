import React, { useState, useEffect } from 'react';
import { Order, StoreSettings } from '../types';
import {
  fetchAllOrders,
  updateOrderStatus,
  saveLocalSettings,
  getLocalSettings,
  pingPhpBackend,
  getResolvedPhpApiUrl,
  fetchSettingsFromBackend,
  saveSettingsToBackend,
  testGoogleSheetConnection,
  syncOrdersToGoogleSheet
} from '../utils/storage';
import { GOOGLE_APPS_SCRIPT_CODE } from '../utils/googleAppsScriptCode';
import {
  PHP_CONFIG_CODE,
  PHP_API_CODE,
  MYSQL_SCHEMA_CODE
} from '../utils/phpBackendCode';
import {
  Lock,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  Filter,
  Settings,
  FileCode,
  Download,
  Printer,
  Phone,
  MessageCircle,
  Copy,
  Check,
  Eye,
  LogOut,
  Sliders,
  DollarSign,
  TrendingUp,
  Package,
  Layers,
  Sparkles,
  ExternalLink,
  Database,
  Server,
  Code2,
  Terminal,
  Activity,
  MapPin,
  Gift,
  FileText,
  Palette,
  Share2
} from 'lucide-react';
import { getShadeInfo, normalizeShades, generateOrderSlipText } from '../utils/orderUtils';

interface DashboardPageProps {
  onBackToHome: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onBackToHome }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Tab navigation
  const [activeTab, setActiveTab] = useState<'orders' | 'settings' | 'codegs' | 'php_mysql'>('orders');

  // PHP & MySQL Subtabs: 'config' | 'api' | 'schema'
  const [phpSubTab, setPhpSubTab] = useState<'config' | 'api' | 'schema'>('config');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Connection testing state
  const [testApiUrl, setTestApiUrl] = useState('');
  const [pingLoading, setPingLoading] = useState(false);
  const [pingResult, setPingResult] = useState<{ success: boolean; message: string; details?: any } | null>(null);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<'php_mysql' | 'google_sheets' | 'local'>('local');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Settings State
  const [settings, setSettings] = useState<StoreSettings>(getLocalSettings());
  const [settingsSavedMessage, setSettingsSavedMessage] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Google Sheet Testing & Syncing State
  const [sheetTesting, setSheetTesting] = useState(false);
  const [sheetTestResult, setSheetTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [sheetSyncing, setSheetSyncing] = useState(false);
  const [sheetSyncResult, setSheetSyncResult] = useState<{ success: boolean; message: string; syncedCount?: number } | null>(null);
  const [orderSyncingId, setOrderSyncingId] = useState<string | null>(null);

  // Code.gs Copy state
  const [codeCopied, setCodeCopied] = useState(false);
  const [slipCopied, setSlipCopied] = useState(false);
  const [tableSlipCopiedId, setTableSlipCopiedId] = useState<string | null>(null);

  // Copy order slip text for courier/WhatsApp
  const handleCopyOrderSlip = (order: Order, isTable: boolean = false) => {
    const text = generateOrderSlipText(order);
    navigator.clipboard.writeText(text);
    if (isTable) {
      setTableSlipCopiedId(order.id);
      setTimeout(() => setTableSlipCopiedId(null), 2500);
    } else {
      setSlipCopied(true);
      setTimeout(() => setSlipCopied(false), 2500);
    }
  };

  // Sync testApiUrl when settings change or fallback to auto-detected URL
  useEffect(() => {
    const autoUrl = getResolvedPhpApiUrl();
    if (!testApiUrl) {
      setTestApiUrl(settings.phpApiUrl || autoUrl);
    }
  }, [settings.phpApiUrl]);

  // Helper to trigger direct file download
  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Helper to copy text to clipboard with feedback
  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 3000);
  };

  // Ping backend test
  const handleTestConnection = async () => {
    setPingLoading(true);
    setPingResult(null);
    try {
      const targetUrl = testApiUrl.trim() || settings.phpApiUrl;
      const res = await pingPhpBackend(targetUrl);
      setPingResult(res);
    } catch (e: any) {
      setPingResult({
        success: false,
        message: `فشل الاتصال: ${e.message || 'خطأ غير متوقع'}`
      });
    } finally {
      setPingLoading(false);
    }
  };

  // Check login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === settings.dashboardPassword || passwordInput === 'admin') {
      setIsAuthenticated(true);
      setLoginError('');
      loadOrders();
    } else {
      setLoginError('كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى');
    }
  };

  // Load orders and synchronize database settings
  const loadOrders = async () => {
    setLoading(true);
    try {
      const [orderResult, settingsResult] = await Promise.allSettled([
        fetchAllOrders(),
        fetchSettingsFromBackend()
      ]);

      if (orderResult.status === 'fulfilled') {
        setOrders(orderResult.value.orders);
        setSource(orderResult.value.source);
      }

      if (settingsResult.status === 'fulfilled' && settingsResult.value?.settings) {
        setSettings(settingsResult.value.settings);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto refresh every 20 seconds as requested in prompt
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      loadOrders();
    }, 20000);
    return () => clearInterval(interval);
  }, [isAuthenticated, settings.googleSheetWebhookUrl]);

  // Handle status update
  const handleStatusChange = async (orderId: string, newStatus: Order['status'], rowNumber?: number) => {
    await updateOrderStatus(orderId, newStatus, rowNumber);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  // Save settings to LocalStorage, MySQL Database, and Google Sheets
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveFeedback(null);
    try {
      const result = await saveSettingsToBackend(settings);
      setSaveFeedback({
        type: 'success',
        message: result.message
      });
      setSettingsSavedMessage(true);
      setTimeout(() => setSettingsSavedMessage(false), 5000);
    } catch (err: any) {
      setSaveFeedback({
        type: 'error',
        message: `فشل الحفظ: ${err.message || 'خطأ غير متوقع'}`
      });
    } finally {
      setSavingSettings(false);
    }
  };

  // Test Google Sheet Connection (Web App ping)
  const handleTestSheetConnection = async (targetUrl?: string) => {
    const url = (targetUrl && targetUrl.trim()) || settings.googleSheetWebhookUrl;
    setSheetTesting(true);
    setSheetTestResult(null);
    try {
      const result = await testGoogleSheetConnection(url);
      setSheetTestResult(result);
    } catch (err: any) {
      setSheetTestResult({
        success: false,
        message: `فشل الاختبار: ${err.message || 'تعذر الاتصال'}`
      });
    } finally {
      setSheetTesting(false);
    }
  };

  // Sync All Orders to Google Sheet
  const handleSyncAllOrdersToSheet = async () => {
    setSheetSyncing(true);
    setSheetSyncResult(null);
    try {
      const result = await syncOrdersToGoogleSheet();
      setSheetSyncResult(result);
      if (result.success) {
        // Refresh orders
        loadOrders();
      }
    } catch (err: any) {
      setSheetSyncResult({
        success: false,
        message: `فشلت المزامنة: ${err.message || 'خطأ في الاتصال'}`
      });
    } finally {
      setSheetSyncing(false);
    }
  };

  // Sync Single Order to Google Sheet
  const handleSyncSingleOrderToSheet = async (orderId: string) => {
    setOrderSyncingId(orderId);
    try {
      const result = await syncOrdersToGoogleSheet(orderId);
      alert(result.message);
    } catch (err: any) {
      alert(`فشل إرسال الطلب لجوجل شيت: ${err.message || ''}`);
    } finally {
      setOrderSyncingId(null);
    }
  };

  // Copy Code.gs
  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 3000);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'كود الطلب',
      'التاريخ والوقت',
      'اسم العميل',
      'الهاتف 1',
      'الهاتف 2',
      'المحافظة',
      'العنوان بالتفصيل',
      'الكمية',
      'درجات الفاونديشن',
      'الهدية المجانية',
      'سعر المنتج',
      'الشحن',
      'الإجمالي المطلوب تحصيله',
      'ملاحظات العميل',
      'الحالة'
    ];

    const rows = filteredOrders.map((o) => {
      const shadesList = normalizeShades(o.shades);
      const shadesText =
        shadesList.length > 0
          ? shadesList
              .map((s, idx) => `قطعة ${idx + 1}: ${getShadeInfo(s).name}`)
              .join(' | ')
          : 'درجة قياسية';

      return [
        o.id,
        `"${o.createdAtFormatted}"`,
        `"${o.customerName}"`,
        `"${o.phone1}"`,
        `"${o.phone2 || ''}"`,
        `"${o.governorate}"`,
        `"${o.address.replace(/"/g, '""')}"`,
        o.quantity,
        `"${shadesText}"`,
        `"${o.giftChoice}"`,
        o.productPrice,
        o.shippingCost,
        o.totalAmount,
        `"${(o.notes || '').replace(/"/g, '""')}"`,
        `"${o.status}"`
      ];
    });

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prettywoman3_orders_${Date.now()}.csv`;
    link.click();
  };

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone1.includes(q) ||
      o.governorate.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  // Calculate statistics
  const stats = {
    total: orders.length,
    newOrders: orders.filter((o) => o.status === 'جديد').length,
    shipping: orders.filter((o) => o.status === 'جاري الشحن').length,
    delivered: orders.filter((o) => o.status === 'تم التوصيل').length,
    totalRevenue: orders
      .filter((o) => o.status !== 'ملغي')
      .reduce((sum, o) => sum + o.totalAmount, 0)
  };

  // Login view
  if (!isAuthenticated) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border-2 border-stone-200 shadow-xl text-center">
          <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Lock className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-black text-stone-900 font-['Cairo'] mb-1">
            تسجيل دخول لوحة التحكم
          </h2>
          <p className="text-xs text-stone-700 mb-6">
            لوحة إدارة طلبات متجر prettywoman3 وإعدادات الشيت
          </p>

          {loginError && (
            <div className="mb-4 p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 text-right mb-1">
                كلمة المرور (الافتراضية: admin)
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="أدخلي كلمة السر..."
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-2 focus:ring-rose-200 outline-hidden transition-all text-center font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer"
            >
              دخول إلى لوحة التحكم
            </button>
          </form>

          <button
            onClick={onBackToHome}
            className="mt-4 text-xs font-bold text-stone-500 hover:text-stone-800 transition-colors"
          >
            ← العودة للمتجر
          </button>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard View
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      
      {/* Top Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-lg sm:text-xl font-black text-stone-900 font-['Cairo']">
              لوحة تحكم المتجر (prettywoman3)
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 flex items-center gap-1">
              {source === 'php_mysql' ? (
                <>
                  <Database className="w-3 h-3 text-indigo-600" />
                  <span>متصل بـ MySQL & PHP</span>
                </>
              ) : source === 'google_sheets' ? (
                <>
                  <FileCode className="w-3 h-3 text-emerald-600" />
                  <span>متصل بجوجل شيت</span>
                </>
              ) : (
                <span>💾 وضع التخزين المحلي</span>
              )}
            </span>
          </div>
          <p className="text-xs text-stone-700 mt-0.5">
            متابعة فورية للطلبات، تحديث حالات الشحن، وإدارة إعدادات الربط والبيكسل
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Orange Immediate Refresh Button as requested */}
          <button
            onClick={loadOrders}
            disabled={loading}
            className="px-3 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="تحديث البيانات فوراً"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث فوري</span>
          </button>

          <button
            onClick={onBackToHome}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition-colors"
          >
            عرض المتجر
          </button>

          <button
            onClick={() => setIsAuthenticated(false)}
            className="p-2 text-stone-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
            title="تسجيل خروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-xs font-bold">إجمالي الطلبات</span>
            <Package className="w-4 h-4 text-stone-400" />
          </div>
          <span className="text-xl sm:text-2xl font-black text-stone-900 font-mono">
            {stats.total}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 mb-1">
            <span className="text-xs font-bold">طلبات جديدة</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-xl sm:text-2xl font-black text-amber-600 font-mono">
            {stats.newOrders}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-sky-600 mb-1">
            <span className="text-xs font-bold">جاري الشحن</span>
            <Truck className="w-4 h-4 text-sky-500" />
          </div>
          <span className="text-xl sm:text-2xl font-black text-sky-600 font-mono">
            {stats.shipping}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600 mb-1">
            <span className="text-xs font-bold">تم التوصيل</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">
            {stats.delivered}
          </span>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-rose-500 to-pink-600 p-3.5 rounded-xl text-white shadow-xs">
          <div className="flex items-center justify-between text-rose-100 mb-1">
            <span className="text-xs font-bold">إجمالي الإيرادات</span>
            <DollarSign className="w-4 h-4" />
          </div>
          <span className="text-xl sm:text-2xl font-black font-mono">
            {stats.totalRevenue}
            <span className="text-xs font-bold mr-1">ج.م</span>
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-stone-200 gap-2">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'orders'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>جدول الطلبات ({filteredOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'settings'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>إعدادات المتجر والبيكسل</span>
        </button>

        <button
          onClick={() => setActiveTab('codegs')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'codegs'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <FileCode className="w-4 h-4 text-emerald-600" />
          <span>كود جوجل شيت (Code.gs)</span>
        </button>

        <button
          onClick={() => setActiveTab('php_mysql')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-extrabold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'php_mysql'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Database className="w-4 h-4 text-indigo-600" />
          <span>باك إند PHP & MySQL</span>
          <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded-full">
            API & Config
          </span>
        </button>
      </div>

      {/* TAB 1: ORDERS TABLE */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          
          {/* Filter and Search Toolbar */}
          <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث برقم الطلب، اسم العميل، الهاتف..."
                className="w-full pl-3 pr-8 py-2 text-xs rounded-xl border border-stone-300 focus:border-rose-600 focus:ring-1 focus:ring-rose-200 outline-hidden"
              />
              <Search className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <span className="text-xs text-stone-500 font-bold ml-1 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                الحالة:
              </span>
              {[
                { id: 'all', label: 'الكل' },
                { id: 'جديد', label: 'جديد' },
                { id: 'جاري الشحن', label: 'جاري الشحن' },
                { id: 'تم التوصيل', label: 'تم التوصيل' },
                { id: 'ملغي', label: 'ملغي' }
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setStatusFilter(pill.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === pill.id
                      ? 'bg-stone-900 text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {pill.label}
                </button>
              ))}

              {/* Export CSV button */}
              <button
                onClick={handleExportCSV}
                className="mr-auto sm:mr-2 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-lg border border-stone-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="تصدير ملف إكسيل / CSV"
              >
                <Download className="w-3.5 h-3.5 text-stone-600" />
                <span className="hidden sm:inline">تصدير CSV</span>
              </button>
            </div>
          </div>

          {/* Orders Table Container */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-stone-100 text-stone-700 font-extrabold border-b border-stone-200">
                  <tr>
                    <th className="p-3">كود الطلب</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">العميل والهاتف</th>
                    <th className="p-3">المحافظة والعنوان</th>
                    <th className="p-3 text-center">الكمية</th>
                    <th className="p-3">درجات الفاونديشن (الألوان)</th>
                    <th className="p-3">الهدية</th>
                    <th className="p-3">الإجمالي</th>
                    <th className="p-3">الحالة</th>
                    <th className="p-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-stone-400 font-bold">
                        لا توجد طلبات تطابق معايير البحث
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const statusColors: Record<Order['status'], string> = {
                        جديد: 'bg-amber-100 text-amber-800 border-amber-200',
                        'جاري الشحن': 'bg-sky-100 text-sky-800 border-sky-200',
                        'تم التوصيل': 'bg-emerald-100 text-emerald-800 border-emerald-200',
                        ملغي: 'bg-rose-100 text-rose-800 border-rose-200'
                      };

                      const orderShades = normalizeShades(order.shades);

                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-rose-50/40 transition-colors cursor-pointer group"
                          onClick={() => setSelectedOrder(order)}
                        >
                          {/* Order ID */}
                          <td className="p-3 font-mono font-bold text-rose-600 whitespace-nowrap">
                            <span className="bg-rose-50 border border-rose-200 px-2 py-1 rounded-md text-[11px] block text-center">
                              {order.id}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="p-3 text-stone-500 whitespace-nowrap text-[11px]">
                            {order.createdAtFormatted}
                          </td>

                          {/* Customer Name & Phone */}
                          <td className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <span className="font-bold text-stone-900 block text-xs">
                              {order.customerName}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <a
                                href={`tel:${order.phone1}`}
                                className="font-mono text-stone-600 hover:text-rose-600 text-[11px]"
                                dir="ltr"
                              >
                                {order.phone1}
                              </a>
                              {order.phone2 && (
                                <span className="text-[10px] text-stone-400 font-mono" dir="ltr">
                                  / {order.phone2}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Governorate & Address */}
                          <td className="p-3 max-w-[200px]">
                            <div className="flex items-center gap-1 text-stone-800 font-bold">
                              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                              <span>{order.governorate}</span>
                            </div>
                            <p className="text-stone-500 text-[11px] truncate mt-0.5" title={order.address}>
                              {order.address}
                            </p>
                            {order.notes && (
                              <span
                                className="inline-flex items-center gap-1 mt-1 text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.5 rounded font-medium truncate max-w-full"
                                title={order.notes}
                              >
                                <FileText className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                                <span>ملاحظة: {order.notes}</span>
                              </span>
                            )}
                          </td>

                          {/* Quantity */}
                          <td className="p-3 whitespace-nowrap text-center">
                            <span className="inline-block font-extrabold bg-stone-100 text-stone-800 px-2.5 py-1 rounded-md text-xs border border-stone-200">
                              {order.quantity} {order.quantity === 1 ? 'قطعة' : 'قطع'}
                            </span>
                          </td>

                          {/* Foundation Shades & Colors */}
                          <td className="p-3 whitespace-nowrap">
                            <div className="flex flex-col gap-1">
                              {orderShades.map((shade, idx) => {
                                const info = getShadeInfo(shade);
                                return (
                                  <div
                                    key={idx}
                                    className="inline-flex items-center gap-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200/90 px-2 py-0.5 rounded text-[11px] font-bold text-stone-800"
                                    title={`${info.name} ${info.description ? `- ${info.description}` : ''}`}
                                  >
                                    <span
                                      className="w-3 h-3 rounded-full border border-stone-300 shadow-2xs shrink-0"
                                      style={{ backgroundColor: info.hex }}
                                    />
                                    <span>
                                      {order.quantity > 1 ? `ق${idx + 1}: ` : ''}
                                      {info.name}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </td>

                          {/* Gift */}
                          <td className="p-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded">
                              <Gift className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>{order.giftChoice.includes('كحل') ? 'كحل كاجال' : 'آيلاينر سائل'}</span>
                            </span>
                          </td>

                          {/* Total */}
                          <td className="p-3 whitespace-nowrap">
                            <div className="font-mono font-black text-stone-900 text-sm">
                              {order.totalAmount} ج.م
                            </div>
                            <span className="text-[10px] text-stone-400 block font-medium">
                              {order.shippingCost === 0 ? 'شحن مجاني' : '+50 شحن'}
                            </span>
                          </td>

                          {/* Status Selector Dropdown */}
                          <td className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.id,
                                  e.target.value as Order['status'],
                                  order.rowNumber
                                )
                              }
                              className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border cursor-pointer outline-hidden ${
                                statusColors[order.status]
                              }`}
                            >
                              <option value="جديد">جديد</option>
                              <option value="جاري الشحن">جاري الشحن</option>
                              <option value="تم التوصيل">تم التوصيل</option>
                              <option value="ملغي">ملغي</option>
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="p-3 whitespace-nowrap text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              {/* View Details */}
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors cursor-pointer"
                                title="عرض التفاصيل كاملة"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Copy Slip */}
                              <button
                                onClick={() => handleCopyOrderSlip(order, true)}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  tableSlipCopiedId === order.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                                }`}
                                title="نسخ بوليصة الطلب كاملة للمندوب أو الواتساب"
                              >
                                {tableSlipCopiedId === order.id ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* WhatsApp Contact */}
                              <a
                                href={`https://wa.me/2${order.phone1.replace(/^0+/, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors"
                                title="محادثة واتساب"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>

                              {/* Phone Call */}
                              <a
                                href={`tel:${order.phone1}`}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors"
                                title="اتصال هاتفي"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STORE & PIXEL SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-stone-200 shadow-xs max-w-3xl">
          <div className="mb-4">
            <h2 className="text-base sm:text-lg font-black text-stone-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-rose-600" />
              إعدادات المتجر وبيكسل فيسبوك والربط السحابي
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              يتم حفظ هذه الإعدادات محلياً وتحديثها على جوجل شيت فوراً
            </p>
          </div>

          {settingsSavedMessage && (
            <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              تم حفظ الإعدادات بنجاح!
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs sm:text-sm">
            {/* PHP & MySQL API URL */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-stone-800 flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-indigo-600" />
                  رابط API لباك إند PHP & MySQL (ملف api.php):
                </label>
                {getResolvedPhpApiUrl() && !settings.phpApiUrl && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, phpApiUrl: getResolvedPhpApiUrl() })}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-extrabold underline cursor-pointer"
                  >
                    استخدام الرابط المكتشف تلقائياً
                  </button>
                )}
              </div>
              <input
                type="url"
                dir="ltr"
                value={settings.phpApiUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, phpApiUrl: e.target.value })
                }
                placeholder={getResolvedPhpApiUrl() || "مثال: https://yourdomain.com/api.php أو http://localhost/api.php"}
                className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-hidden"
              />
              <p className="text-[11px] text-stone-500 mt-1">
                {getResolvedPhpApiUrl() ? (
                  <span className="text-emerald-700 font-medium">
                    تم اكتشاف مسار السيرفر الحالي تلقائياً: <code className="bg-emerald-50 text-emerald-800 px-1 py-0.5 rounded font-mono font-bold" dir="ltr">{getResolvedPhpApiUrl()}</code>.
                  </span>
                ) : (
                  <span>
                    عند إدخال رابط ملف <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-indigo-700">api.php</code> المرفوع على استضافتك، سيتم إرسال وجلب الأوردرات من قاعدة بيانات MySQL تلقائياً.
                  </span>
                )}
              </p>
            </div>

            {/* Google Sheets Webhook URL */}
            <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <label className="block font-bold text-stone-800 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-emerald-600" />
                  رابط Webhook الخاص بـ Google Apps Script (رابط النشر كـ Web App):
                </label>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full self-start sm:self-auto">
                  يُحفظ تلقائياً بجدول settings في MySQL 💾
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  dir="ltr"
                  value={settings.googleSheetWebhookUrl || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, googleSheetWebhookUrl: e.target.value })
                  }
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 p-2.5 rounded-xl border border-stone-300 font-mono text-xs bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-200 outline-hidden"
                />

                <button
                  type="button"
                  onClick={() => handleTestSheetConnection(settings.googleSheetWebhookUrl)}
                  disabled={sheetTesting || !settings.googleSheetWebhookUrl}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sheetTesting ? 'animate-spin' : ''}`} />
                  <span>{sheetTesting ? 'جاري الفحص...' : 'فحص الاتصال (Ping)'}</span>
                </button>
              </div>

              {sheetTestResult && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-start gap-2 ${
                    sheetTestResult.success
                      ? 'bg-emerald-100/80 text-emerald-900 border border-emerald-300'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {sheetTestResult.success ? (
                    <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <p>{sheetTestResult.message}</p>
                </div>
              )}

              <p className="text-[11px] text-stone-500 leading-normal">
                انسخي رابط الويب اب بعد نشر كود <code className="bg-stone-100 text-stone-800 px-1 py-0.5 rounded font-mono">Code.gs</code> في جوجل شيت. يتم تخزينه في قاعدة بيانات MySQL ومزامنته مع كل طلب جديد تلقائياً.
              </p>
            </div>

            {/* Meta Pixel ID */}
            <div>
              <label className="block font-bold text-stone-800 mb-1">
                معرّف بيكسل فيسبوك (Meta Pixel ID):
              </label>
              <input
                type="text"
                dir="ltr"
                value={settings.pixelId}
                onChange={(e) => setSettings({ ...settings, pixelId: e.target.value })}
                placeholder="مثال: 123456789012345"
                className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-rose-600 focus:ring-1 focus:ring-rose-200 outline-hidden"
              />
              <p className="text-[11px] text-stone-500 mt-1">
                سيتم حقن كود البيكسل تلقائياً وإطلاق أحداث PageView و Purchase فور إتمام الطلب.
              </p>
            </div>

            {/* Store Phones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-800 mb-1">
                  رقم واتساب خدمة العملاء 1:
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.storePhone1}
                  onChange={(e) =>
                    setSettings({ ...settings, storePhone1: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-rose-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-800 mb-1">
                  رقم هاتف الدعم 2:
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.storePhone2}
                  onChange={(e) =>
                    setSettings({ ...settings, storePhone2: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-rose-600 outline-hidden"
                />
              </div>
            </div>

            {/* Dashboard Password */}
            <div>
              <label className="block font-bold text-stone-800 mb-1">
                كلمة سر لوحة التحكم (Dashboard Password):
              </label>
              <input
                type="text"
                value={settings.dashboardPassword}
                onChange={(e) =>
                  setSettings({ ...settings, dashboardPassword: e.target.value })
                }
                className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-rose-600 outline-hidden"
              />
            </div>

            {/* Default Shipping */}
            <div>
              <label className="block font-bold text-stone-800 mb-1">
                مصاريف الشحن الافتراضية للقطعة الواحدة (ج.م):
              </label>
              <input
                type="number"
                value={settings.shippingDefault}
                onChange={(e) =>
                  setSettings({ ...settings, shippingDefault: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-stone-300 font-mono text-xs focus:border-rose-600 outline-hidden"
              />
            </div>

            {saveFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  saveFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {saveFeedback.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600" />
                )}
                <span>{saveFeedback.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingSettings}
              className="py-3 px-6 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${savingSettings ? 'animate-spin' : ''}`} />
              <span>{savingSettings ? 'جاري حفظ الإعدادات في قاعدة البيانات...' : 'حفظ جميع التعديلات في قاعدة البيانات MySQL وجوجل شيت 💾'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: CODE.GS (GOOGLE APPS SCRIPT) */}
      {activeTab === 'codegs' && (
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-stone-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-black text-stone-900 flex items-center gap-2 font-['Cairo']">
                <FileCode className="w-5 h-5 text-emerald-600" />
                تكامل جوجل شيت المباشر مع قاعدة بيانات المتجر (Google Sheets & MySQL)
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                ربط سحابي تلقائي: يتم تخزين الرابط في جدول settings ومزامنة كل طلب فورياً بين MySQL وجوجل شيت.
              </p>
            </div>

            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
            >
              {codeCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم نسخ الكود بالكامل!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ كود Code.gs بنقرة واحدة</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive Google Sheets URL & Sync Control Center */}
          <div className="p-4 bg-gradient-to-br from-emerald-50/80 via-teal-50/40 to-white rounded-2xl border border-emerald-200 space-y-3.5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-emerald-600 text-white rounded-xl">
                  <Activity className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-stone-900">
                    إدارة رابط تطبيق ويب جوجل شيت ومزامنة الأوردرات (Live Web App Manager)
                  </h4>
                  <span className="text-[11px] text-stone-500">
                    مخزن تلقائياً في MySQL جدول <code className="font-mono bg-white px-1 py-0.5 rounded text-emerald-800 font-bold">settings</code> ومتاح للتعديل في أي وقت
                  </span>
                </div>
              </div>

              {/* Status Badge */}
              <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 self-start sm:self-auto ${
                settings.googleSheetWebhookUrl
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {settings.googleSheetWebhookUrl ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>الرابط مفعل في قاعدة البيانات</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>بانتظار إدخال الرابط</span>
                  </>
                )}
              </span>
            </div>

            {/* URL Input & Direct Actions */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-800">
                رابط تطبيق الويب الخاص بـ Google Apps Script (Web App URL):
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  dir="ltr"
                  value={settings.googleSheetWebhookUrl || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, googleSheetWebhookUrl: e.target.value })
                  }
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 p-2.5 rounded-xl border border-stone-300 font-mono text-xs bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-200 outline-hidden"
                />

                <button
                  type="button"
                  onClick={() => handleTestSheetConnection(settings.googleSheetWebhookUrl)}
                  disabled={sheetTesting || !settings.googleSheetWebhookUrl}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sheetTesting ? 'animate-spin' : ''}`} />
                  <span>{sheetTesting ? 'جاري الفحص...' : 'فحص الاتصال'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="px-3.5 py-2 bg-stone-900 hover:bg-black disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{savingSettings ? 'جاري الحفظ...' : 'حفظ في قاعدة البيانات'}</span>
                </button>
              </div>
            </div>

            {/* Test Connection Result Alert */}
            {sheetTestResult && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-start gap-2 ${
                  sheetTestResult.success
                    ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {sheetTestResult.success ? (
                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <p>{sheetTestResult.message}</p>
              </div>
            )}

            {/* Sync All Orders to Google Sheet Button */}
            <div className="pt-2 border-t border-emerald-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-xs text-stone-600">
                <span className="font-bold text-stone-800 block">مزامنة الأوردرات السابقة دفعة واحدة:</span>
                <span>هل لديك طلبات مسجلة في قاعدة البيانات وتريد إرسالها إلى شيت جوجل الآن؟</span>
              </div>

              <button
                type="button"
                onClick={handleSyncAllOrdersToSheet}
                disabled={sheetSyncing || !settings.googleSheetWebhookUrl || orders.length === 0}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${sheetSyncing ? 'animate-spin' : ''}`} />
                <span>{sheetSyncing ? 'جاري المزامنة مع الشيت...' : `مزامنة كافة الطلبات (${orders.length}) مع جوجل شيت الآن 📊`}</span>
              </button>
            </div>

            {/* Sync Result Alert */}
            {sheetSyncResult && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  sheetSyncResult.success
                    ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {sheetSyncResult.success ? (
                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{sheetSyncResult.message}</span>
              </div>
            )}
          </div>

          {/* 4 Step Setup Guide */}
          <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200 text-xs space-y-2">
            <h4 className="font-extrabold text-stone-900 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500" />
              طريقة التثبيت السريعة في 4 خطوات بسيطة:
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-stone-700 pr-1 leading-relaxed">
              <li>
                افتحي جدول بيانات جوجل شيت جديد (Google Spreadsheet) عبر{' '}
                <a
                  href="https://sheets.new"
                  target="_blank"
                  rel="noreferrer"
                  className="text-rose-600 font-bold underline inline-flex items-center gap-0.5"
                >
                  sheets.new <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                من القائمة العلوية اختاري <strong className="text-stone-900">ملحقات (Extensions)</strong> ثم{' '}
                <strong className="text-stone-900">Apps Script</strong>.
              </li>
              <li>
                امسحي أي كود موجود، والصقي الكود المنسوخ أدناه بالكامل في ملف <code className="bg-stone-200 px-1 py-0.5 rounded font-mono">Code.gs</code> واضغطي <strong className="text-stone-900">حفظ (Save)</strong>.
              </li>
              <li>
                اضغطي زر <strong className="text-stone-900">نشر (Deploy)</strong> ← <strong className="text-stone-900">نشر جديد (New deployment)</strong> ← اختاري النوع <strong className="text-stone-900">تطبيق ويب (Web app)</strong> ← اضبطي من يمكنه الوصول على: <strong className="text-emerald-700 font-bold">أي شخص (Anyone)</strong> ← انسخي رابط الويب اب وضعيه في الحقل أعلاه واضغطي حفظ!
              </li>
            </ol>
          </div>

          {/* Syntax Highlighted Code Display */}
          <div className="relative rounded-xl overflow-hidden border border-stone-800 bg-stone-900 text-stone-100 p-4 font-mono text-xs max-h-[480px] overflow-y-auto" dir="ltr">
            <pre className="whitespace-pre">{GOOGLE_APPS_SCRIPT_CODE}</pre>
          </div>
        </div>
      )}

      {/* TAB 4: PHP & MYSQL BACKEND (API & CONFIG & SCHEMA) */}
      {activeTab === 'php_mysql' && (
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-stone-200 shadow-xs space-y-6">
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                  <Database className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-stone-900 font-['Cairo']">
                    باك إند PHP & MySQL المتكامل (API & CONFIG)
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    ملفات الباك إند الأصلية لتشغيل المتجر على استضافات cPanel أو VPS أو XAMPP محلياً
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions (Download Current & Copy Current & Full Zip) */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/prettywoman3_hostinger.zip"
                download="prettywoman3_hostinger.zip"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-xs transition-all"
                title="تحميل ملف الـ ZIP الجاهز للرفع مباشرة على هوستنجر"
              >
                <Download className="w-4 h-4 text-white animate-bounce" />
                <span>تحميل حزمة هوستنجر الكاملة (ZIP)</span>
              </a>

              <button
                onClick={() => {
                  const currentFile =
                    phpSubTab === 'config'
                      ? { name: 'config.php', code: PHP_CONFIG_CODE }
                      : phpSubTab === 'api'
                      ? { name: 'api.php', code: PHP_API_CODE }
                      : { name: 'schema.sql', code: MYSQL_SCHEMA_CODE };
                  handleDownloadFile(currentFile.name, currentFile.code);
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-stone-900 hover:bg-black active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                title="تحميل الملف الحالي بصيغته الأصلية"
              >
                <Download className="w-3.5 h-3.5 text-rose-400" />
                <span>
                  تحميل{' '}
                  {phpSubTab === 'config'
                    ? 'config.php'
                    : phpSubTab === 'api'
                    ? 'api.php'
                    : 'schema.sql'}
                </span>
              </button>

              <button
                onClick={() => {
                  const currentCode =
                    phpSubTab === 'config'
                      ? PHP_CONFIG_CODE
                      : phpSubTab === 'api'
                      ? PHP_API_CODE
                      : MYSQL_SCHEMA_CODE;
                  handleCopyText(currentCode, phpSubTab);
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
              >
                {copiedKey === phpSubTab ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>تم النسخ!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ الكود</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sub-Tabs Selector (config.php / api.php / schema.sql) */}
          <div className="flex flex-wrap gap-2 border-b border-stone-100 pb-3">
            <button
              onClick={() => setPhpSubTab('config')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                phpSubTab === 'config'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>1. ملف CONFING (config.php)</span>
              <span className="text-[10px] opacity-80 font-mono">الاتصال والرؤوس</span>
            </button>

            <button
              onClick={() => setPhpSubTab('api')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                phpSubTab === 'api'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>2. ملف API (api.php)</span>
              <span className="text-[10px] opacity-80 font-mono">معالجة الطلبات</span>
            </button>

            <button
              onClick={() => setPhpSubTab('schema')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                phpSubTab === 'schema'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>3. قاعدة البيانات (schema.sql)</span>
              <span className="text-[10px] opacity-80 font-mono">هيكل MySQL</span>
            </button>
          </div>

          {/* Interactive Live API Ping Tester */}
          <div className="bg-gradient-to-br from-indigo-50/70 to-purple-50/70 rounded-2xl p-4 border border-indigo-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600 animate-pulse" />
                <h4 className="font-extrabold text-xs sm:text-sm text-stone-900">
                  أداة فحص واختبار الاتصال بالباك إند (Live Ping Tester)
                </h4>
              </div>
              <span className="text-[11px] text-stone-500">
                يقوم بإرسال طلب <code className="font-mono bg-white px-1 py-0.5 rounded text-indigo-700">?action=ping</code> للتأكد من استجابة السيرفر
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                dir="ltr"
                value={testApiUrl}
                onChange={(e) => setTestApiUrl(e.target.value)}
                placeholder="https://your-domain.com/api.php أو http://localhost/api.php"
                className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-white border border-stone-300 font-mono focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-hidden"
              />
              <button
                onClick={handleTestConnection}
                disabled={pingLoading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${pingLoading ? 'animate-spin' : ''}`} />
                <span>{pingLoading ? 'جاري الفحص...' : 'فحص الاتصال (Ping)'}</span>
              </button>
            </div>

            {pingResult && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-start gap-2 ${
                  pingResult.success
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {pingResult.success ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p>{pingResult.message}</p>
                  {pingResult.details && (
                    <div className="text-[11px] font-mono text-emerald-800 opacity-90" dir="ltr">
                      Server time: {pingResult.details.server_time_cairo} | PHP: {pingResult.details.php_version}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Comprehensive Hostinger A to Z Deployment Guide */}
          <div className="bg-gradient-to-br from-amber-50/80 via-white to-rose-50/60 rounded-2xl p-5 border border-amber-200 text-xs space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/70 pb-3">
              <h4 className="font-black text-stone-900 flex items-center gap-2 text-sm sm:text-base font-['Cairo']">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <span>دليل الرفع والتثبيت على استضافة هوستنجر (Hostinger) من A إلى Z</span>
              </h4>
              <span className="text-[11px] font-bold px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg">
                باستخدام مدير الملفات (Hostinger File Manager)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-stone-700 leading-relaxed">
              
              {/* الخطوة 1 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center">1</span>
                  <strong className="text-stone-900 text-xs sm:text-sm">تحميل الحزمة الجاهزة (ZIP):</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  اضغطي بالأعلى على زر <strong className="text-rose-600">"تحميل حزمة هوستنجر الكاملة (ZIP)"</strong> ليتم تنزيل ملف <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-stone-900 font-bold">prettywoman3_hostinger.zip</code> على جهازك، ويحتوي على: المتجر كامل مجهز، ملفات الباك إند (<code className="font-mono">api.php</code>, <code className="font-mono">config.php</code>)، ملف السيرفر (<code className="font-mono">.htaccess</code>)، وجداول قاعدة البيانات.
                </p>
              </div>

              {/* الخطوة 2 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center">2</span>
                  <strong className="text-stone-900 text-xs sm:text-sm">إنشاء قاعدة البيانات في هوستنجر:</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  ادخلي للوحة هوستنجر (<strong className="text-stone-800">hPanel</strong>) ➔ من القائمة اختاري <strong className="text-stone-800">قواعد البيانات (Databases)</strong> ➔ اكتبي اسم قاعدة البيانات، اسم المستخدم، وكلمة مرور قوية (واحفظيهم عندك) ➔ ثم اضغطي زر <strong className="text-stone-800">إنشاء (Create)</strong>.
                </p>
              </div>

              {/* الخطوة 3 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center">3</span>
                  <strong className="text-stone-900 text-xs sm:text-sm">استيراد الجداول (phpMyAdmin):</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  بجوار قاعدة البيانات التي أنشأتيها، اضغطي على زر <strong className="text-stone-800">Enter phpMyAdmin</strong> ➔ من الأعلى اختاري تبويب <strong className="text-stone-800">Import (استيراد)</strong> ➔ اختاري ملف <code className="bg-stone-100 px-1 py-0.5 rounded font-mono font-bold">schema.sql</code> ➔ انزلي لأسفل واضغطي <strong className="text-stone-800">Go (انطلاق)</strong>. ستظهر علامة صح خضراء تؤكد إنشاء جدول الطلبات بنجاح.
                </p>
              </div>

              {/* الخطوة 4 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center">4</span>
                  <strong className="text-stone-900 text-xs sm:text-sm">رفع الملفات عبر File Manager:</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  في لوحة هوستنجر اختاري <strong className="text-stone-800">مدير الملفات (File Manager)</strong> ➔ افتحي مجلد <code className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded font-mono font-bold">public_html</code> ➔ اضغطي أيقونة <strong className="text-stone-800">Upload (رفع)</strong> ➔ ارفعي ملف <code className="font-mono">prettywoman3_hostinger.zip</code> ➔ كليك يمين على الملف واختاري <strong className="text-stone-800">Extract (فك الضغط)</strong> مباشرة في مجلد public_html.
                </p>
              </div>

              {/* الخطوة 5 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center">5</span>
                  <strong className="text-stone-900 text-xs sm:text-sm">ملف الاتصال (config.php) جاهز ومضبوط مسبقاً:</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  تم ضبط ملف <code className="bg-stone-100 px-1 py-0.5 rounded font-mono font-bold text-indigo-700">config.php</code> مسبقاً ببيانات قاعدة بياناتك في هوستنجر (<code className="font-mono text-stone-900">u743646196_prettywoman3</code> وكلمة المرور الخاصة بك). بمجرد فك الضغط ستكون جاهزة للعمل فوراً دون الحاجة لتعديل يدوي.
                </p>
              </div>

              {/* الخطوة 6 */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center">✓</span>
                  <strong className="text-emerald-900 text-xs sm:text-sm">مبروك! متجرك يعمل بالكامل:</strong>
                </div>
                <p className="text-stone-600 text-xs">
                  افتحي موقعك الآن في المتصفح <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-stone-900">https://yourdomain.com</code> ➔ جربي إرسال طلب تجريبي، ثم ادخلي لوحة التحكم من أسفل الموقع (الرمز السري: <code className="font-mono text-rose-700 font-bold">prettywoman2025</code>) وستجدين طلباتك تُحفظ وتُدار بلحظتها!
                </p>
              </div>

            </div>
          </div>

          {/* Active File Meta Card & Syntax Highlighted Code Viewer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-stone-800">
                  {phpSubTab === 'config'
                    ? '📁 config.php'
                    : phpSubTab === 'api'
                    ? '⚡ api.php'
                    : '🗄️ schema.sql'}
                </span>
                <span className="text-[10px] text-stone-500 font-mono">
                  {phpSubTab === 'config'
                    ? '245 lines • UTF-8 • PDO'
                    : phpSubTab === 'api'
                    ? '350 lines • REST JSON'
                    : '65 lines • MySQL 5.7+ / 8.x'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const currentCode =
                      phpSubTab === 'config'
                        ? PHP_CONFIG_CODE
                        : phpSubTab === 'api'
                        ? PHP_API_CODE
                        : MYSQL_SCHEMA_CODE;
                    handleCopyText(currentCode, `${phpSubTab}_bottom`);
                  }}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copiedKey === `${phpSubTab}_bottom` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ الكود بالكامل</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div
              className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#0F172A] text-stone-100 p-4 font-mono text-xs max-h-[520px] overflow-y-auto shadow-inner"
              dir="ltr"
            >
              <pre className="whitespace-pre text-[11px] leading-relaxed">
                {phpSubTab === 'config'
                  ? PHP_CONFIG_CODE
                  : phpSubTab === 'api'
                  ? PHP_API_CODE
                  : MYSQL_SCHEMA_CODE}
              </pre>
            </div>
          </div>

        </div>
      )}

      {/* Order Details Lightbox Modal */}
      {selectedOrder && (() => {
        const orderShades = normalizeShades(selectedOrder.shades);
        const statusColors: Record<Order['status'], string> = {
          جديد: 'bg-amber-100 text-amber-800 border-amber-200',
          'جاري الشحن': 'bg-sky-100 text-sky-800 border-sky-200',
          'تم التوصيل': 'bg-emerald-100 text-emerald-800 border-emerald-200',
          ملغي: 'bg-rose-100 text-rose-800 border-rose-200'
        };

        return (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl relative space-y-4 max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <span className="text-[11px] text-stone-500 font-bold block">تفاصيل وفاتورة الطلب:</span>
                  <h3 className="text-base sm:text-lg font-black text-rose-600 font-mono">
                    {selectedOrder.id}
                  </h3>
                  <span className="text-[11px] text-stone-400 font-medium">
                    {selectedOrder.createdAtFormatted}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-xs font-bold text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  إغلاق ✕
                </button>
              </div>

              {/* Status Update Bar inside Modal */}
              <div className="flex items-center justify-between bg-stone-50 p-2.5 rounded-2xl border border-stone-200">
                <span className="text-xs font-bold text-stone-600">حالة الطلب الحالية:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as Order['status'];
                    handleStatusChange(selectedOrder.id, newStatus, selectedOrder.rowNumber);
                    setSelectedOrder({ ...selectedOrder, status: newStatus });
                  }}
                  className={`text-xs font-black px-3 py-1 rounded-xl border cursor-pointer outline-hidden ${
                    statusColors[selectedOrder.status]
                  }`}
                >
                  <option value="جديد">جديد</option>
                  <option value="جاري الشحن">جاري الشحن</option>
                  <option value="تم التوصيل">تم التوصيل</option>
                  <option value="ملغي">ملغي</option>
                </select>
              </div>

              {/* Foundation Shades & Colors Detail Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-stone-900 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-rose-600" />
                    درجات الفاونديشن المطلوبة ({selectedOrder.quantity} {selectedOrder.quantity === 1 ? 'قطعة' : 'قطع'})
                  </span>
                  <span className="text-[11px] text-stone-500 font-bold bg-stone-100 px-2 py-0.5 rounded">
                    كريم أساس بريتي وومان الأصلي
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {orderShades.map((shade, idx) => {
                    const info = getShadeInfo(shade);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-stone-50/80 rounded-2xl border border-stone-200"
                      >
                        <div
                          className="w-9 h-9 rounded-full border-2 border-white shadow-xs shrink-0 flex items-center justify-center font-bold text-[10px] text-stone-700"
                          style={{ backgroundColor: info.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-stone-400">
                              القطعة {idx + 1} من {selectedOrder.quantity}
                            </span>
                            <span className="text-[10px] font-bold font-mono px-1.5 py-0.2 bg-stone-200/70 rounded text-stone-700">
                              {info.shortName}
                            </span>
                          </div>
                          <p className="text-xs font-black text-stone-900 truncate">{info.name}</p>
                          {info.description && (
                            <p className="text-[10px] text-stone-500 truncate">{info.description}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Free Gift Card */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="text-[10px] font-extrabold text-emerald-700 block">
                    هدية مجانية 100% مرفقة مع الطلب 🎁
                  </span>
                  <h4 className="text-xs font-black text-emerald-950">
                    {selectedOrder.giftChoice}
                  </h4>
                </div>
              </div>

              {/* Customer and Delivery Details */}
              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-stone-500">اسم العميل:</span>
                  <span className="text-xs font-black text-stone-900">{selectedOrder.customerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-stone-500">رقم الهاتف الأساسي:</span>
                  <a
                    href={`tel:${selectedOrder.phone1}`}
                    className="text-xs font-bold font-mono text-rose-600 hover:underline"
                    dir="ltr"
                  >
                    {selectedOrder.phone1}
                  </a>
                </div>
                {selectedOrder.phone2 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-stone-500">هاتف إضافي:</span>
                    <a
                      href={`tel:${selectedOrder.phone2}`}
                      className="text-xs font-bold font-mono text-stone-700 hover:underline"
                      dir="ltr"
                    >
                      {selectedOrder.phone2}
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-stone-500">المحافظة:</span>
                  <span className="text-xs font-bold text-stone-900">{selectedOrder.governorate}</span>
                </div>
                <div className="flex items-start justify-between gap-3 pt-1 border-t border-stone-200/60">
                  <span className="text-xs font-extrabold text-stone-500 shrink-0">العنوان بالتفصيل:</span>
                  <span className="text-xs font-bold text-stone-800 text-left leading-relaxed">
                    {selectedOrder.address}
                  </span>
                </div>
                {selectedOrder.notes && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs mt-2">
                    <span className="font-black block mb-0.5 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-amber-600" />
                      ملاحظات العميل:
                    </span>
                    <p className="text-amber-950 font-medium leading-normal">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="p-3.5 bg-stone-900 text-white rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-300">
                  <span>سعر المنتج ({selectedOrder.quantity} قطع):</span>
                  <span className="font-mono font-bold">{selectedOrder.productPrice} ج.م</span>
                </div>
                <div className="flex items-center justify-between text-xs text-stone-300">
                  <span>مصاريف الشحن والتوصيل:</span>
                  <span className="font-mono font-bold">
                    {selectedOrder.shippingCost === 0 ? 'مجاناً 🎁' : `${selectedOrder.shippingCost} ج.م`}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-sm">
                  <span className="font-black text-rose-400">الإجمالي المطلوب تحصيله (COD):</span>
                  <span className="text-lg font-black font-mono text-emerald-400">
                    {selectedOrder.totalAmount} ج.م
                  </span>
                </div>
              </div>

              {/* Quick Actions in Modal */}
              <div className="space-y-2 pt-1">
                {/* One-Click Copy Slip */}
                <button
                  onClick={() => handleCopyOrderSlip(selectedOrder, false)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
                    slipCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  {slipCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>تم نسخ بوليصة الشحن بنجاح! جاهزة للإرسال</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>نسخ بوليصة الشحن كاملة بنقرة واحدة (Copy Order Slip)</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`https://wa.me/2${selectedOrder.phone1.replace(/^0+/, '')}?text=${encodeURIComponent(
                      `أهلاً بك يا ${selectedOrder.customerName}، بخصوص طلبك لكريم أساس بريتي وومان الأصلي كود (${selectedOrder.id}) بقيمة ${selectedOrder.totalAmount} ج.م شامل الهدية.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>واتساب العميل</span>
                  </a>

                  <a
                    href={`tel:${selectedOrder.phone1}`}
                    className="py-2.5 bg-stone-800 hover:bg-stone-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Phone className="w-4 h-4" />
                    <span>اتصال بالموبايل</span>
                  </a>
                </div>

                {/* Send/Resync to Google Sheet */}
                <button
                  type="button"
                  onClick={() => handleSyncSingleOrderToSheet(selectedOrder.id)}
                  disabled={orderSyncingId === selectedOrder.id || !settings.googleSheetWebhookUrl}
                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-800 border border-emerald-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${orderSyncingId === selectedOrder.id ? 'animate-spin' : ''}`} />
                  <span>
                    {orderSyncingId === selectedOrder.id
                      ? 'جاري إرسال الطلب لجوجل شيت...'
                      : 'إرسال / إعادة مزامنة هذا الطلب مع جوجل شيت 📊'}
                  </span>
                </button>

                {/* Print Slip Button */}
                <button
                  onClick={() => window.print()}
                  className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-stone-200"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة بوليصة التوصيل (Receipt Slip)</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
