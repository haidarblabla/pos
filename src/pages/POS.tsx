import { useState } from 'react';
import { format } from 'date-fns';
import { useStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Package,
  AlertCircle,
  Check,
  Printer,
  X,
  Percent,
} from 'lucide-react';
import type { CartItem, Payment } from '../types';

export function POS() {
  const {
    products,
    packages,
    packageItems,
    categories,
    dailyStocks,
    cart,
    cartDiscount,
    cartDiscountPercent,
    cartNotes,
    addToCart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    setCartDiscount,
    setCartNotes,
    checkout,
    canCheckout,
    getAvailableStock,
    getPackageAvailability,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Payment['method']>('cash');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [lastTransaction, setLastTransaction] = useState<{ total: number; change: number; method: string } | null>(null);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount');
  const [discountValue, setDiscountValue] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Filter active products
  const activeProducts = products.filter((p) => p.isActive);
  const activePackages = packages.filter((p) => p.isActive);

  // Filter by search and category
  const filteredProducts = activeProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredPackages = activePackages.filter((pkg) =>
    pkg.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate cart totals
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const discountAmount = cartDiscountPercent > 0
    ? Math.round(subtotal * cartDiscountPercent / 100)
    : cartDiscount;
  const total = subtotal - discountAmount;

  // Get cart validation
  const { canProceed, errors } = canCheckout();

  // Get package cost price
  const getPackageCostPrice = (packageId: string) => {
    const items = packageItems.filter((pi) => pi.packageId === packageId);
    return items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product?.costPrice || 0) * item.quantity;
    }, 0);
  };

  // Handle add product to cart
  const handleAddProduct = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const available = getAvailableStock(productId, today);
    const inCart = cart.find((c) => c.itemType === 'product' && c.itemId === productId);
    const currentQty = inCart?.quantity || 0;

    if (available <= currentQty) {
      return; // Not enough stock
    }

    addToCart({
      itemType: 'product',
      itemId: productId,
      name: product.name,
      quantity: 1,
      unitPrice: product.sellingPrice,
      costPrice: product.costPrice,
    });
  };

  // Handle add package to cart
  const handleAddPackage = (packageId: string) => {
    const pkg = packages.find((p) => p.id === packageId);
    if (!pkg) return;

    const available = getPackageAvailability(packageId, today);
    const inCart = cart.find((c) => c.itemType === 'package' && c.itemId === packageId);
    const currentQty = inCart?.quantity || 0;

    if (available <= currentQty) {
      return;
    }

    const costPrice = getPackageCostPrice(packageId);
    const componentProducts = packageItems
      .filter((pi) => pi.packageId === packageId)
      .map((pi) => ({ productId: pi.productId, quantity: pi.quantity }));

    addToCart({
      itemType: 'package',
      itemId: packageId,
      name: pkg.name,
      quantity: 1,
      unitPrice: pkg.sellingPrice,
      costPrice,
      componentProducts,
    });
  };

  // Handle payment
  const handlePayment = () => {
    setPaymentError('');

    if (paymentMethod === 'cash') {
      const received = parseInt(receivedAmount) || 0;
      if (received < total) {
        setPaymentError('Uang yang diterima kurang dari total');
        return;
      }

      const result = checkout('cash', received);
      if (result.success) {
        setLastTransaction({ total, change: received - total, method: 'cash' });
        setShowPaymentModal(false);
        setShowSuccessModal(true);
        setReceivedAmount('');
      } else {
        setPaymentError(result.error || 'Gagal memproses pembayaran');
      }
    } else {
      const result = checkout(paymentMethod);
      if (result.success) {
        setLastTransaction({ total, change: 0, method: paymentMethod });
        setShowPaymentModal(false);
        setShowSuccessModal(true);
      } else {
        setPaymentError(result.error || 'Gagal memproses pembayaran');
      }
    }
  };

  // Apply discount
  const handleApplyDiscount = () => {
    const value = parseInt(discountValue) || 0;
    if (discountType === 'percent') {
      setCartDiscount(0, Math.min(value, 100));
    } else {
      setCartDiscount(Math.min(value, subtotal), 0);
    }
    setShowDiscountModal(false);
    setDiscountValue('');
  };

  // Quick cash amounts
  const quickAmounts = [
    total,
    Math.ceil(total / 5000) * 5000,
    Math.ceil(total / 10000) * 10000,
    Math.ceil(total / 20000) * 20000,
    Math.ceil(total / 50000) * 50000,
    100000,
  ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 6);

  return (
    <div className="h-[calc(100vh-8rem)] lg:h-[calc(100vh-4rem)] flex flex-col lg:flex-row gap-4">
      {/* Products Panel */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Search & Filter */}
        <Card padding="md" className="mb-4 flex-shrink-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Cari produk atau paket..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search className="w-4 h-4" />}
              />
            </div>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              options={[
                { value: 'all', label: 'Semua Kategori' },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
              className="sm:w-48"
            />
          </div>
        </Card>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto">
          {/* Packages Section */}
          {filteredPackages.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3 px-1">
                Paket
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredPackages.map((pkg) => {
                  const available = getPackageAvailability(pkg.id, today);
                  const inCart = cart.find((c) => c.itemType === 'package' && c.itemId === pkg.id);
                  const canAdd = available > (inCart?.quantity || 0);
                  const isUnavailable = available === 0;

                  return (
                    <button
                      key={pkg.id}
                      onClick={() => handleAddPackage(pkg.id)}
                      disabled={!canAdd}
                      className={`
                        p-4 rounded-xl border text-left transition-all
                        ${isUnavailable
                          ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                          : canAdd
                            ? 'bg-white border-slate-200 hover:border-slate-900 hover:shadow-md'
                            : 'bg-amber-50 border-amber-200'
                        }
                      `}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <Package className="w-5 h-5 text-slate-400" />
                        {isUnavailable && <Badge variant="danger" size="sm">Habis</Badge>}
                        {!isUnavailable && available <= 3 && (
                          <Badge variant="warning" size="sm">{available}</Badge>
                        )}
                      </div>
                      <p className="font-medium text-sm text-slate-900 line-clamp-2">{pkg.name}</p>
                      <p className="text-sm font-semibold text-slate-900 mt-2">
                        {formatCurrency(pkg.sellingPrice)}
                      </p>
                      {inCart && (
                        <Badge variant="info" size="sm" className="mt-2">
                          {inCart.quantity} di keranjang
                        </Badge>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Products Section */}
          <div>
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3 px-1">
              Produk
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const stock = dailyStocks.find(
                  (s) => s.productId === product.id && s.date === today
                );
                const available = stock?.remaining || 0;
                const inCart = cart.find((c) => c.itemType === 'product' && c.itemId === product.id);
                const canAdd = available > (inCart?.quantity || 0);
                const isUnavailable = available === 0;

                return (
                  <button
                    key={product.id}
                    onClick={() => handleAddProduct(product.id)}
                    disabled={!canAdd}
                    className={`
                      p-4 rounded-xl border text-left transition-all
                      ${isUnavailable
                        ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                        : canAdd
                          ? 'bg-white border-slate-200 hover:border-slate-900 hover:shadow-md'
                          : 'bg-amber-50 border-amber-200'
                      }
                    `}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <ShoppingBag className="w-5 h-5 text-slate-400" />
                      {isUnavailable && <Badge variant="danger" size="sm">Habis</Badge>}
                      {!isUnavailable && available <= 3 && (
                        <Badge variant="warning" size="sm">{available}</Badge>
                      )}
                    </div>
                    <p className="font-medium text-sm text-slate-900 line-clamp-2">{product.name}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-2">
                      {formatCurrency(product.sellingPrice)}
                    </p>
                    {inCart && (
                      <Badge variant="info" size="sm" className="mt-2">
                        {inCart.quantity} di keranjang
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 && filteredPackages.length === 0 && (
            <div className="text-center py-12">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Tidak ada produk ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <Card padding="none" className="w-full lg:w-96 flex flex-col flex-shrink-0 max-h-[50vh] lg:max-h-full">
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Keranjang</h2>
            <p className="text-sm text-slate-500">{cart.length} item</p>
          </div>
          {cart.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              Kosongkan
            </Button>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Keranjang kosong</p>
              <p className="text-sm text-slate-400 mt-1">Pilih produk untuk memulai</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  onUpdateQuantity={(qty) => updateCartItemQuantity(item.id, qty)}
                  onRemove={() => removeFromCart(item.id)}
                  formatCurrency={formatCurrency}
                />
              ))}
            </div>
          )}
        </div>

        {/* Cart Errors */}
        {errors.length > 0 && (
          <div className="px-4 pb-2">
            {errors.map((error, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            ))}
          </div>
        )}

        {/* Cart Footer */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-slate-200 space-y-4">
            {/* Notes */}
            <Textarea
              placeholder="Catatan (opsional)"
              value={cartNotes}
              onChange={(e) => setCartNotes(e.target.value)}
              className="text-sm"
            />

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <button
                  onClick={() => setShowDiscountModal(true)}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Percent className="w-3 h-3" />
                  Diskon
                </button>
                <span>- {formatCurrency(discountAmount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              className="w-full"
              size="lg"
              disabled={!canProceed}
              onClick={() => setShowPaymentModal(true)}
            >
              Bayar {formatCurrency(total)}
            </Button>
          </div>
        )}
      </Card>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Pembayaran"
        size="md"
      >
        <div className="space-y-6">
          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'cash', label: 'Tunai' },
                { value: 'qris', label: 'QRIS' },
                { value: 'transfer', label: 'Transfer' },
                { value: 'ewallet', label: 'E-Wallet' },
              ].map((method) => (
                <button
                  key={method.value}
                  onClick={() => {
                    setPaymentMethod(method.value as Payment['method']);
                    setPaymentError('');
                  }}
                  className={`
                    p-3 rounded-lg border text-sm font-medium transition-colors
                    ${paymentMethod === method.value
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    }
                  `}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-500">Total yang harus dibayar</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(total)}</p>
          </div>

          {/* Cash Payment */}
          {paymentMethod === 'cash' && (
            <div className="space-y-3">
              <Input
                label="Uang Diterima"
                type="number"
                value={receivedAmount}
                onChange={(e) => {
                  setReceivedAmount(e.target.value);
                  setPaymentError('');
                }}
                placeholder="0"
              />
              <div className="grid grid-cols-3 gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setReceivedAmount(amount.toString())}
                    className="p-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    {formatCurrency(amount)}
                  </button>
                ))}
              </div>
              {receivedAmount && parseInt(receivedAmount) >= total && (
                <div className="p-4 bg-emerald-50 rounded-lg">
                  <p className="text-sm text-emerald-600">Kembalian</p>
                  <p className="text-xl font-bold text-emerald-700">
                    {formatCurrency(parseInt(receivedAmount) - total)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Non-cash Payment */}
          {paymentMethod !== 'cash' && (
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <p className="text-sm text-blue-600">
                Pastikan pembayaran sebesar {formatCurrency(total)} telah diterima
              </p>
            </div>
          )}

          {/* Error */}
          {paymentError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{paymentError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowPaymentModal(false)}>
              Batal
            </Button>
            <Button className="flex-1" onClick={handlePayment}>
              Konfirmasi Pembayaran
            </Button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        size="sm"
        showClose={false}
      >
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-emerald-600" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Transaksi Berhasil</h3>
          <p className="text-slate-500 mb-4">Pembayaran telah diterima</p>

          <div className="p-4 bg-slate-50 rounded-lg mb-6 text-left">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-500">Total</span>
              <span className="font-medium">{formatCurrency(lastTransaction?.total || 0)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-500">Metode</span>
              <span className="font-medium capitalize">{lastTransaction?.method}</span>
            </div>
            {lastTransaction?.method === 'cash' && lastTransaction.change > 0 && (
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                <span className="text-slate-500">Kembalian</span>
                <span className="font-semibold text-emerald-600">
                  {formatCurrency(lastTransaction.change)}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowSuccessModal(false)}
              icon={<X className="w-4 h-4" />}
            >
              Tutup
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                // In real app, this would print receipt
                setShowSuccessModal(false);
              }}
              icon={<Printer className="w-4 h-4" />}
            >
              Cetak
            </Button>
          </div>
        </div>
      </Modal>

      {/* Discount Modal */}
      <Modal
        isOpen={showDiscountModal}
        onClose={() => setShowDiscountModal(false)}
        title="Tambah Diskon"
        size="sm"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDiscountType('amount')}
              className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                discountType === 'amount'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              Nominal (Rp)
            </button>
            <button
              onClick={() => setDiscountType('percent')}
              className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                discountType === 'percent'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              Persen (%)
            </button>
          </div>

          <Input
            label={discountType === 'amount' ? 'Nominal Diskon' : 'Persen Diskon'}
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="0"
          />

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setShowDiscountModal(false);
                setCartDiscount(0, 0);
              }}
            >
              Hapus Diskon
            </Button>
            <Button className="flex-1" onClick={handleApplyDiscount}>
              Terapkan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Cart Item Row Component
function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  formatCurrency,
}: {
  item: CartItem;
  onUpdateQuantity: (qty: number) => void;
  onRemove: () => void;
  formatCurrency: (n: number) => string;
}) {
  return (
    <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          {item.itemType === 'package' && (
            <Package className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <p className="font-medium text-sm text-slate-900 truncate">{item.name}</p>
            <p className="text-sm text-slate-500">
              {formatCurrency(item.unitPrice)} x {item.quantity}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center border border-slate-300 rounded-lg">
          <button
            onClick={() => onUpdateQuantity(item.quantity - 1)}
            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-l-lg transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
          <button
            onClick={() => onUpdateQuantity(item.quantity + 1)}
            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-r-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={onRemove}
          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <p className="font-semibold text-sm text-slate-900 w-24 text-right">
        {formatCurrency(item.subtotal)}
      </p>
    </div>
  );
}
