import { useState } from 'react';
import { format, addDays, subDays } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useStore } from '../store';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  AlertTriangle,
  XCircle,
  Package,
  Edit,
} from 'lucide-react';

export function Stock() {
  const {
    products,
    categories,
    dailyStocks,
    settings,
    selectedDate,
    setSelectedDate,
    setDailyStock,
    adjustStock,
    getStockForDate,
  } = useStore();

  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');
  const [adjustQuantity, setAdjustQuantity] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkStocks, setBulkStocks] = useState<Record<string, string>>({});

  const today = format(new Date(), 'yyyy-MM-dd');
  const threshold = settings?.lowStockThreshold || 3;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const activeProducts = products.filter((p) => p.isActive);

  const groupedProducts = categories.reduce((acc, category) => {
    const categoryProducts = activeProducts.filter((p) => p.categoryId === category.id);
    if (categoryProducts.length > 0) {
      acc[category.id] = {
        name: category.name,
        products: categoryProducts,
      };
    }
    return acc;
  }, {} as Record<string, { name: string; products: typeof products }>);

  const handleDateChange = (direction: 'prev' | 'next') => {
    const currentDate = new Date(selectedDate);
    const newDate = direction === 'prev' ? subDays(currentDate, 1) : addDays(currentDate, 1);
    setSelectedDate(format(newDate, 'yyyy-MM-dd'));
  };

  const handleSetStock = (productId: string, quantity: number) => {
    if (quantity >= 0) {
      setDailyStock(productId, selectedDate, quantity);
    }
  };

  const handleAdjust = () => {
    if (!selectedProduct || !adjustQuantity || !adjustReason) return;

    const qty = parseInt(adjustQuantity);
    if (qty <= 0) return;

    adjustStock(selectedProduct, selectedDate, adjustType, qty, adjustReason);
    setShowAdjustModal(false);
    setAdjustQuantity('');
    setAdjustReason('');
  };

  const handleBulkSave = () => {
    Object.entries(bulkStocks).forEach(([productId, value]) => {
      const qty = parseInt(value);
      if (!isNaN(qty) && qty >= 0) {
        setDailyStock(productId, selectedDate, qty);
      }
    });
    setBulkMode(false);
    setBulkStocks({});
  };

  const openAdjustModal = (productId: string, type: 'add' | 'subtract') => {
    setSelectedProduct(productId);
    setAdjustType(type);
    setShowAdjustModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stok Harian</h1>
          <p className="text-slate-500 mt-1">Kelola stok untuk penjualan hari ini</p>
        </div>
        <div className="flex gap-2">
          {bulkMode ? (
            <>
              <Button variant="outline" onClick={() => setBulkMode(false)}>
                Batal
              </Button>
              <Button onClick={handleBulkSave}>Simpan Semua</Button>
            </>
          ) : (
            <Button onClick={() => setBulkMode(true)} icon={<Edit className="w-4 h-4" />}>
              Edit Massal
            </Button>
          )}
        </div>
      </div>

      {/* Date Navigator */}
      <Card padding="md">
        <div className="flex items-center justify-between">
          <button
            onClick={() => handleDateChange('prev')}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>

          <div className="text-center">
            <p className="text-lg font-semibold text-slate-900">
              {format(new Date(selectedDate), 'EEEE, d MMMM yyyy', { locale: localeId })}
            </p>
            {selectedDate === today && (
              <Badge variant="success" size="sm" className="mt-1">
                Hari Ini
              </Badge>
            )}
          </div>

          <button
            onClick={() => handleDateChange('next')}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            disabled={selectedDate >= today}
          >
            <ChevronRight
              className={`w-5 h-5 ${selectedDate >= today ? 'text-slate-300' : 'text-slate-600'}`}
            />
          </button>
        </div>
      </Card>

      {/* Stock Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(() => {
          const stocks = dailyStocks.filter((s) => s.date === selectedDate);
          const totalOpening = stocks.reduce((sum, s) => sum + s.openingStock, 0);
          const totalSold = stocks.reduce((sum, s) => sum + s.sold, 0);
          const totalRemaining = stocks.reduce((sum, s) => sum + s.remaining, 0);
          const lowStock = stocks.filter((s) => s.remaining > 0 && s.remaining <= threshold).length;
          const soldOut = stocks.filter((s) => s.remaining === 0).length;

          return (
            <>
              <Card padding="md">
                <p className="text-sm text-slate-500">Stok Awal</p>
                <p className="text-2xl font-bold text-slate-900">{totalOpening}</p>
              </Card>
              <Card padding="md">
                <p className="text-sm text-slate-500">Terjual</p>
                <p className="text-2xl font-bold text-slate-900">{totalSold}</p>
              </Card>
              <Card padding="md">
                <p className="text-sm text-slate-500">Sisa</p>
                <p className="text-2xl font-bold text-slate-900">{totalRemaining}</p>
              </Card>
              <Card padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Peringatan</p>
                    <div className="flex gap-3 mt-1">
                      {lowStock > 0 && (
                        <span className="flex items-center gap-1 text-amber-600 text-sm">
                          <AlertTriangle className="w-4 h-4" />
                          {lowStock}
                        </span>
                      )}
                      {soldOut > 0 && (
                        <span className="flex items-center gap-1 text-red-600 text-sm">
                          <XCircle className="w-4 h-4" />
                          {soldOut}
                        </span>
                      )}
                      {lowStock === 0 && soldOut === 0 && (
                        <span className="text-emerald-600 text-sm">Semua aman</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </>
          );
        })()}
      </div>

      {/* Stock Table by Category */}
      {Object.entries(groupedProducts).map(([categoryId, { name, products: categoryProducts }]) => (
        <Card key={categoryId} padding="none">
          <CardHeader title={name} className="px-6 pt-6 mb-0" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left text-sm font-medium text-slate-500 px-6 py-3">Produk</th>
                  <th className="text-center text-sm font-medium text-slate-500 px-3 py-3 w-24">
                    Stok Awal
                  </th>
                  <th className="text-center text-sm font-medium text-slate-500 px-3 py-3 w-20">
                    Terjual
                  </th>
                  <th className="text-center text-sm font-medium text-slate-500 px-3 py-3 w-20">
                    Adjust
                  </th>
                  <th className="text-center text-sm font-medium text-slate-500 px-3 py-3 w-20">
                    Sisa
                  </th>
                  <th className="text-center text-sm font-medium text-slate-500 px-3 py-3 w-24">
                    Status
                  </th>
                  <th className="text-right text-sm font-medium text-slate-500 px-6 py-3 w-32">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {categoryProducts.map((product) => {
                  const stock = getStockForDate(product.id, selectedDate);
                  const remaining = stock?.remaining || 0;
                  const isSoldOut = remaining === 0 && (stock?.openingStock || 0) > 0;
                  const isLowStock = remaining > 0 && remaining <= threshold;

                  return (
                    <tr key={product.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                            <Package className="w-4 h-4 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{product.name}</p>
                            <p className="text-sm text-slate-500">{formatCurrency(product.sellingPrice)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-center">
                        {bulkMode ? (
                          <Input
                            type="number"
                            value={bulkStocks[product.id] ?? (stock?.openingStock || '')}
                            onChange={(e) =>
                              setBulkStocks((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                            className="w-20 text-center"
                            min="0"
                          />
                        ) : (
                          <span className="font-medium text-slate-900">
                            {stock?.openingStock || 0}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className="text-slate-600">{stock?.sold || 0}</span>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span
                          className={
                            (stock?.adjusted || 0) > 0
                              ? 'text-emerald-600'
                              : (stock?.adjusted || 0) < 0
                              ? 'text-red-600'
                              : 'text-slate-400'
                          }
                        >
                          {(stock?.adjusted || 0) > 0 ? '+' : ''}
                          {stock?.adjusted || 0}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className="font-semibold text-slate-900">{remaining}</span>
                      </td>
                      <td className="px-3 py-4 text-center">
                        {isSoldOut && <Badge variant="danger">Habis</Badge>}
                        {isLowStock && <Badge variant="warning">Menipis</Badge>}
                        {!isSoldOut && !isLowStock && remaining > 0 && (
                          <Badge variant="success">Aman</Badge>
                        )}
                        {!stock && <Badge>Belum diatur</Badge>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {!bulkMode && (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openAdjustModal(product.id, 'add')}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Tambah stok"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openAdjustModal(product.id, 'subtract')}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Kurangi stok"
                              disabled={remaining === 0}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      {/* Quick Add Stock - for products without stock */}
      {(() => {
        const productsWithoutStock = activeProducts.filter(
          (p) => !dailyStocks.some((s) => s.productId === p.id && s.date === selectedDate)
        );

        if (productsWithoutStock.length > 0 && !bulkMode) {
          return (
            <Card>
              <CardHeader
                title="Belum Ada Stok"
                subtitle="Produk berikut belum diatur stoknya untuk hari ini"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {productsWithoutStock.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                  >
                    <span className="text-sm font-medium text-slate-900">{product.name}</span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="0"
                        className="w-20 text-center"
                        min="0"
                        onBlur={(e) => {
                          const qty = parseInt(e.target.value);
                          if (!isNaN(qty) && qty > 0) {
                            handleSetStock(product.id, qty);
                            e.target.value = '';
                          }
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        }
        return null;
      })()}

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={showAdjustModal}
        onClose={() => setShowAdjustModal(false)}
        title={adjustType === 'add' ? 'Tambah Stok' : 'Kurangi Stok'}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {adjustType === 'add'
              ? 'Tambahkan stok dengan alasan yang jelas'
              : 'Kurangi stok dengan alasan yang jelas'}
          </p>

          <Input
            label="Jumlah"
            type="number"
            value={adjustQuantity}
            onChange={(e) => setAdjustQuantity(e.target.value)}
            placeholder="0"
            min="1"
          />

          <Select
            label="Alasan"
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
            options={
              adjustType === 'add'
                ? [
                    { value: '', label: 'Pilih alasan' },
                    { value: 'Restok', label: 'Restok' },
                    { value: 'Koreksi kesalahan input', label: 'Koreksi kesalahan input' },
                    { value: 'Retur dari pelanggan', label: 'Retur dari pelanggan' },
                    { value: 'Lainnya', label: 'Lainnya' },
                  ]
                : [
                    { value: '', label: 'Pilih alasan' },
                    { value: 'Rusak/kadaluarsa', label: 'Rusak/kadaluarsa' },
                    { value: 'Hilang', label: 'Hilang' },
                    { value: 'Koreksi kesalahan input', label: 'Koreksi kesalahan input' },
                    { value: 'Digunakan sendiri', label: 'Digunakan sendiri' },
                    { value: 'Lainnya', label: 'Lainnya' },
                  ]
            }
          />

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowAdjustModal(false)}>
              Batal
            </Button>
            <Button
              className="flex-1"
              onClick={handleAdjust}
              disabled={!adjustQuantity || !adjustReason}
            >
              Simpan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
