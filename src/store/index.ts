import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import type {
  Business, User, UserSession, ProductCategory, Product,
  DailyStock, StockAdjustment, Package, PackageItem,
  Transaction, TransactionItem, Payment, ExpenseCategory,
  Expense, DailyClosing, AuditLog, WhatsAppReportLog,
  Settings, CartItem, DailySummary
} from '../types';

interface AppState {
  // Auth
  currentUser: User | null;
  currentSession: UserSession | null;
  deviceId: string;
  
  // Business data
  business: Business | null;
  users: User[];
  sessions: UserSession[];
  
  // Products & Categories
  categories: ProductCategory[];
  products: Product[];
  
  // Packages
  packages: Package[];
  packageItems: PackageItem[];
  
  // Stock
  dailyStocks: DailyStock[];
  stockAdjustments: StockAdjustment[];
  
  // Transactions
  transactions: Transaction[];
  transactionItems: TransactionItem[];
  payments: Payment[];
  
  // Expenses
  expenseCategories: ExpenseCategory[];
  expenses: Expense[];
  
  // Closing & Reports
  dailyClosings: DailyClosing[];
  auditLogs: AuditLog[];
  whatsappReportLogs: WhatsAppReportLog[];
  
  // Settings
  settings: Settings | null;
  
  // Cart (for POS)
  cart: CartItem[];
  cartDiscount: number;
  cartDiscountPercent: number;
  cartNotes: string;
  
  // UI State
  currentPage: string;
  selectedDate: string;
  
  // Actions
  initializeDemo: () => void;
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  
  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Category actions
  addCategory: (name: string) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  
  // Package actions
  addPackage: (pkg: Omit<Package, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>, items: { productId: string; quantity: number }[]) => void;
  updatePackage: (id: string, updates: Partial<Package>, items?: { productId: string; quantity: number }[]) => void;
  deletePackage: (id: string) => void;
  
  // Stock actions
  setDailyStock: (productId: string, date: string, quantity: number) => void;
  adjustStock: (productId: string, date: string, type: 'add' | 'subtract', quantity: number, reason: string) => void;
  
  // Cart actions
  addToCart: (item: Omit<CartItem, 'id' | 'subtotal'>) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  setCartDiscount: (amount: number, percent: number) => void;
  setCartNotes: (notes: string) => void;
  
  // Transaction actions
  checkout: (paymentMethod: Payment['method'], received?: number) => { success: boolean; error?: string; transactionId?: string };
  cancelTransaction: (transactionId: string, reason: string) => { success: boolean; error?: string };
  
