import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useStore } from '../store';
import { useAuthStore } from '../store/authStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Package,
  Wallet,
  DollarSign,
  AlertTriangle,
  XCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

export function Dashboard() {
  const { selectedDate, getDailySummary, setCurrentPage } = useStore();
  const { currentBusiness: business, currentUser } = useAuthStore();
  const summary = getDailySummary(selectedDate);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      label: 'Pendapatan',
      value: formatCurrency(summary.revenue),
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      label: 'Laba Kotor',
      value: formatCurrency(summary.grossProfit),
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Pengeluaran',
      value: formatCurrency(summary.expenses),
      icon: Wallet,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      label: 'Laba Bersih',
      value: formatCurrency(summary.netProfit),
      icon: summary.netProfit >= 0 ? TrendingUp : TrendingDown,
      color: summary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600',
      bgColor: summary.netProfit >= 0 ? 'bg-emerald-50' : 'bg-red-50',
    },
  ];

  const paymentStats = [
    { label: 'Tunai', value: formatCurrency(summary.cashSales), color: 'text-slate-900' },
    { label: 'Non-Tunai', value: formatCurrency(summary.nonCashSales), color: 'text-slate-900' },
    { label: 'Transaksi', value: summary.totalTransactions.toString(), color: 'text-slate-900' },
    { label: 'Item Terjual', value: summary.totalItemsSold.toString(), color: 'text-slate-900' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">
            {format(new Date(selectedDate), 'EEEE, d MMMM yyyy', { locale: localeId })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage('pos')}
            icon={<ShoppingCart className="w-4 h-4" />}
          >
            Buka Kasir
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.location.reload()}
            icon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Welcome Message */}
      <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">Selamat datang kembali,</p>
            <h2 className="text-xl font-semibold text-white mt-1">{currentUser?.name}</h2>
            <p className="text-slate-400 text-sm mt-2">{business?.name}</p>
          </div>
          <div className="hidden sm:block">
            <div className="w-20 h-20 rounded-full bg-slate-700/50 flex items-center justify-center">
              <Package className="w-10 h-10 text-slate-400" />
            </div>
          </div>
        </div>
      </Card>

      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {paymentStats.map((stat) => (
          <Card key={stat.label} padding="md">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className={`text-lg font-semibold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sold Out Items */}
        <Card padding="none">
          <CardHeader
            title="Habis Terjual"
            subtitle={`${summary.soldOutItems.length} item`}
            className="px-6 pt-6 mb-0"
          />
          <div className="px-6 pb-6">
            {summary.soldOutItems.length === 0 ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-500 text-sm">Tidak ada item habis</p>
              </div>
            ) : (
              <div className="space-y-2">
                {summary.soldOutItems.slice(0, 5).map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between py-2 px-3 bg-red-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-sm font-medium text-slate-900">
                        {item.product.name}
                      </span>
                    </div>
                    <Badge variant="danger">Habis</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Low Stock Items */}
        <Card padding="none">
          <CardHeader
            title="Stok Menipis"
            subtitle={`${summary.lowStockItems.length} item`}
            className="px-6 pt-6 mb-0"
          />
          <div className="px-6 pb-6">
            {summary.lowStockItems.length === 0 ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-500 text-sm">Semua stok aman</p>
              </div>
            ) : (
              <div className="space-y-2">
                {summary.lowStockItems.slice(0, 5).map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between py-2 px-3 bg-amber-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-medium text-slate-900">
                        {item.product.name}
                      </span>
                    </div>
                    <Badge variant="warning">{item.stock.remaining} tersisa</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Best Sellers & Remaining Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best Sellers */}
        <Card padding="none">
          <CardHeader
            title="Terlaris Hari Ini"
            className="px-6 pt-6 mb-0"
          />
          <div className="px-6 pb-6">
            <div className="space-y-4">
              {summary.bestSellingProduct && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide">Produk</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {summary.bestSellingProduct.name}
                    </p>
                  </div>
                  <Badge>{summary.bestSellingProduct.quantity}x terjual</Badge>
                </div>
              )}
              {summary.bestSellingPackage && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide">Paket</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {summary.bestSellingPackage.name}
                    </p>
                  </div>
                  <Badge>{summary.bestSellingPackage.quantity}x terjual</Badge>
                </div>
              )}
              {!summary.bestSellingProduct && !summary.bestSellingPackage && (
                <div className="py-4 text-center">
                  <p className="text-slate-500 text-sm">Belum ada penjualan hari ini</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Remaining Stock */}
        <Card padding="none">
          <CardHeader
            title="Sisa Stok"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage('stock')}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Lihat Semua
              </Button>
            }
            className="px-6 pt-6 mb-0"
          />
          <div className="px-6 pb-6">
            {summary.remainingStock.length === 0 ? (
              <div className="py-4 text-center">
                <p className="text-slate-500 text-sm">Belum ada stok diatur</p>
              </div>
            ) : (
              <div className="space-y-2">
                {summary.remainingStock.slice(0, 5).map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-sm text-slate-700">{item.product.name}</span>
                    <span className="text-sm font-medium text-slate-900">
                      {item.stock.remaining} {item.product.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader title="Aksi Cepat" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Button variant="outline" onClick={() => setCurrentPage('pos')} className="h-auto py-4 flex-col">
            <ShoppingCart className="w-5 h-5 mb-2" />
            <span>Buat Transaksi</span>
          </Button>
          <Button variant="outline" onClick={() => setCurrentPage('stock')} className="h-auto py-4 flex-col">
            <Package className="w-5 h-5 mb-2" />
            <span>Atur Stok</span>
          </Button>
          <Button variant="outline" onClick={() => setCurrentPage('expenses')} className="h-auto py-4 flex-col">
            <Wallet className="w-5 h-5 mb-2" />
            <span>Catat Pengeluaran</span>
          </Button>
          <Button variant="outline" onClick={() => setCurrentPage('closing')} className="h-auto py-4 flex-col">
            <DollarSign className="w-5 h-5 mb-2" />
            <span>Tutup Kasir</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
