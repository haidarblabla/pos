// Core Types for WarungKu F&B Management System

export interface Business {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  businessId: string;
  name: string;
  email: string;
  password: string; // In real app, this would be hashed
  role: 'owner' | 'cashier';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  userId: string;
  deviceId: string;
  deviceInfo: string;
  token: string;
  lastActive: string;
  expiresAt: string;
  createdAt: string;
}

export interface ProductCategory {
  id: string;
  businessId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  businessId: string;
  categoryId: string;
  name: string;
  sku?: string;
  sellingPrice: number;
  costPrice: number; // HPP
  unit: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailyStock {
  id: string;
  businessId: string;
  productId: string;
  date: string; // YYYY-MM-DD
  openingStock: number;
  sold: number;
  adjusted: number;
  remaining: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockAdjustment {
  id: string;
  businessId: string;
  dailyStockId: string;
  productId: string;
  date: string;
  adjustmentType: 'add' | 'subtract';
  quantity: number;
  reason: string;
  userId: string;
  createdAt: string;
}

export interface Package {
  id: string;
  businessId: string;
  name: string;
  sellingPrice: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PackageItem {
  id: string;
  packageId: string;
  productId: string;
  quantity: number;
}

export interface Transaction {
  id: string;
  businessId: string;
  transactionNumber: string;
  date: string;
  status: 'completed' | 'cancelled' | 'pending';
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  total: number;
  notes?: string;
  cashierId: string;
  cashierName: string;
  deviceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionItem {
  id: string;
  transactionId: string;
  itemType: 'product' | 'package';
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number; // Snapshot at transaction time
  costPrice: number; // Snapshot at transaction time
  subtotal: number;
}

export interface Payment {
  id: string;
  transactionId: string;
  method: 'cash' | 'qris' | 'transfer' | 'ewallet';
  amount: number;
  received?: number;
  change?: number;
  reference?: string;
  createdAt: string;
}

export interface ExpenseCategory {
  id: string;
  businessId: string;
  name: string;
  isActive: boolean;
}

export interface Expense {
  id: string;
  businessId: string;
  categoryId: string;
  name: string;
  amount: number;
  date: string;
  notes?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyClosing {
  id: string;
  businessId: string;
  date: string;
  totalTransactions: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  cashSales: number;
  nonCashSales: number;
  expectedCash: number;
  actualCash?: number;
  discrepancy?: number;
  notes?: string;
  closedBy: string;
  isClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  businessId: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  deviceId: string;
  createdAt: string;
}

export interface WhatsAppReportLog {
  id: string;
  businessId: string;
  date: string;
  reportContent: string;
  sentTo: string;
  sentBy: string;
  createdAt: string;
}

export interface Settings {
  id: string;
  businessId: string;
  lowStockThreshold: number;
  whatsappNumber?: string;
  currency: string;
  timezone: string;
  autoCloseTime?: string;
}

// Cart types for POS
export interface CartItem {
  id: string;
  itemType: 'product' | 'package';
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  subtotal: number;
  componentProducts?: { productId: string; quantity: number }[];
}

// Dashboard summary
export interface DailySummary {
  date: string;
  totalTransactions: number;
  totalItemsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  cashSales: number;
  nonCashSales: number;
  lowStockItems: { product: Product; stock: DailyStock }[];
  soldOutItems: { product: Product; stock: DailyStock }[];
  bestSellingProduct?: { name: string; quantity: number };
  bestSellingPackage?: { name: string; quantity: number };
  remainingStock: { product: Product; stock: DailyStock }[];
}

// Stock availability for packages
export interface StockAvailability {
  productId: string;
  productName: string;
  available: number;
  required: number;
  sufficient: boolean;
}

export interface PackageAvailability {
  packageId: string;
  maxAvailable: number;
  componentAvailability: StockAvailability[];
}