  // Expense actions
  addExpense: (expense: Omit<Expense, 'id' | 'businessId' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  addExpenseCategory: (name: string) => void;
  
  // Daily closing
  closeDailyReport: (date: string, actualCash: number, notes?: string) => void;
  
  // Helpers
  getDailySummary: (date: string) => DailySummary;
  getStockForDate: (productId: string, date: string) => DailyStock | undefined;
  getAvailableStock: (productId: string, date: string) => number;
  getPackageAvailability: (packageId: string, date: string) => number;
  canCheckout: () => { canProceed: boolean; errors: string[] };
  
  // Navigation
  setCurrentPage: (page: string) => void;
  setSelectedDate: (date: string) => void;
  
  // User management
  addUser: (user: Omit<User, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  
  // Audit
  addAuditLog: (action: string, entityType: string, entityId: string, details: string) => void;
  
  // WhatsApp
  generateWhatsAppReport: (date: string) => string;
  logWhatsAppReport: (date: string, content: string, sentTo: string) => void;
}

const generateTransactionNumber = (): string => {
  const date = new Date();
  const dateStr = format(date, 'yyyyMMdd');
  const timeStr = format(date, 'HHmmss');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `TRX-${dateStr}-${timeStr}-${random}`;
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUser: null,
      currentSession: null,
      deviceId: uuidv4(),
      business: null,
      users: [],
      sessions: [],
      categories: [],
      products: [],
      packages: [],
      packageItems: [],
      dailyStocks: [],
      stockAdjustments: [],
      transactions: [],
      transactionItems: [],
      payments: [],
      expenseCategories: [],
      expenses: [],
      dailyClosings: [],
      auditLogs: [],
      whatsappReportLogs: [],
      settings: null,
      cart: [],
      cartDiscount: 0,
      cartDiscountPercent: 0,
      cartNotes: '',
      currentPage: 'dashboard',
      selectedDate: format(new Date(), 'yyyy-MM-dd'),
      
      initializeDemo: () => {
        const businessId = uuidv4();
        const ownerId = uuidv4();
        const cashierId = uuidv4();
        const today = format(new Date(), 'yyyy-MM-dd');
        
        // Create business
        const business: Business = {
          id: businessId,
          name: 'Ayam Goreng Pak Joko',
          address: 'Jl. Raya No. 123',
          phone: '081234567890',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Create users
        const owner: User = {
          id: ownerId,
          businessId,
          name: 'Pak Joko',
          email: 'owner@demo.com',
          password: 'demo123',
          role: 'owner',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        const cashier: User = {
          id: cashierId,
          businessId,
          name: 'Siti Kasir',
          email: 'cashier@demo.com',
          password: 'demo123',
          role: 'cashier',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Create categories
        const categoryChicken: ProductCategory = { id: uuidv4(), businessId, name: 'Ayam', sortOrder: 1, isActive: true };
        const categorySide: ProductCategory = { id: uuidv4(), businessId, name: 'Pelengkap', sortOrder: 2, isActive: true };
        const categoryDrink: ProductCategory = { id: uuidv4(), businessId, name: 'Minuman', sortOrder: 3, isActive: true };
        const categorySnack: ProductCategory = { id: uuidv4(), businessId, name: 'Camilan', sortOrder: 4, isActive: true };
        
        // Create products
        const products: Product[] = [
          { id: uuidv4(), businessId, categoryId: categoryChicken.id, name: 'Ayam Dada', sku: 'AYM-001', sellingPrice: 10000, costPrice: 6000, unit: 'potong', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categoryChicken.id, name: 'Ayam Paha', sku: 'AYM-002', sellingPrice: 9000, costPrice: 5500, unit: 'potong', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categoryChicken.id, name: 'Ayam Sayap', sku: 'AYM-003', sellingPrice: 7000, costPrice: 4000, unit: 'potong', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categorySide.id, name: 'Nasi', sku: 'NSI-001', sellingPrice: 4000, costPrice: 2000, unit: 'porsi', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categoryDrink.id, name: 'Es Teh', sku: 'MNM-001', sellingPrice: 3000, costPrice: 1000, unit: 'gelas', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categoryDrink.id, name: 'Es Jeruk', sku: 'MNM-002', sellingPrice: 5000, costPrice: 2000, unit: 'gelas', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: uuidv4(), businessId, categoryId: categorySnack.id, name: 'Kulit Ayam', sku: 'SNK-001', sellingPrice: 5000, costPrice: 2500, unit: 'porsi', isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ];
        
        // Create daily stocks
        const dailyStocks: DailyStock[] = products.map(p => ({
          id: uuidv4(),
          businessId,
          productId: p.id,
          date: today,
          openingStock: p.name.includes('Ayam') ? 5 : 15,
          sold: 0,
          adjusted: 0,
          remaining: p.name.includes('Ayam') ? 5 : 15,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
        
        // Create packages
        const pkgA: Package = {
          id: uuidv4(),
          businessId,
          name: 'Paket Hemat A (Dada)',
          sellingPrice: 15000,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        const pkgB: Package = {
          id: uuidv4(),
          businessId,
          name: 'Paket Hemat B (Paha)',
          sellingPrice: 14000,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        const packageItems: PackageItem[] = [
          { id: uuidv4(), packageId: pkgA.id, productId: products[0].id, quantity: 1 }, // Dada
          { id: uuidv4(), packageId: pkgA.id, productId: products[3].id, quantity: 1 }, // Nasi
          { id: uuidv4(), packageId: pkgA.id, productId: products[4].id, quantity: 1 }, // Es Teh
          { id: uuidv4(), packageId: pkgB.id, productId: products[1].id, quantity: 1 }, // Paha
          { id: uuidv4(), packageId: pkgB.id, productId: products[3].id, quantity: 1 }, // Nasi
          { id: uuidv4(), packageId: pkgB.id, productId: products[4].id, quantity: 1 }, // Es Teh
        ];
        
        // Expense categories
        const expenseCategories: ExpenseCategory[] = [
          { id: uuidv4(), businessId, name: 'Bahan Baku', isActive: true },
          { id: uuidv4(), businessId, name: 'Operasional', isActive: true },
          { id: uuidv4(), businessId, name: 'Gaji', isActive: true },
          { id: uuidv4(), businessId, name: 'Lainnya', isActive: true },
        ];
        
        // Settings
        const settings: Settings = {
          id: uuidv4(),
          businessId,
          lowStockThreshold: 3,
          whatsappNumber: '081234567890',
          currency: 'IDR',
          timezone: 'Asia/Jakarta',
        };
        
        set({
          business,
          users: [owner, cashier],
          categories: [categoryChicken, categorySide, categoryDrink, categorySnack],
          products,
          packages: [pkgA, pkgB],
          packageItems,
          dailyStocks,
          expenseCategories,
          settings,
          currentUser: owner,
          currentSession: {
            id: uuidv4(),
            userId: ownerId,
            deviceId: get().deviceId,
            deviceInfo: navigator.userAgent,
            token: uuidv4(),
            lastActive: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
          },
        });
      },
      
      login: (email, password) => {
        const user = get().users.find(u => u.email === email && u.password === password && u.isActive);
        if (!user) {
          return { success: false, error: 'Email atau password salah' };
        }
        
        const session: UserSession = {
          id: uuidv4(),
          userId: user.id,
          deviceId: get().deviceId,
          deviceInfo: navigator.userAgent,
          token: uuidv4(),
          lastActive: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        };
        
        set(state => ({
          currentUser: user,
          currentSession: session,
          sessions: [...state.sessions, session],
        }));
        
        get().addAuditLog('LOGIN', 'user', user.id, `User ${user.name} logged in`);
        
        return { success: true };
      },
      
      logout: () => {
        const user = get().currentUser;
        if (user) {
          get().addAuditLog('LOGOUT', 'user', user.id, `User ${user.name} logged out`);
        }
        set({
          currentUser: null,
          currentSession: null,
          cart: [],
          cartDiscount: 0,
          cartDiscountPercent: 0,
          cartNotes: '',
        });
      },
      
      addProduct: (product) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        set(state => ({
          products: [...state.products, {
            ...product,
            id,
            businessId: state.business?.id || '',
            createdAt: now,
            updatedAt: now,
          }],
        }));
        get().addAuditLog('CREATE', 'product', id, `Created product: ${product.name}`);
      },
      
      updateProduct: (id, updates) => {
        set(state => ({
          products: state.products.map(p =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
        get().addAuditLog('UPDATE', 'product', id, `Updated product`);
      },
      
      deleteProduct: (id) => {
        const product = get().products.find(p => p.id === id);
        set(state => ({
          products: state.products.filter(p => p.id !== id),
        }));
        get().addAuditLog('DELETE', 'product', id, `Deleted product: ${product?.name}`);
      },
      
      addCategory: (name) => {
        const id = uuidv4();
        set(state => ({
          categories: [...state.categories, {
            id,
            businessId: state.business?.id || '',
            name,
            sortOrder: state.categories.length + 1,
            isActive: true,
          }],
        }));
      },
      
      updateCategory: (id, name) => {
        set(state => ({
          categories: state.categories.map(c =>
            c.id === id ? { ...c, name } : c
          ),
        }));
      },
      
      deleteCategory: (id) => {
        set(state => ({
          categories: state.categories.filter(c => c.id !== id),
        }));
      },
      
      addPackage: (pkg, items) => {
        const packageId = uuidv4();
        const now = new Date().toISOString();
        
        const newPackageItems: PackageItem[] = items.map(item => ({
          id: uuidv4(),
          packageId,
          productId: item.productId,
          quantity: item.quantity,
        }));
        
        set(state => ({
          packages: [...state.packages, {
            ...pkg,
            id: packageId,
            businessId: state.business?.id || '',
            createdAt: now,
            updatedAt: now,
          }],
          packageItems: [...state.packageItems, ...newPackageItems],
        }));
        
        get().addAuditLog('CREATE', 'package', packageId, `Created package: ${pkg.name}`);
      },
      
      updatePackage: (id, updates, items) => {
        set(state => {
          const newState: Partial<AppState> = {
            packages: state.packages.map(p =>
              p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
            ),
          };
          
          if (items) {
            const otherPackageItems = state.packageItems.filter(pi => pi.packageId !== id);
            const newPackageItems: PackageItem[] = items.map(item => ({
              id: uuidv4(),
              packageId: id,
              productId: item.productId,
              quantity: item.quantity,
            }));
            newState.packageItems = [...otherPackageItems, ...newPackageItems];
          }
          
          return newState as AppState;
        });
        get().addAuditLog('UPDATE', 'package', id, `Updated package`);
      },
      
      deletePackage: (id) => {
        const pkg = get().packages.find(p => p.id === id);
        set(state => ({
          packages: state.packages.filter(p => p.id !== id),
          packageItems: state.packageItems.filter(pi => pi.packageId !== id),
        }));
        get().addAuditLog('DELETE', 'package', id, `Deleted package: ${pkg?.name}`);
      },
      
      setDailyStock: (productId, date, quantity) => {
        const existing = get().dailyStocks.find(s => s.productId === productId && s.date === date);
        const now = new Date().toISOString();
        
        if (existing) {
          set(state => ({
            dailyStocks: state.dailyStocks.map(s =>
              s.id === existing.id
                ? { ...s, openingStock: quantity, remaining: quantity - s.sold + s.adjusted, updatedAt: now }
                : s
            ),
          }));
        } else {
          set(state => ({
            dailyStocks: [...state.dailyStocks, {
              id: uuidv4(),
              businessId: state.business?.id || '',
              productId,
              date,
              openingStock: quantity,
              sold: 0,
              adjusted: 0,
              remaining: quantity,
              createdAt: now,
              updatedAt: now,
            }],
          }));
        }
        
        get().addAuditLog('STOCK_SET', 'daily_stock', productId, `Set stock for ${date}: ${quantity}`);
      },
      
      adjustStock: (productId, date, type, quantity, reason) => {
        const stock = get().dailyStocks.find(s => s.productId === productId && s.date === date);
        if (!stock) return;
        
        const adjustmentValue = type === 'add' ? quantity : -quantity;
        const now = new Date().toISOString();
        
        set(state => ({
          dailyStocks: state.dailyStocks.map(s =>
            s.id === stock.id
              ? {
                  ...s,
                  adjusted: s.adjusted + adjustmentValue,
                  remaining: s.remaining + adjustmentValue,
                  updatedAt: now,
                }
              : s
          ),
          stockAdjustments: [...state.stockAdjustments, {
            id: uuidv4(),
            businessId: state.business?.id || '',
            dailyStockId: stock.id,
            productId,
            date,
            adjustmentType: type,
            quantity,
            reason,
            userId: state.currentUser?.id || '',
            createdAt: now,
          }],
        }));
        
        get().addAuditLog('STOCK_ADJUST', 'daily_stock', productId, `Adjusted stock: ${type} ${quantity}, reason: ${reason}`);
      },
      
      addToCart: (item) => {
        const cart = get().cart;
        const existingIndex = cart.findIndex(
          c => c.itemType === item.itemType && c.itemId === item.itemId
        );
        
        if (existingIndex >= 0) {
          // Merge into existing item
          const existing = cart[existingIndex];
          const newQuantity = existing.quantity + item.quantity;
          set(state => ({
            cart: state.cart.map((c, i) =>
              i === existingIndex
                ? { ...c, quantity: newQuantity, subtotal: newQuantity * c.unitPrice }
                : c
            ),
          }));
        } else {
          // Add new item
          set(state => ({
            cart: [...state.cart, {
              ...item,
              id: uuidv4(),
              subtotal: item.quantity * item.unitPrice,
            }],
          }));
        }
      },
      
      updateCartItemQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(itemId);
          return;
        }
        
        set(state => ({
          cart: state.cart.map(c =>
            c.id === itemId
              ? { ...c, quantity, subtotal: quantity * c.unitPrice }
              : c
          ),
        }));
      },
      
      removeFromCart: (itemId) => {
        set(state => ({
          cart: state.cart.filter(c => c.id !== itemId),
        }));
      },
      
      clearCart: () => {
        set({ cart: [], cartDiscount: 0, cartDiscountPercent: 0, cartNotes: '' });
      },
      
      setCartDiscount: (amount, percent) => {
        set({ cartDiscount: amount, cartDiscountPercent: percent });
      },
      
      setCartNotes: (notes) => {
        set({ cartNotes: notes });
      },
      
      checkout: (paymentMethod, received) => {
        const state = get();
        const { canProceed, errors } = state.canCheckout();
        
        if (!canProceed) {
          return { success: false, error: errors.join(', ') };
        }
        
        const subtotal = state.cart.reduce((sum, item) => sum + item.subtotal, 0);
        const discountAmount = state.cartDiscountPercent > 0
          ? Math.round(subtotal * state.cartDiscountPercent / 100)
          : state.cartDiscount;
        const total = subtotal - discountAmount;
        
        if (paymentMethod === 'cash' && (!received || received < total)) {
          return { success: false, error: 'Uang yang diterima kurang dari total' };
        }
        
        const transactionId = uuidv4();
        const now = new Date().toISOString();
        const today = format(new Date(), 'yyyy-MM-dd');
        
        // Create transaction
        const transaction: Transaction = {
          id: transactionId,
          businessId: state.business?.id || '',
          transactionNumber: generateTransactionNumber(),
          date: today,
          status: 'completed',
          subtotal,
          discountAmount,
          discountPercent: state.cartDiscountPercent,
          total,
          notes: state.cartNotes || undefined,
          cashierId: state.currentUser?.id || '',
          cashierName: state.currentUser?.name || '',
          deviceId: state.deviceId,
          createdAt: now,
          updatedAt: now,
        };
        
        // Create transaction items
        const transactionItems: TransactionItem[] = state.cart.map(item => ({
          id: uuidv4(),
          transactionId,
          itemType: item.itemType,
          itemId: item.itemId,
          itemName: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          costPrice: item.costPrice,
          subtotal: item.subtotal,
        }));
        
        // Create payment
        const payment: Payment = {
          id: uuidv4(),
          transactionId,
          method: paymentMethod,
          amount: total,
          received: paymentMethod === 'cash' ? received : undefined,
          change: paymentMethod === 'cash' && received ? received - total : undefined,
          createdAt: now,
        };
        
        // Update stock
        const updatedStocks = [...state.dailyStocks];
        
        for (const cartItem of state.cart) {
          if (cartItem.itemType === 'product') {
            const stockIndex = updatedStocks.findIndex(
              s => s.productId === cartItem.itemId && s.date === today
            );
            if (stockIndex >= 0) {
              updatedStocks[stockIndex] = {
                ...updatedStocks[stockIndex],
                sold: updatedStocks[stockIndex].sold + cartItem.quantity,
                remaining: updatedStocks[stockIndex].remaining - cartItem.quantity,
                updatedAt: now,
              };
            }
          } else if (cartItem.itemType === 'package') {
            // For packages, reduce stock of component products
            const pkgItems = state.packageItems.filter(pi => pi.packageId === cartItem.itemId);
            for (const pkgItem of pkgItems) {
              const totalQty = pkgItem.quantity * cartItem.quantity;
              const stockIndex = updatedStocks.findIndex(
                s => s.productId === pkgItem.productId && s.date === today
              );
              if (stockIndex >= 0) {
                updatedStocks[stockIndex] = {
                  ...updatedStocks[stockIndex],
                  sold: updatedStocks[stockIndex].sold + totalQty,
                  remaining: updatedStocks[stockIndex].remaining - totalQty,
                  updatedAt: now,
                };
              }
            }
          }
        }
        
        set(s => ({
          transactions: [...s.transactions, transaction],
          transactionItems: [...s.transactionItems, ...transactionItems],
          payments: [...s.payments, payment],
          dailyStocks: updatedStocks,
          cart: [],
          cartDiscount: 0,
          cartDiscountPercent: 0,
          cartNotes: '',
        }));
        
        get().addAuditLog('TRANSACTION', 'transaction', transactionId, `Created transaction: ${transaction.transactionNumber}, total: ${total}`);
        
        return { success: true, transactionId };
      },
      
      cancelTransaction: (transactionId, reason) => {
        const state = get();
        const transaction = state.transactions.find(t => t.id === transactionId);
        if (!transaction) {
          return { success: false, error: 'Transaksi tidak ditemukan' };
        }
        
        if (transaction.status === 'cancelled') {
          return { success: false, error: 'Transaksi sudah dibatalkan' };
        }
        
        const items = state.transactionItems.filter(ti => ti.transactionId === transactionId);
        const now = new Date().toISOString();
        
        // Restore stock
        const updatedStocks = [...state.dailyStocks];
        
        for (const item of items) {
          if (item.itemType === 'product') {
            const stockIndex = updatedStocks.findIndex(
              s => s.productId === item.itemId && s.date === transaction.date
            );
            if (stockIndex >= 0) {
              updatedStocks[stockIndex] = {
                ...updatedStocks[stockIndex],
                sold: updatedStocks[stockIndex].sold - item.quantity,
                remaining: updatedStocks[stockIndex].remaining + item.quantity,
                updatedAt: now,
              };
            }
          } else if (item.itemType === 'package') {
            const pkgItems = state.packageItems.filter(pi => pi.packageId === item.itemId);
            for (const pkgItem of pkgItems) {
              const totalQty = pkgItem.quantity * item.quantity;
              const stockIndex = updatedStocks.findIndex(
                s => s.productId === pkgItem.productId && s.date === transaction.date
              );
              if (stockIndex >= 0) {
                updatedStocks[stockIndex] = {
                  ...updatedStocks[stockIndex],
                  sold: updatedStocks[stockIndex].sold - totalQty,
                  remaining: updatedStocks[stockIndex].remaining + totalQty,
                  updatedAt: now,
                };
              }
            }
          }
        }
        
        set(s => ({
          transactions: s.transactions.map(t =>
            t.id === transactionId
              ? { ...t, status: 'cancelled', notes: `${t.notes || ''} [DIBATALKAN: ${reason}]`, updatedAt: now }
              : t
          ),
          dailyStocks: updatedStocks,
        }));
        
        get().addAuditLog('CANCEL', 'transaction', transactionId, `Cancelled transaction: ${transaction.transactionNumber}, reason: ${reason}`);
        
        return { success: true };
      },
      
      addExpense: (expense) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        
        set(state => ({
          expenses: [...state.expenses, {
            ...expense,
            id,
            businessId: state.business?.id || '',
            userId: state.currentUser?.id || '',
            createdAt: now,
            updatedAt: now,
          }],
        }));
        
        get().addAuditLog('CREATE', 'expense', id, `Created expense: ${expense.name}, amount: ${expense.amount}`);
      },
      
      updateExpense: (id, updates) => {
        set(state => ({
          expenses: state.expenses.map(e =>
            e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e
          ),
        }));
        get().addAuditLog('UPDATE', 'expense', id, `Updated expense`);
      },
      
      deleteExpense: (id) => {
        const expense = get().expenses.find(e => e.id === id);
        set(state => ({
          expenses: state.expenses.filter(e => e.id !== id),
        }));
        get().addAuditLog('DELETE', 'expense', id, `Deleted expense: ${expense?.name}`);
      },
      
      addExpenseCategory: (name) => {
        set(state => ({
          expenseCategories: [...state.expenseCategories, {
            id: uuidv4(),
            businessId: state.business?.id || '',
            name,
            isActive: true,
          }],
        }));
      },
      
      closeDailyReport: (date, actualCash, notes) => {
        const summary = get().getDailySummary(date);
        const now = new Date().toISOString();
        const id = uuidv4();
        
        const cashPayments = get().payments.filter(p => {
          const transaction = get().transactions.find(t => t.id === p.transactionId);
          return transaction?.date === date && transaction.status === 'completed' && p.method === 'cash';
        });
        
        const expectedCash = cashPayments.reduce((sum, p) => sum + p.amount, 0);
        
        set(state => ({
          dailyClosings: [...state.dailyClosings, {
            id,
            businessId: state.business?.id || '',
            date,
            totalTransactions: summary.totalTransactions,
            revenue: summary.revenue,
            cogs: summary.cogs,
            grossProfit: summary.grossProfit,
            expenses: summary.expenses,
            netProfit: summary.netProfit,
            cashSales: summary.cashSales,
            nonCashSales: summary.nonCashSales,
            expectedCash,
            actualCash,
            discrepancy: actualCash - expectedCash,
            notes,
            closedBy: state.currentUser?.id || '',
            isClosed: true,
            createdAt: now,
            updatedAt: now,
          }],
        }));
        
        get().addAuditLog('CLOSE', 'daily_closing', id, `Closed daily report for ${date}`);
      },
      
      getDailySummary: (date) => {
        const state = get();
        const dayTransactions = state.transactions.filter(
          t => t.date === date && t.status === 'completed'
        );
        
        const dayItems = state.transactionItems.filter(ti =>
          dayTransactions.some(t => t.id === ti.transactionId)
        );
        
        const dayPayments = state.payments.filter(p =>
          dayTransactions.some(t => t.id === p.transactionId)
        );
        
        const dayExpenses = state.expenses.filter(e => e.date === date);
        const dayStocks = state.dailyStocks.filter(s => s.date === date);
        
        const revenue = dayTransactions.reduce((sum, t) => sum + t.total, 0);
        const cogs = dayItems.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);
        const grossProfit = revenue - cogs;
        const expenses = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
        const netProfit = grossProfit - expenses;
        
        const cashSales = dayPayments
          .filter(p => p.method === 'cash')
          .reduce((sum, p) => sum + p.amount, 0);
        
        const nonCashSales = dayPayments
          .filter(p => p.method !== 'cash')
          .reduce((sum, p) => sum + p.amount, 0);
        
        const threshold = state.settings?.lowStockThreshold || 3;
        
        const stockWithProducts = dayStocks.map(stock => ({
          product: state.products.find(p => p.id === stock.productId)!,
          stock,
        })).filter(s => s.product);
        
        const lowStockItems = stockWithProducts.filter(s => s.stock.remaining > 0 && s.stock.remaining <= threshold);
        const soldOutItems = stockWithProducts.filter(s => s.stock.remaining === 0);
        const remainingStock = stockWithProducts.filter(s => s.stock.remaining > 0);
        
        // Best selling calculations
        const productSales: Record<string, number> = {};
        const packageSales: Record<string, number> = {};
        
        for (const item of dayItems) {
          if (item.itemType === 'product') {
            productSales[item.itemName] = (productSales[item.itemName] || 0) + item.quantity;
          } else {
            packageSales[item.itemName] = (packageSales[item.itemName] || 0) + item.quantity;
          }
        }
        
        const bestProduct = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0];
        const bestPackage = Object.entries(packageSales).sort((a, b) => b[1] - a[1])[0];
        
        return {
          date,
          totalTransactions: dayTransactions.length,
          totalItemsSold: dayItems.reduce((sum, item) => sum + item.quantity, 0),
          revenue,
          cogs,
          grossProfit,
          expenses,
          netProfit,
          cashSales,
          nonCashSales,
          lowStockItems,
          soldOutItems,
          bestSellingProduct: bestProduct ? { name: bestProduct[0], quantity: bestProduct[1] } : undefined,
          bestSellingPackage: bestPackage ? { name: bestPackage[0], quantity: bestPackage[1] } : undefined,
          remainingStock,
        };
      },
      
      getStockForDate: (productId, date) => {
        return get().dailyStocks.find(s => s.productId === productId && s.date === date);
      },
      
      getAvailableStock: (productId, date) => {
        const stock = get().getStockForDate(productId, date);
        return stock?.remaining || 0;
      },
      
      getPackageAvailability: (packageId, date) => {
        const state = get();
        const pkgItems = state.packageItems.filter(pi => pi.packageId === packageId);
        
        if (pkgItems.length === 0) return 0;
        
        let maxAvailable = Infinity;
        
        for (const pkgItem of pkgItems) {
          const available = state.getAvailableStock(pkgItem.productId, date);
          const possibleQty = Math.floor(available / pkgItem.quantity);
          maxAvailable = Math.min(maxAvailable, possibleQty);
        }
        
        return maxAvailable === Infinity ? 0 : maxAvailable;
      },
      
      canCheckout: () => {
        const state = get();
        const errors: string[] = [];
        const today = format(new Date(), 'yyyy-MM-dd');
        
        if (state.cart.length === 0) {
          errors.push('Keranjang kosong');
          return { canProceed: false, errors };
        }
        
        // Check stock availability
        const stockNeeded: Record<string, number> = {};
        
        for (const cartItem of state.cart) {
          if (cartItem.itemType === 'product') {
            stockNeeded[cartItem.itemId] = (stockNeeded[cartItem.itemId] || 0) + cartItem.quantity;
          } else if (cartItem.itemType === 'package') {
            const pkgItems = state.packageItems.filter(pi => pi.packageId === cartItem.itemId);
            for (const pkgItem of pkgItems) {
              stockNeeded[pkgItem.productId] = (stockNeeded[pkgItem.productId] || 0) + (pkgItem.quantity * cartItem.quantity);
            }
          }
        }
        
        for (const [productId, needed] of Object.entries(stockNeeded)) {
          const available = state.getAvailableStock(productId, today);
          if (available < needed) {
            const product = state.products.find(p => p.id === productId);
            errors.push(`Stok ${product?.name} tidak cukup (tersedia: ${available}, dibutuhkan: ${needed})`);
          }
        }
        
        return { canProceed: errors.length === 0, errors };
      },
      
      setCurrentPage: (page) => set({ currentPage: page }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      
      addUser: (user) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        
        set(state => ({
          users: [...state.users, {
            ...user,
            id,
            businessId: state.business?.id || '',
            createdAt: now,
            updatedAt: now,
          }],
        }));
        
        get().addAuditLog('CREATE', 'user', id, `Created user: ${user.name}`);
      },
      
      updateUser: (id, updates) => {
        set(state => ({
          users: state.users.map(u =>
            u.id === id ? { ...u, ...updates, updatedAt: new Date().toISOString() } : u
          ),
        }));
        get().addAuditLog('UPDATE', 'user', id, `Updated user`);
      },
      
      addAuditLog: (action, entityType, entityId, details) => {
        const state = get();
        set(s => ({
          auditLogs: [...s.auditLogs, {
            id: uuidv4(),
            businessId: state.business?.id || '',
            userId: state.currentUser?.id || '',
            userName: state.currentUser?.name || 'System',
            action,
            entityType,
            entityId,
            details,
            deviceId: state.deviceId,
            createdAt: new Date().toISOString(),
          }],
        }));
      },
      
      generateWhatsAppReport: (date) => {
        const summary = get().getDailySummary(date);
        const formatCurrency = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
        
        let report = `LAPORAN HARIAN - ${date}\n`;
        report += `==============================\n\n`;
        report += `Total Transaksi: ${summary.totalTransactions}\n`;
        report += `Total Item Terjual: ${summary.totalItemsSold}\n\n`;
        report += `KEUANGAN\n`;
        report += `Pendapatan: ${formatCurrency(summary.revenue)}\n`;
        report += `HPP: ${formatCurrency(summary.cogs)}\n`;
        report += `Laba Kotor: ${formatCurrency(summary.grossProfit)}\n`;
        report += `Pengeluaran: ${formatCurrency(summary.expenses)}\n`;
        report += `Laba Bersih: ${formatCurrency(summary.netProfit)}\n\n`;
        report += `PEMBAYARAN\n`;
        report += `Tunai: ${formatCurrency(summary.cashSales)}\n`;
        report += `Non-Tunai: ${formatCurrency(summary.nonCashSales)}\n\n`;
        
        if (summary.bestSellingProduct) {
          report += `TERLARIS\n`;
          report += `Produk: ${summary.bestSellingProduct.name} (${summary.bestSellingProduct.quantity}x)\n`;
        }
        if (summary.bestSellingPackage) {
          report += `Paket: ${summary.bestSellingPackage.name} (${summary.bestSellingPackage.quantity}x)\n`;
        }
        
        if (summary.soldOutItems.length > 0) {
          report += `\nHABIS TERJUAL\n`;
          summary.soldOutItems.forEach(item => {
            report += `- ${item.product.name}\n`;
          });
        }
        
        if (summary.lowStockItems.length > 0) {
          report += `\nSTOK MENIPIS\n`;
          summary.lowStockItems.forEach(item => {
            report += `- ${item.product.name}: ${item.stock.remaining} tersisa\n`;
          });
        }
        
        return report;
      },
      
      logWhatsAppReport: (date, content, sentTo) => {
        set(state => ({
          whatsappReportLogs: [...state.whatsappReportLogs, {
            id: uuidv4(),
            businessId: state.business?.id || '',
            date,
            reportContent: content,
            sentTo,
            sentBy: state.currentUser?.id || '',
            createdAt: new Date().toISOString(),
          }],
        }));
      },
    }),
    {
      name: 'warungku-storage',
      version: 1,
    }
  )
);
