import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  Search,
  Receipt,
  ChevronDown,
  ChevronUp,
  XCircle,
} from 'lucide-react';
import type { Transaction } from '../types';

export function Transactions() {
  const {
    transactions,
    transactionItems,
    payments,
    selectedDate,
    setSelectedDate,
    cancelTransaction,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Group transaction items by transactionId for faster lookup
  const itemsByTransactionId = useMemo(() => {
    const map = new Map<string, typeof transactionItems>();
    transactionItems.forEach((item) => {
      const existing = map.get(item.transactionId) || [];
      map.set(item.transactionId, [...existing, item]);
    });
    return map;
  }, [transactionItems]);

  // Group payments by transactionId for faster lookup
  const paymentsByTransactionId = useMemo(() => {
    const map = new Map<string, typeof payments[0]>();
    payments.forEach((payment) => {
      map.set(payment.transactionId, payment);
    });
    return map;
  }, [payments]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        const matchesDate = t.date === selectedDate;
        const matchesSearch = t.transactionNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
        const payment = paymentsByTransactionId.get(t.id);
        const matchesPayment = filterPayment === 'all' || payment?.method === filterPayment;
        return matchesDate && matchesSearch && matchesStatus && matchesPayment;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [transactions, selectedDate, searchQuery, filterStatus, filterPayment, paymentsByTransactionId]);

  const handleCancelTransaction = () => {
    if (!cancellingId || !cancelReason) return;

    const result = cancelTransaction(cancellingId, cancelReason);
    if (result.success) {
      setShowCancelModal(false);
      setCancellingId(null);
      setCancelReason('');
    } else {
      alert(result.error);
    }
  };

  const openCancelModal = (transactionId: string) => {
    setCancellingId(transactionId);
    setShowCancelModal(true);
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Selesai</Badge>;
      case 'cancelled':
        return <Badge variant="danger">Dibatalkan</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash':
        return 'Tunai';
      case 'qris':
        return 'QRIS';
      case 'transfer':
        return 'Transfer';
      case 'ewallet':
        return 'E-Wallet';
      default:
        return method;
    }
  };

  // Calculate totals
  let totalRevenue = 0;
  let totalTransactions = 0;
  for (let i = 0; i < filteredTransactions.length; i++) {
    const t = filteredTransactions[i];
    if (t.status === 'completed') {
      totalRevenue += t.total;
      totalTransactions++;
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Riwayat Transaksi</h1>
        <p className="text-slate-500 mt-1">Lihat dan kelola semua transaksi</p>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <Input
            placeholder="Cari no. transaksi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'completed', label: 'Selesai' },
              { value: 'cancelled', label: 'Dibatalkan' },
            ]}
          />
          <Select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Pembayaran' },
              { value: 'cash', label: 'Tunai' },
              { value: 'qris', label: 'QRIS' },
              { value: 'transfer', label: 'Transfer' },
              { value: 'ewallet', label: 'E-Wallet' },
            ]}
          />
        </div>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card padding="md">
          <p className="text-sm text-slate-500">Total Transaksi</p>
          <p className="text-2xl font-bold text-slate-900">{totalTransactions}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-slate-500">Total Pendapatan</p>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalRevenue)}</p>
        </Card>
      </div>

      {/* Transactions List */}
      <Card padding="none">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center">
            <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Tidak ada transaksi ditemukan</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTransactions.map((transaction) => {
              const items = itemsByTransactionId.get(transaction.id) || [];
              const payment = paymentsByTransactionId.get(transaction.id);
              const isExpanded = expandedId === transaction.id;

              return (
                <div key={transaction.id} className="p-4 sm:p-6">
                  {/* Transaction Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-mono font-medium text-slate-900">
                          {transaction.transactionNumber}
                        </p>
                        {getStatusBadge(transaction.status)}
                        {payment && (
                          <Badge variant="info">{getPaymentMethodLabel(payment.method)}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {format(new Date(transaction.createdAt), 'HH:mm', { locale: localeId })} • {transaction.cashierName}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(transaction.total)}
                      </p>
                      <p className="text-sm text-slate-500">{items.length} item</p>
                    </div>

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : transaction.id)}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      {/* Items */}
                      <div className="space-y-2 mb-4">
                        {items.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-slate-600">
                              {item.itemName} x{item.quantity}
                            </span>
                            <span className="text-slate-900">{formatCurrency(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Totals */}
                      <div className="space-y-1 py-3 border-t border-slate-100">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">Subtotal</span>
                          <span className="text-slate-900">{formatCurrency(transaction.subtotal)}</span>
                        </div>
                        {transaction.discountAmount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500">
                              Diskon {transaction.discountPercent > 0 ? `(${transaction.discountPercent}%)` : ''}
                            </span>
                            <span className="text-red-600">-{formatCurrency(transaction.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-medium pt-1">
                          <span className="text-slate-700">Total</span>
                          <span className="text-slate-900">{formatCurrency(transaction.total)}</span>
                        </div>
                      </div>

                      {/* Payment Info */}
                      {payment && (
                        <div className="py-3 border-t border-slate-100">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Metode</span>
                            <span className="text-slate-900">{getPaymentMethodLabel(payment.method)}</span>
                          </div>
                          {payment.method === 'cash' && (
                            <>
                              <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Diterima</span>
                                <span className="text-slate-900">{formatCurrency(payment.received || 0)}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Kembalian</span>
                                <span className="text-emerald-600">{formatCurrency(payment.change || 0)}</span>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* Notes */}
                      {transaction.notes && (
                        <div className="py-3 border-t border-slate-100">
                          <p className="text-sm text-slate-500">Catatan:</p>
                          <p className="text-sm text-slate-900">{transaction.notes}</p>
                        </div>
                      )}

                      {/* Actions */}
                      {transaction.status === 'completed' && (
                        <div className="pt-3 border-t border-slate-100">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openCancelModal(transaction.id)}
                            icon={<XCircle className="w-4 h-4" />}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            Batalkan Transaksi
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Batalkan Transaksi"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Transaksi yang dibatalkan akan mengembalikan stok. Tindakan ini tidak dapat dibatalkan.
          </p>

          <Select
            label="Alasan Pembatalan"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            options={[
              { value: '', label: 'Pilih alasan' },
              { value: 'Kesalahan input', label: 'Kesalahan input' },
              { value: 'Permintaan pelanggan', label: 'Permintaan pelanggan' },
              { value: 'Pembayaran gagal', label: 'Pembayaran gagal' },
              { value: 'Stok tidak tersedia', label: 'Stok tidak tersedia' },
              { value: 'Lainnya', label: 'Lainnya' },
            ]}
          />

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowCancelModal(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleCancelTransaction}
              disabled={!cancelReason}
            >
              Batalkan Transaksi
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
