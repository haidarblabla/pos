import { useState } from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useStore } from '../store';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  ClipboardCheck,
  Check,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Wallet,
  Receipt,
  MessageCircle,
} from 'lucide-react';

export function Closing() {
  const {
    selectedDate,
    getDailySummary,
    dailyClosings,
    closeDailyReport,
    generateWhatsAppReport,
    transactions,
    payments,
    settings,
  } = useStore();

  const [showCloseModal, setShowCloseModal] = useState(false);
  const [actualCash, setActualCash] = useState('');
  const [closingNotes, setClosingNotes] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');
  const summary = getDailySummary(selectedDate);
  const existingClosing = dailyClosings.find((c) => c.date === selectedDate);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate expected cash
  const dayTransactions = transactions.filter(
    (t) => t.date === selectedDate && t.status === 'completed'
  );
  const dayPayments = payments.filter((p) =>
    dayTransactions.some((t) => t.id === p.transactionId)
  );
  const expectedCash = dayPayments
    .filter((p) => p.method === 'cash')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleClose = () => {
    const cash = parseInt(actualCash) || 0;
    closeDailyReport(selectedDate, cash, closingNotes || undefined);
    setShowCloseModal(false);
    setActualCash('');
    setClosingNotes('');
  };

  const handleWhatsAppShare = () => {
    const report = generateWhatsAppReport(selectedDate);
    const encodedReport = encodeURIComponent(report);
    const whatsappUrl = `https://wa.me/${settings?.whatsappNumber || ''}?text=${encodedReport}`;
    window.open(whatsappUrl, '_blank');
  };

  const discrepancy = existingClosing
    ? (existingClosing.actualCash || 0) - existingClosing.expectedCash
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tutup Harian</h1>
          <p className="text-slate-500 mt-1">
            {format(new Date(selectedDate), 'EEEE, d MMMM yyyy', { locale: localeId })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleWhatsAppShare}
            icon={<MessageCircle className="w-4 h-4" />}
          >
            WhatsApp
          </Button>
          {!existingClosing && selectedDate <= today && (
            <Button onClick={() => setShowCloseModal(true)} icon={<ClipboardCheck className="w-4 h-4" />}>
              Tutup Hari Ini
            </Button>
          )}
        </div>
      </div>

      {/* Status Badge */}
      {existingClosing && (
        <Card className="bg-emerald-50 border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <Check className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-medium text-emerald-900">Hari ini sudah ditutup</p>
              <p className="text-sm text-emerald-700">
                Ditutup pada {format(new Date(existingClosing.createdAt), 'HH:mm', { locale: localeId })}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Transaksi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{summary.totalTransactions}</p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100">
              <Receipt className="w-5 h-5 text-slate-600" />
            </div>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Pendapatan</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(summary.revenue)}</p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Laba Kotor</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(summary.grossProfit)}</p>
            </div>
            <div className="p-2 rounded-lg bg-blue-50">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Laba Bersih</p>
              <p className={`text-xl font-bold mt-1 ${summary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(summary.netProfit)}
              </p>
            </div>
            <div className={`p-2 rounded-lg ${summary.netProfit >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
              <TrendingUp className={`w-5 h-5 ${summary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`} />
            </div>
          </div>
        </Card>
      </div>

      {/* Financial Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Section */}
        <Card padding="none">
          <CardHeader title="Penjualan Tunai" className="px-6 pt-6 mb-0" />
          <div className="px-6 pb-6">
            <div className="space-y-4">
              <div className="flex justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">Total Penjualan Tunai</span>
                <span className="font-semibold text-slate-900">{formatCurrency(summary.cashSales)}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">Kas Diharapkan</span>
                <span className="font-semibold text-slate-900">{formatCurrency(expectedCash)}</span>
              </div>
              {existingClosing && (
                <>
                  <div className="flex justify-between py-3 border-b border-slate-100">
                    <span className="text-slate-600">Kas Aktual</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(existingClosing.actualCash || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-slate-600">Selisih</span>
                    <span className={`font-semibold ${discrepancy === 0 ? 'text-emerald-600' : discrepancy > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                      {discrepancy === 0 ? 'Pas' : formatCurrency(discrepancy)}
                      {discrepancy > 0 && ' (Lebih)'}
                      {discrepancy < 0 && ' (Kurang)'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Non-Cash Section */}
        <Card padding="none">
          <CardHeader title="Penjualan Non-Tunai" className="px-6 pt-6 mb-0" />
          <div className="px-6 pb-6">
            <div className="space-y-4">
              {(['qris', 'transfer', 'ewallet'] as const).map((method) => {
                const methodTotal = dayPayments
                  .filter((p) => p.method === method)
                  .reduce((sum, p) => sum + p.amount, 0);
                const methodCount = dayPayments.filter((p) => p.method === method).length;
                
                return (
                  <div key={method} className="flex justify-between py-3 border-b border-slate-100">
                    <div>
                      <span className="text-slate-600 capitalize">
                        {method === 'qris' ? 'QRIS' : method === 'ewallet' ? 'E-Wallet' : 'Transfer'}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">({methodCount} trx)</span>
                    </div>
                    <span className="font-semibold text-slate-900">{formatCurrency(methodTotal)}</span>
                  </div>
                );
              })}
              <div className="flex justify-between py-3">
                <span className="font-medium text-slate-900">Total Non-Tunai</span>
                <span className="font-bold text-slate-900">{formatCurrency(summary.nonCashSales)}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Expenses & Profit */}
      <Card padding="none">
        <CardHeader title="Ringkasan Keuangan" className="px-6 pt-6 mb-0" />
        <div className="px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 uppercase tracking-wide">Pendapatan</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{formatCurrency(summary.revenue)}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 uppercase tracking-wide">HPP</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{formatCurrency(summary.cogs)}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600 uppercase tracking-wide">Laba Kotor</p>
              <p className="text-lg font-bold text-blue-700 mt-1">{formatCurrency(summary.grossProfit)}</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg">
              <p className="text-xs text-amber-600 uppercase tracking-wide">Pengeluaran</p>
              <p className="text-lg font-bold text-amber-700 mt-1">{formatCurrency(summary.expenses)}</p>
            </div>
            <div className={`p-4 rounded-lg ${summary.netProfit >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
              <p className={`text-xs uppercase tracking-wide ${summary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                Laba Bersih
              </p>
              <p className={`text-lg font-bold mt-1 ${summary.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {formatCurrency(summary.netProfit)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Stock Summary */}
      <Card padding="none">
        <CardHeader title="Status Stok" className="px-6 pt-6 mb-0" />
        <div className="px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-500">Sisa Stok</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{summary.remainingStock.length}</p>
              <p className="text-xs text-slate-400">item tersedia</p>
            </div>
            <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <p className="text-sm text-amber-600">Stok Menipis</p>
              </div>
              <p className="text-2xl font-bold text-amber-700 mt-1">{summary.lowStockItems.length}</p>
              <p className="text-xs text-amber-600">item perlu restok</p>
            </div>
            <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
              <p className="text-sm text-red-600">Habis Terjual</p>
              <p className="text-2xl font-bold text-red-700 mt-1">{summary.soldOutItems.length}</p>
              <p className="text-xs text-red-600">item sold out</p>
            </div>
          </div>

          {/* Best Sellers */}
          {(summary.bestSellingProduct || summary.bestSellingPackage) && (
            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-sm font-medium text-slate-900 mb-3">Produk Terlaris Hari Ini</p>
              <div className="flex flex-wrap gap-2">
                {summary.bestSellingProduct && (
                  <Badge variant="success" size="sm">
                    {summary.bestSellingProduct.name} ({summary.bestSellingProduct.quantity}x)
                  </Badge>
                )}
                {summary.bestSellingPackage && (
                  <Badge variant="info" size="sm">
                    {summary.bestSellingPackage.name} ({summary.bestSellingPackage.quantity}x)
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Closing Notes */}
      {existingClosing?.notes && (
        <Card padding="md">
          <p className="text-sm font-medium text-slate-900 mb-2">Catatan Penutupan</p>
          <p className="text-slate-600">{existingClosing.notes}</p>
        </Card>
      )}

      {/* Close Modal */}
      <Modal
        isOpen={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        title="Tutup Harian"
        size="md"
      >
        <div className="space-y-6">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-900">Perhatian</p>
                <p className="text-sm text-amber-700 mt-1">
                  Setelah ditutup, laporan harian tidak dapat diubah. Pastikan semua transaksi sudah tercatat dengan benar.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Transaksi</span>
              <span className="font-semibold">{summary.totalTransactions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Pendapatan</span>
              <span className="font-semibold">{formatCurrency(summary.revenue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Kas Diharapkan</span>
              <span className="font-semibold">{formatCurrency(expectedCash)}</span>
            </div>
          </div>

          <Input
            label="Kas Aktual (Tunai)"
            type="number"
            value={actualCash}
            onChange={(e) => setActualCash(e.target.value)}
            placeholder="Masukkan jumlah kas aktual"
            icon={<Wallet className="w-4 h-4" />}
          />

          {actualCash && (
            <div className={`p-3 rounded-lg ${
              parseInt(actualCash) === expectedCash
                ? 'bg-emerald-50 text-emerald-700'
                : parseInt(actualCash) > expectedCash
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-red-50 text-red-700'
            }`}>
              <p className="text-sm font-medium">
                Selisih: {formatCurrency((parseInt(actualCash) || 0) - expectedCash)}
                {parseInt(actualCash) === expectedCash && ' (Pas)'}
                {parseInt(actualCash) > expectedCash && ' (Lebih)'}
                {parseInt(actualCash) < expectedCash && ' (Kurang)'}
              </p>
            </div>
          )}

          <Textarea
            label="Catatan (Opsional)"
            value={closingNotes}
            onChange={(e) => setClosingNotes(e.target.value)}
            placeholder="Catatan untuk penutupan hari ini..."
            rows={3}
          />

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowCloseModal(false)} className="flex-1">
              Batal
            </Button>
            <Button onClick={handleClose} className="flex-1" icon={<Check className="w-4 h-4" />}>
              Konfirmasi Tutup
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
