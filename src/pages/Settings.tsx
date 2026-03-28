import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { useAuthStore } from '../store/authStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  Store,
  Bell,
  MessageCircle,
  Save,
  Smartphone,
  Shield,
  Database,
  Trash2,
  Monitor,
  Tablet,
  Wifi,
  WifiOff,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Check,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

export function Settings() {
  const { settings, auditLogs } = useStore();
  const { 
    currentBusiness, 
    currentUser, 
    deviceId, 
    deviceName,
    getActiveSessions, 
    logoutDevice,
    changePassword,
  } = useAuthStore();

  const [businessName, setBusinessName] = useState(currentBusiness?.name || '');
  const [businessAddress, setBusinessAddress] = useState(currentBusiness?.address || '');
  const [businessPhone, setBusinessPhone] = useState(currentBusiness?.phone || '');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    settings?.lowStockThreshold?.toString() || '3'
  );
  const [whatsappNumber, setWhatsappNumber] = useState(settings?.whatsappNumber || '');
  const [saved, setSaved] = useState(false);

  // Password change
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => setSaved(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [saved]);

  useEffect(() => {
    if (passwordSuccess) {
      const timer = setTimeout(() => setPasswordSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [passwordSuccess]);

  const handleSave = () => {
    // In a real app, this would update the store
    setSaved(true);
  };

  const handleChangePassword = () => {
    setPasswordError('');
    
    if (newPassword.length < 6) {
      setPasswordError('Password baru minimal 6 karakter');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password tidak cocok');
      return;
    }
    
    if (currentUser) {
      const result = changePassword(currentUser.id, oldPassword, newPassword);
      if (result.success) {
        setPasswordSuccess(true);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswordSection(false);
      } else {
        setPasswordError(result.error || 'Gagal mengubah password');
      }
    }
  };

  const handleLogoutDevice = (sessionId: string) => {
    if (confirm('Keluarkan perangkat ini?')) {
      logoutDevice(sessionId);
    }
  };

  // Get recent audit logs
  const recentLogs = auditLogs.slice(-10).reverse();

  // Get active sessions
  const activeSessions = getActiveSessions();

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile':
        return <Smartphone className="w-4 h-4" />;
      case 'tablet':
        return <Tablet className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan</h1>
        <p className="text-slate-500 mt-1">Kelola pengaturan bisnis dan sistem</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Business Info */}
          <Card padding="none">
            <CardHeader
              title="Informasi Bisnis"
              className="px-6 pt-6 mb-0"
              action={<Store className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6 space-y-4">
              <Input
                label="Nama Usaha"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Masukkan nama usaha"
              />
              <Input
                label="Alamat"
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                placeholder="Alamat usaha"
              />
              <Input
                label="Nomor Telepon"
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </Card>

          {/* Account Security */}
          <Card padding="none">
            <CardHeader
              title="Keamanan Akun"
              className="px-6 pt-6 mb-0"
              action={<Lock className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-700">Username</p>
                  <p className="text-sm text-slate-500">@{currentUser?.username}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-700">Email</p>
                  <p className="text-sm text-slate-500">{currentUser?.email}</p>
                </div>
              </div>
              
              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Password</p>
                    <p className="text-sm text-slate-500">Ubah password untuk keamanan akun</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPasswordSection(!showPasswordSection)}
                  >
                    {showPasswordSection ? 'Batal' : 'Ubah Password'}
                  </Button>
                </div>
                
                {showPasswordSection && (
                  <div className="mt-4 space-y-3 p-4 bg-slate-50 rounded-lg">
                    {passwordError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                        {passwordError}
                      </div>
                    )}
                    
                    {passwordSuccess && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-600 flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        Password berhasil diubah
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Password Lama</label>
                      <div className="relative">
                        <input
                          type={showOldPassword ? 'text' : 'password'}
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-slate-500"
                          placeholder="Masukkan password lama"
                        />
                        <button
                          type="button"
                          onClick={() => setShowOldPassword(!showOldPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        >
                          {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Password Baru</label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-slate-500"
                          placeholder="Minimal 6 karakter"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Konfirmasi Password Baru</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-slate-500"
                        placeholder="Ulangi password baru"
                      />
                    </div>
                    
                    <Button onClick={handleChangePassword} size="sm" className="w-full">
                      Simpan Password Baru
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Stock Settings */}
          <Card padding="none">
            <CardHeader
              title="Pengaturan Stok"
              className="px-6 pt-6 mb-0"
              action={<Bell className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6 space-y-4">
              <div>
                <Input
                  label="Batas Stok Menipis"
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  placeholder="3"
                />
                <p className="text-xs text-slate-500 mt-1">Peringatan akan muncul jika stok di bawah angka ini</p>
              </div>
            </div>
          </Card>

          {/* WhatsApp Settings */}
          <Card padding="none">
            <CardHeader
              title="WhatsApp Report"
              className="px-6 pt-6 mb-0"
              action={<MessageCircle className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6 space-y-4">
              <div>
                <Input
                  label="Nomor WhatsApp Penerima"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="628xxxxxxxxxx"
                />
                <p className="text-xs text-slate-500 mt-1">Format: 628xxx (tanpa + atau spasi)</p>
              </div>
              <p className="text-xs text-slate-500">
                Laporan harian akan dikirim ke nomor ini melalui WhatsApp Web.
              </p>
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} icon={<Save className="w-4 h-4" />}>
              {saved ? 'Tersimpan!' : 'Simpan Perubahan'}
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Device Info */}
          <Card padding="none">
            <CardHeader
              title="Perangkat Ini"
              className="px-6 pt-6 mb-0"
              action={<Smartphone className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Wifi className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-600">Terhubung</span>
                </div>
                <p className="text-sm font-medium text-slate-700">{deviceName}</p>
                <p className="text-xs text-slate-500 font-mono mt-1 break-all">ID: {deviceId.slice(0, 12)}...</p>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Akun Anda dapat digunakan di beberapa perangkat secara bersamaan
              </p>
            </div>
          </Card>

          {/* Active Sessions */}
          <Card padding="none">
            <CardHeader
              title="Perangkat Aktif"
              subtitle={`${activeSessions.length} perangkat terhubung`}
              className="px-6 pt-6 mb-0"
              action={<Shield className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6">
              {activeSessions.length === 0 ? (
                <div className="text-center py-4">
                  <WifiOff className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Tidak ada sesi aktif</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeSessions.map((session) => {
                    const isCurrentDevice = session.deviceId === deviceId;
                    return (
                      <div 
                        key={session.id} 
                        className={`p-3 rounded-lg border ${
                          isCurrentDevice 
                            ? 'bg-emerald-50 border-emerald-200' 
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${
                              isCurrentDevice ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'
                            }`}>
                              {getDeviceIcon(session.deviceType)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-700">
                                {session.deviceName}
                                {isCurrentDevice && (
                                  <span className="ml-2 text-xs text-emerald-600">(Ini)</span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500">
                                {session.browser} - {formatDistanceToNow(new Date(session.lastActiveAt), { 
                                  addSuffix: true, 
                                  locale: id 
                                })}
                              </p>
                            </div>
                          </div>
                          {!isCurrentDevice && (
                            <button
                              onClick={() => handleLogoutDevice(session.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Keluarkan perangkat"
                            >
                              <LogOut className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          {/* Audit Log */}
          <Card padding="none">
            <CardHeader
              title="Log Aktivitas"
              subtitle="10 terbaru"
              className="px-6 pt-6 mb-0"
              action={<Database className="w-5 h-5 text-slate-400" />}
            />
            <div className="px-6 pb-6">
              {recentLogs.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada aktivitas</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="py-2 border-b border-slate-100 last:border-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-700">{log.action}</span>
                        <span className="text-xs text-slate-400">
                          {new Date(log.createdAt).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{log.details}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Danger Zone */}
          <Card padding="none" className="border-red-200">
            <CardHeader
              title="Zona Berbahaya"
              className="px-6 pt-6 mb-0"
              action={<Trash2 className="w-5 h-5 text-red-400" />}
            />
            <div className="px-6 pb-6">
              <p className="text-sm text-slate-600 mb-4">
                Hapus semua data termasuk transaksi, produk, dan pengaturan.
              </p>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  if (confirm('Yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan!')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
              >
                Reset Semua Data
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
