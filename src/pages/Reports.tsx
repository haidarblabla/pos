import { useState, useMemo } from 'react';
import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useStore } from '../store';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  TrendingUp,
  TrendingDown,
  MessageCircle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export function Reports() {
  const {
    transactions,
    transactionItems,
    payments,
    getDailySummary,
    generateWhatsAppReport,
    settings,
  } = useStore();

  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'custom'>('week');
  const [customStart, setCustomStart] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(format(new Date(), 'yyyy-MM-dd'));

  const today = new Date();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Get date range
  const dates = useMemo(() => {
    let start: Date, end: Date;

    switch (dateRange) {
      case 'today':
        start = today;
        end = today;
        break;
      case 'week':
        start = startOfWeek(today, { weekStartsOn: 1 });
        end = endOfWeek(today, { weekStartsOn: 1 });
        break;
      case 'month':
        start = startOfMonth(today);
        end = endOfMonth(today);
        break;
      case 'custom':
        start = new Date(customStart);
        end = new Date(customEnd);
        break;
      default:
        start = subDays(today, 7);
        end = today;
    }

    return eachDayOfInterval({ start, end });
  }, [dateRange, customStart, customEnd]);

  // Generate daily data
  const dailyData = useMemo(() => {
    return dates.map((date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const summary = getDailySummary(dateStr);
      return {
        date: dateStr,
        dateLabel: format(date, 'd MMM', { locale: localeId }),
        revenue: summary.revenue,
        profit: summary.netProfit,
        transactions: summary.totalTransactions,
        expenses: summary.expenses,
        cogs: summary.cogs,
      };
    });
  }, [dates, getDailySummary]);

  // Calculate totals
  const totals = useMemo(() => {
    return dailyData.reduce(
      (acc, day) => ({
        revenue: acc.revenue + day.revenue,
        profit: acc.profit + day.profit,
        transactions: acc.transactions + day.transactions,
        expenses: acc.expenses + day.expenses,
        cogs: acc.cogs + day.cogs,
      }),
      { revenue: 0, profit: 0, transactions: 0, expenses: 0, cogs: 0 }
    );
  }, [dailyData]);

  // Product sales data
  const productSalesData = useMemo(() => {
    const dateStrs = dates.map((d) => format(d, 'yyyy-MM-dd'));
    const relevantTransactions = transactions.filter(
      (t) => dateStrs.includes(t.date) && t.status === 'completed'
    );
    const relevantItems = transactionItems.filter((ti) =>
      relevantTransactions.some((t) => t.id === ti.transactionId)
    );

    const productStats: Record<string, { name: string; quantity: number; revenue: number }> = {};

    relevantItems.forEach((item) => {
      if (!productStats[item.itemName]) {
        productStats[item.itemName] = { name: item.itemName, quantity: 0, revenue: 0 };
      }
      productStats[item.itemName].quantity += item.quantity;
      productStats[item.itemName].revenue += item.subtotal;
    });

    return Object.values(productStats)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  }, [dates, transactions, transactionItems]);

  // Payment method breakdown
  const paymentBreakdown = useMemo(() => {
    const dateStrs = dates.map((d) => format(d, 'yyyy-MM-dd'));
    const relevantTransactions = transactions.filter(
      (t) => dateStrs.includes(t.date) && t.status === 'completed'
    );
    const relevantPayments = payments.filter((p) =>
      relevantTransactions.some((t) => t.id === p.transactionId)
    );

    const breakdown: Record<string, number> = {
      cash: 0,
      qris: 0,
      transfer: 0,
      ewallet: 0,
    };

    relevantPayments.forEach((p) => {
      breakdown[p.method] = (breakdown[p.method] || 0) + p.amount;
    });

    return breakdown;
  }, [dates, transactions, payments]);

  const handleWhatsAppShare = () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const report = generateWhatsAppReport(todayStr);
    const encodedReport = encodeURIComponent(report);
    const whatsappUrl = `https://wa.me/${settings?.whatsappNumber || ''}?text=${encodedReport}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan</h1>
          <p className="text-slate-500 mt-1">Analisis penjualan dan keuangan</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleWhatsAppShare}
            icon={<MessageCircle className="w-4 h-4" />}
          >
            Kirim WhatsApp
          </Button>
        </div>
      </div>

      {/* Date Range Selector */}
      <Card padding="md">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { value: 'today', label: 'Hari Ini' },
              { value: 'week', label: 'Minggu Ini' },
              { value: 'month', label: 'Bulan Ini' },
              { value: 'custom', label: 'Custom' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setDateRange(option.value as typeof dateRange)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  dateRange === option.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-40"
              />
              <span className="text-slate-400">-</span>
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-40"
              />
            </div>
          )}
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Pendapatan</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(totals.revenue)}
              </p>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Laba Bersih</p>
              <p className={`text-2xl font-bold mt-1 ${totals.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(totals.profit)}
              </p>
            </div>
            <div className={`p-2 rounded-lg ${totals.profit >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
              {totals.profit >= 0 ? (
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-600" />
              )}
            </div>
          </div>
        </Card>

        <Card padding="md">
          <p className="text-sm text-slate-500">Total Transaksi</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totals.transactions}</p>
        </Card>

        <Card padding="md">
          <p className="text-sm text-slate-500">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totals.expenses)}</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card padding="none">
          <CardHeader title="Pendapatan Harian" className="px-6 pt-6 mb-0" />
          <div className="h-64 p-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dateLabel" fontSize={12} tick={{ fill: '#64748b' }} />
                <YAxis fontSize={12} tick={{ fill: '#64748b' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value) || 0), 'Pendapatan']}
                  labelFormatter={(label) => String(label)}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f172a"
                  strokeWidth={2}
                  dot={{ fill: '#0f172a', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Profit Chart */}
        <Card padding="none">
          <CardHeader title="Laba Harian" className="px-6 pt-6 mb-0" />
          <div className="h-64 p-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dateLabel" fontSize={12} tick={{ fill: '#64748b' }} />
                <YAxis fontSize={12} tick={{ fill: '#64748b' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value) || 0), 'Laba']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Product Sales & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card padding="none">
          <CardHeader title="Produk Terlaris" className="px-6 pt-6 mb-0" />
          <div className="p-6">
            {productSalesData.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">Belum ada data penjualan</p>
            ) : (
              <div className="space-y-3">
                {productSalesData.map((product, index) => (
                  <div key={product.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-medium text-slate-600">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-900">{product.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">{product.quantity}x</p>
                      <p className="text-xs text-slate-500">{formatCurrency(product.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Payment Methods */}
        <Card padding="none">
          <CardHeader title="Metode Pembayaran" className="px-6 pt-6 mb-0" />
          <div className="p-6">
            <div className="space-y-4">
              {[
                { key: 'cash', label: 'Tunai', color: 'bg-slate-900' },
                { key: 'qris', label: 'QRIS', color: 'bg-blue-500' },
                { key: 'transfer', label: 'Transfer', color: 'bg-emerald-500' },
                { key: 'ewallet', label: 'E-Wallet', color: 'bg-purple-500' },
              ].map((method) => {
                const amount = paymentBreakdown[method.key] || 0;
                const total = Object.values(paymentBreakdown).reduce((a, b) => a + b, 0);
                const percentage = total > 0 ? (amount / total) * 100 : 0;

                return (
                  <div key={method.key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-600">{method.label}</span>
                      <span className="text-sm font-medium text-slate-900">
                        {formatCurrency(amount)}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${method.color} rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
