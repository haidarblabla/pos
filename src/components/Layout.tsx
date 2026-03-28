import { ReactNode, useState } from 'react';
import { useStore } from '../store';
import { useAuthStore } from '../store/authStore';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Receipt,
  Wallet,
  BarChart3,
  ClipboardCheck,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  ChevronRight,
  AlertTriangle,
  Smartphone,
  Monitor,
  RefreshCw,
} from 'lucide-react';
import { Button } from './ui/Button';

interface LayoutProps {
  children: ReactNode;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'cashier'] },
  { id: 'pos', label: 'Kasir / POS', icon: ShoppingCart, roles: ['owner', 'cashier'] },
  { id: 'stock', label: 'Stok Harian', icon: Boxes, roles: ['owner'] },
  { id: 'products', label: 'Produk', icon: Package, roles: ['owner'] },
  { id: 'packages', label: 'Paket', icon: Boxes, roles: ['owner'] },
  { id: 'transactions', label: 'Riwayat Transaksi', icon: Receipt, roles: ['owner', 'cashier'] },
  { id: 'expenses', label: 'Pengeluaran', icon: Wallet, roles: ['owner'] },
  { id: 'reports', label: 'Laporan', icon: BarChart3, roles: ['owner'] },
  { id: 'closing', label: 'Tutup Harian', icon: ClipboardCheck, roles: ['owner'] },
  { id: 'users', label: 'Pengguna', icon: Users, roles: ['owner'] },
  { id: 'settings', label: 'Pengaturan', icon: Settings, roles: ['owner'] },
];

export function Layout({ children }: LayoutProps) {
  const { currentPage, setCurrentPage, cart, clearCart } = useStore();
  const { currentUser, currentBusiness, logout, logoutAllDevices, getActiveSessions, deviceId } = useAuthStore();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutMode, setLogoutMode] = useState<'single' | 'all'>('single');

  const activeSessions = getActiveSessions();
  const otherDevices = activeSessions.filter(s => s.deviceId !== deviceId);

  const filteredMenu = menuItems.filter(item => 
    currentUser?.role && item.roles.includes(currentUser.role)
  );

  const handleNavigation = (pageId: string) => {
    setCurrentPage(pageId);
    setSidebarOpen(false);
  };

  const handleLogoutClick = (mode: 'single' | 'all' = 'single') => {
    setLogoutMode(mode);
    setShowLogoutModal(true);
    setSidebarOpen(false);
  };

  const handleLogoutConfirm = () => {
    // Clear cart before logout
    if (cart.length > 0) {
      clearCart();
    }
    
    if (logoutMode === 'all') {
      logoutAllDevices();
    } else {
      logout();
    }
    setShowLogoutModal(false);
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  // Get current page label
  const currentPageLabel = menuItems.find(item => item.id === currentPage)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-40 flex items-center justify-between px-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h1 className="font-semibold text-slate-900 text-sm">{currentPageLabel}</h1>
          <p className="text-xs text-slate-500">{currentBusiness?.name || 'WarungKu'}</p>
        </div>
        <button
          onClick={() => handleLogoutClick('single')}
          className="p-2 -mr-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Keluar"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-900/50 z-40 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-white border-r border-slate-200 z-50
          transform transition-transform duration-200 ease-out
          lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">W</span>
            </div>
            <div>
              <h1 className="font-bold text-sm text-slate-900 leading-tight">{currentBusiness?.name || 'WarungKu'}</h1>
              <p className="text-xs text-slate-500">Manajemen Usaha</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 -mr-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-900 flex items-center justify-center text-white font-semibold">
              {currentUser?.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-slate-900 truncate">{currentUser?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{currentUser?.role === 'owner' ? 'Pemilik' : 'Kasir'}</p>
            </div>
            <div className="flex-shrink-0">
              <div className="w-2 h-2 bg-emerald-500 rounded-full" title="Online" />
            </div>
          </div>
          
          {/* Active Devices Indicator */}
          {activeSessions.length > 1 && (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <Monitor className="w-3.5 h-3.5" />
                <span>{activeSessions.length} perangkat aktif</span>
              </div>
              <RefreshCw className="w-3 h-3 text-emerald-500 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 max-h-[calc(100vh-18rem)]">
          <ul className="space-y-1 px-3">
            {filteredMenu.map((item) => {
              const isActive = currentPage === item.id;
              const Icon = item.icon;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavigation(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                      transition-all duration-150
                      ${isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.id === 'pos' && cart.length > 0 && (
                      <span className={`
                        text-xs px-2 py-0.5 rounded-full
                        ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}
                      `}>
                        {cart.length}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-4 h-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white space-y-2">
          <button
            onClick={() => handleLogoutClick('single')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 border border-red-200 hover:border-red-300 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar dari Perangkat Ini</span>
          </button>
          
          {otherDevices.length > 0 && (
            <button
              onClick={() => handleLogoutClick('all')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 transition-all"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Keluar dari Semua Perangkat ({activeSessions.length})</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-72 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-[60] flex items-center justify-center p-4">
          <div 
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {logoutMode === 'all' ? 'Keluar dari Semua Perangkat?' : 'Keluar dari Akun?'}
              </h3>
              <p className="text-sm text-slate-600">
                {logoutMode === 'all' ? (
                  <>
                    Anda akan keluar dari <span className="font-medium">{activeSessions.length} perangkat</span> yang sedang aktif.
                  </>
                ) : (
                  <>
                    Anda akan keluar dari akun <span className="font-medium">{currentUser?.name}</span> di perangkat ini.
                  </>
                )}
                {cart.length > 0 && (
                  <span className="block mt-2 text-amber-600 font-medium">
                    Peringatan: Ada {cart.length} item di keranjang yang akan dihapus.
                  </span>
                )}
              </p>
              
              {/* Show other active devices when logging out single */}
              {logoutMode === 'single' && otherDevices.length > 0 && (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg text-left">
                  <p className="text-xs text-slate-500 mb-2">Perangkat lain masih aktif:</p>
                  <div className="space-y-1">
                    {otherDevices.slice(0, 3).map((session) => (
                      <div key={session.id} className="flex items-center gap-2 text-xs text-slate-600">
                        <Monitor className="w-3.5 h-3.5" />
                        <span className="truncate">{session.deviceName}</span>
                      </div>
                    ))}
                    {otherDevices.length > 3 && (
                      <p className="text-xs text-slate-400">+{otherDevices.length - 3} perangkat lainnya</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="px-6 pb-6 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleLogoutCancel}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={handleLogoutConfirm}
              >
                Ya, Keluar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
