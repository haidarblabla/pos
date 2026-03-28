import { useState } from 'react';
import { useStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Search,
} from 'lucide-react';
import type { Product } from '../types';

export function Products() {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
  } = useStore();

  const [showProductModal, setShowProductModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [newCategoryName, setNewCategoryName] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    sellingPrice: '',
    costPrice: '',
    unit: 'porsi',
    sku: '',
    notes: '',
    isActive: true,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.categoryId === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        categoryId: product.categoryId,
        sellingPrice: product.sellingPrice.toString(),
        costPrice: product.costPrice.toString(),
        unit: product.unit,
        sku: product.sku || '',
        notes: product.notes || '',
        isActive: product.isActive,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        categoryId: categories[0]?.id || '',
        sellingPrice: '',
        costPrice: '',
        unit: 'porsi',
        sku: '',
        notes: '',
        isActive: true,
      });
    }
    setShowProductModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const productData = {
      name: formData.name,
      categoryId: formData.categoryId,
      sellingPrice: parseInt(formData.sellingPrice),
      costPrice: parseInt(formData.costPrice),
      unit: formData.unit,
      sku: formData.sku || undefined,
      notes: formData.notes || undefined,
      isActive: formData.isActive,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct(productData);
    }

    setShowProductModal(false);
  };

  const handleDelete = (productId: string) => {
    if (confirm('Yakin ingin menghapus produk ini?')) {
      deleteProduct(productId);
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim());
      setNewCategoryName('');
      setShowCategoryModal(false);
    }
  };

  const profit = parseInt(formData.sellingPrice) - parseInt(formData.costPrice);
  const profitMargin = parseInt(formData.sellingPrice)
    ? ((profit / parseInt(formData.sellingPrice)) * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Produk</h1>
          <p className="text-slate-500 mt-1">Kelola daftar produk Anda</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCategoryModal(true)}>
            Kategori
          </Button>
          <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
            Tambah Produk
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Kategori' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
            className="sm:w-48"
          />
        </div>
      </Card>

      {/* Products Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-sm font-medium text-slate-500 px-6 py-4">Produk</th>
                <th className="text-left text-sm font-medium text-slate-500 px-4 py-4">Kategori</th>
                <th className="text-right text-sm font-medium text-slate-500 px-4 py-4">Harga Jual</th>
                <th className="text-right text-sm font-medium text-slate-500 px-4 py-4">HPP</th>
                <th className="text-right text-sm font-medium text-slate-500 px-4 py-4">Margin</th>
                <th className="text-center text-sm font-medium text-slate-500 px-4 py-4">Status</th>
                <th className="text-right text-sm font-medium text-slate-500 px-6 py-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Tidak ada produk ditemukan</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const category = categories.find((c) => c.id === product.categoryId);
                  const productProfit = product.sellingPrice - product.costPrice;
                  const margin = ((productProfit / product.sellingPrice) * 100).toFixed(1);

                  return (
                    <tr key={product.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                            <Package className="w-5 h-5 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{product.name}</p>
                            {product.sku && (
                              <p className="text-xs text-slate-500">{product.sku}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge>{category?.name || '-'}</Badge>
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-slate-900">
                        {formatCurrency(product.sellingPrice)}
                      </td>
                      <td className="px-4 py-4 text-right text-slate-600">
                        {formatCurrency(product.costPrice)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={productProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                          {margin}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge variant={product.isActive ? 'success' : 'default'}>
                          {product.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenModal(product)}
                            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Product Modal */}
      <Modal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        title={editingProduct ? 'Edit Produk' : 'Tambah Produk'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nama Produk"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Ayam Goreng"
              required
            />
            <Select
              label="Kategori"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Harga Jual"
              type="number"
              value={formData.sellingPrice}
              onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
              placeholder="0"
              required
            />
            <Input
              label="HPP (Harga Pokok)"
              type="number"
              value={formData.costPrice}
              onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
              placeholder="0"
              required
            />
          </div>

          {formData.sellingPrice && formData.costPrice && (
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Profit per item:</span>
                <span className={profit >= 0 ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                  {formatCurrency(profit)} ({profitMargin}%)
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Satuan"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              placeholder="porsi, potong, gelas"
            />
            <Input
              label="SKU/Kode (opsional)"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="PRD-001"
            />
          </div>

          <Textarea
            label="Catatan (opsional)"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Catatan tambahan..."
          />

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
            <label htmlFor="isActive" className="text-sm text-slate-700">
              Produk aktif (dapat dijual)
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setShowProductModal(false)}>
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title="Kelola Kategori"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Nama kategori baru"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleAddCategory} icon={<Plus className="w-4 h-4" />}>
              Tambah
            </Button>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-sm font-medium text-slate-700 mb-3">Kategori saat ini:</p>
            <div className="space-y-2">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <span className="text-sm font-medium text-slate-900">{category.name}</span>
                  <Badge>
                    {products.filter((p) => p.categoryId === category.id).length} produk
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={() => setShowCategoryModal(false)}>
            Tutup
          </Button>
        </div>
      </Modal>
    </div>
  );
}
