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
  Wallet,
} from 'lucide-react';
import type { Expense } from '../types';

export function Expenses() {
  const {
    expenses,
    expenseCategories,
    selectedDate,
    setSelectedDate,
    addExpense,
    updateExpense,
    deleteExpense,
    addExpenseCategory,
  } = useStore();

  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [newCategoryName, setNewCategoryName] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    amount: '',
    date: selectedDate,
    notes: '',
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Filter expenses
  const filteredExpenses = expenses
    .filter((e) => {
      const matchesDate = e.date === selectedDate;
      const matchesCategory = filterCategory === 'all' || e.categoryId === filterCategory;
      return matchesDate && matchesCategory;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Total expenses
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Group by category
  const expensesByCategory = expenseCategories.map((cat) => ({
    category: cat,
    total: filteredExpenses
      .filter((e) => e.categoryId === cat.id)
      .reduce((sum, e) => sum + e.amount, 0),
    count: filteredExpenses.filter((e) => e.categoryId === cat.id).length,
  }));

  const handleOpenModal = (expense?: Expense) => {
    if (expense) {
      setEditingExpense(expense);
      setFormData({
        name: expense.name,
        categoryId: expense.categoryId,
        amount: expense.amount.toString(),
        date: expense.date,
        notes: expense.notes || '',
      });
    } else {
      setEditingExpense(null);
      setFormData({
        name: '',
        categoryId: expenseCategories[0]?.id || '',
        amount: '',
        date: selectedDate,
        notes: '',
      });
    }
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const expenseData = {
      name: formData.name,
      categoryId: formData.categoryId,
      amount: parseInt(formData.amount),
      date: formData.date,
      notes: formData.notes || undefined,
    };

    if (editingExpense) {
      updateExpense(editingExpense.id, expenseData);
    } else {
      addExpense(expenseData);
    }

    setShowModal(false);
  };

  const handleDelete = (expenseId: string) => {
    if (confirm('Yakin ingin menghapus pengeluaran ini?')) {
      deleteExpense(expenseId);
    }
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addExpenseCategory(newCategoryName.trim());
      setNewCategoryName('');
      setShowCategoryModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pengeluaran</h1>
          <p className="text-slate-500 mt-1">Catat dan kelola pengeluaran harian</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCategoryModal(true)}>
            Kategori
          </Button>
          <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
            Tambah Pengeluaran
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="sm:w-48"
          />
          <Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Kategori' },
              ...expenseCategories.map((c) => ({ value: c.id, label: c.name })),
            ]}
            className="sm:w-48"
          />
        </div>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card padding="md" className="lg:col-span-1">
          <p className="text-sm text-slate-500">Total Hari Ini</p>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalExpenses)}</p>
          <p className="text-sm text-slate-500 mt-1">{filteredExpenses.length} pengeluaran</p>
        </Card>

        <Card padding="md" className="lg:col-span-3">
          <p className="text-sm text-slate-500 mb-3">Per Kategori</p>
          <div className="flex flex-wrap gap-4">
            {expensesByCategory.map(({ category, total, count }) => (
              <div key={category.id} className="flex-1 min-w-[120px]">
                <p className="text-xs text-slate-400">{category.name}</p>
                <p className="font-medium text-slate-900">{formatCurrency(total)}</p>
                <p className="text-xs text-slate-500">{count} item</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Expenses List */}
      <Card padding="none">
        {filteredExpenses.length === 0 ? (
          <div className="py-12 text-center">
            <Wallet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 mb-4">Belum ada pengeluaran hari ini</p>
            <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
              Tambah Pengeluaran
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredExpenses.map((expense) => {
              const category = expenseCategories.find((c) => c.id === expense.categoryId);

              return (
                <div key={expense.id} className="p-4 sm:p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{expense.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge size="sm">{category?.name || '-'}</Badge>
                        {expense.notes && (
                          <span className="text-xs text-slate-400 truncate max-w-[150px]">
                            {expense.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</p>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenModal(expense)}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Expense Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingExpense ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Pengeluaran"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Contoh: Beli bumbu"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Kategori"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              options={expenseCategories.map((c) => ({ value: c.id, label: c.name }))}
              required
            />
            <Input
              label="Tanggal"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Input
            label="Jumlah"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0"
            required
          />

          <Textarea
            label="Catatan (opsional)"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Catatan tambahan..."
          />

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              {editingExpense ? 'Simpan Perubahan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title="Kelola Kategori Pengeluaran"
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
              {expenseCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <span className="text-sm font-medium text-slate-900">{category.name}</span>
                  <Badge>
                    {expenses.filter((e) => e.categoryId === category.id).length} item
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
