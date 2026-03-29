import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Boxes,
  X,
} from 'lucide-react';
import type { Package as PackageType } from '../types';

export function Packages() {
  const {
    packages,
    packageItems,
    products,
    addPackage,
    updatePackage,
    deletePackage,
  } = useStore();

  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<PackageType | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sellingPrice: '',
    notes: '',
    isActive: true,
  });

  const [selectedItems, setSelectedItems] = useState<{ productId: string; quantity: number }[]>([]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const activeProducts = products.filter((p) => p.isActive);

  const handleOpenModal = (pkg?: PackageType) => {
    if (pkg) {
      setEditingPackage(pkg);
      setFormData({
        name: pkg.name,
        sellingPrice: pkg.sellingPrice.toString(),
        notes: pkg.notes || '',
        isActive: pkg.isActive,
      });
      const items = packageItems
        .filter((pi) => pi.packageId === pkg.id)
        .map((pi) => ({ productId: pi.productId, quantity: pi.quantity }));
      setSelectedItems(items);
    } else {
      setEditingPackage(null);
      setFormData({
        name: '',
        sellingPrice: '',
        notes: '',
        isActive: true,
      });
      setSelectedItems([]);
    }
    setShowModal(true);
  };

  const handleAddItem = (productId: string) => {
    const existing = selectedItems.find((i) => i.productId === productId);
    if (existing) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setSelectedItems([...selectedItems, { productId, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (productId: string) => {
    setSelectedItems(selectedItems.filter((i) => i.productId !== productId));
  };

  const handleUpdateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
    } else {
      setSelectedItems(
        selectedItems.map((i) => (i.productId === productId ? { ...i, quantity } : i))
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedItems.length === 0) {
      alert('Pilih minimal satu produk untuk paket');
      return;
    }

    const packageData = {
      name: formData.name,
      sellingPrice: parseInt(formData.sellingPrice),
      notes: formData.notes || undefined,
      isActive: formData.isActive,
    };

    if (editingPackage) {
      updatePackage(editingPackage.id, packageData, selectedItems);
    } else {
      addPackage(packageData, selectedItems);
    }

    setShowModal(false);
  };

  const handleDelete = (packageId: string) => {
    if (confirm('Yakin ingin menghapus paket ini?')) {
      deletePackage(packageId);
    }
  };

  const productMap = useMemo(() => {
    const map = new Map<string, typeof products[0]>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  // Calculate total cost of selected items
  const totalCost = selectedItems.reduce((sum, item) => {
    const product = productMap.get(item.productId);
    return sum + (product?.costPrice || 0) * item.quantity;
  }, 0);

  const totalRetail = selectedItems.reduce((sum, item) => {
    const product = productMap.get(item.productId);
    return sum + (product?.sellingPrice || 0) * item.quantity;
  }, 0);

  const packageProfit = parseInt(formData.sellingPrice) - totalCost;
  const profitMargin = parseInt(formData.sellingPrice)
    ? ((packageProfit / parseInt(formData.sellingPrice)) * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paket / Bundling</h1>
          <p className="text-slate-500 mt-1">Kelola paket produk untuk penjualan</p>
        </div>
        <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
          Tambah Paket
        </Button>
      </div>

      {/* Packages Grid */}
      {packages.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 mb-4">Belum ada paket</p>
            <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
              Buat Paket Pertama
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map((pkg) => {
            const items = packageItems.filter((pi) => pi.packageId === pkg.id);
            const cost = items.reduce((sum, item) => {
              const product = productMap.get(item.productId);
              return sum + (product?.costPrice || 0) * item.quantity;
            }, 0);
            const profit = pkg.sellingPrice - cost;
            const margin = ((profit / pkg.sellingPrice) * 100).toFixed(1);

            return (
              <Card key={pkg.id} padding="none">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Boxes className="w-5 h-5 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{pkg.name}</h3>
                        <Badge variant={pkg.isActive ? 'success' : 'default'} size="sm">
                          {pkg.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Package Items */}
                  <div className="space-y-2 mb-4">
                    {items.map((item) => {
                      const product = productMap.get(item.productId);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-1 text-sm"
                        >
                          <span className="text-slate-600">{product?.name}</span>
                          <span className="text-slate-400">x{item.quantity}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pricing */}
                  <div className="p-3 bg-slate-50 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Harga Paket</span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(pkg.sellingPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">HPP</span>
                      <span className="text-slate-600">{formatCurrency(cost)}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                      <span className="text-slate-500">Profit</span>
                      <span className={profit >= 0 ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                        {formatCurrency(profit)} ({margin}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-6 py-3 border-t border-slate-100 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleOpenModal(pkg)}
                    icon={<Edit className="w-4 h-4" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(pkg.id)}
                    className="text-red-600 hover:bg-red-50"
                    icon={<Trash2 className="w-4 h-4" />}
                  >
                    Hapus
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Package Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingPackage ? 'Edit Paket' : 'Tambah Paket'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <Input
              label="Nama Paket"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Paket Hemat A"
              required
            />

            <Input
              label="Harga Jual Paket"
              type="number"
              value={formData.sellingPrice}
              onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
              placeholder="0"
              required
            />
          </div>

          {/* Product Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Pilih Produk
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
              {activeProducts.map((product) => {
                const isSelected = selectedItems.some((i) => i.productId === product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleAddItem(product.id)}
                    className={`
                      p-2 text-sm rounded-lg border text-left transition-colors
                      ${isSelected
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300'
                      }
                    `}
                  >
                    <p className="font-medium text-slate-900 truncate">{product.name}</p>
                    <p className="text-xs text-slate-500">{formatCurrency(product.sellingPrice)}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Items */}
          {selectedItems.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Item Terpilih
              </label>
              <div className="space-y-2">
                {selectedItems.map((item) => {
                  const product = productMap.get(item.productId);
                  return (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-900">{product?.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-slate-300 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQuantity(item.productId, item.quantity - 1)}
                            className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span className="px-3 text-sm font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQuantity(item.productId, item.quantity + 1)}
                            className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.productId)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Profit Preview */}
          {selectedItems.length > 0 && formData.sellingPrice && (
            <div className="p-4 bg-slate-50 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total HPP</span>
                <span className="text-slate-900">{formatCurrency(totalCost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Harga satuan normal</span>
                <span className="text-slate-900">{formatCurrency(totalRetail)}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                <span className="text-slate-600">Profit per paket</span>
                <span className={packageProfit >= 0 ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                  {formatCurrency(packageProfit)} ({profitMargin}%)
                </span>
              </div>
              {parseInt(formData.sellingPrice) < totalRetail && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Hemat pelanggan</span>
                  <span className="text-blue-600 font-medium">
                    {formatCurrency(totalRetail - parseInt(formData.sellingPrice))}
                  </span>
                </div>
              )}
            </div>
          )}

          <Textarea
            label="Catatan (opsional)"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Catatan tambahan..."
          />

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="pkgActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
            <label htmlFor="pkgActive" className="text-sm text-slate-700">
              Paket aktif (dapat dijual)
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              {editingPackage ? 'Simpan Perubahan' : 'Buat Paket'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
