import { useState, useEffect } from 'react';
import { useAuthStore, CloudUser } from '../store/authStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import {
  Plus,
  Edit,
  Users as UsersIcon,
  Shield,
  User,
  Trash2,
  AlertCircle,
  Smartphone,
  Monitor,
  Tablet,
  Check,
  Mail,
  AtSign,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

export function Users() {
  const { 
    currentUser, 
    currentBusiness, 
    getBusinessUsers, 
    addUser, 
    updateUser, 
    deleteUser,
    cloudData,
    validateUsername,
    validateEmail,
    validatePassword,
    checkUsernameAvailable,
    checkEmailAvailable,
  } = useAuthStore();

  const users = getBusinessUsers();

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingUser, setEditingUser] = useState<CloudUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<CloudUser | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'cashier' as 'owner' | 'cashier',
    isActive: true,
  });

  // Real-time validation states
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Real-time username validation
  useEffect(() => {
    if (formData.username.length >= 4) {
      const validation = validateUsername(formData.username);
      if (!validation.valid) {
        setUsernameError(validation.error || '');
        setUsernameAvailable(null);
      } else {
        setUsernameError('');
        const excludeId = editingUser?.id;
        setUsernameAvailable(checkUsernameAvailable(formData.username, excludeId));
      }
    } else if (formData.username.length > 0) {
      setUsernameError('Username minimal 4 karakter');
      setUsernameAvailable(null);
    } else {
      setUsernameError('');
      setUsernameAvailable(null);
    }
  }, [formData.username, validateUsername, checkUsernameAvailable, editingUser]);

  // Real-time email validation
  useEffect(() => {
    if (formData.email.length > 0) {
      const validation = validateEmail(formData.email);
      if (!validation.valid) {
        setEmailError(validation.error || '');
        setEmailAvailable(null);
      } else {
        setEmailError('');
        const excludeId = editingUser?.id;
        setEmailAvailable(checkEmailAvailable(formData.email, excludeId));
      }
    } else {
      setEmailError('');
      setEmailAvailable(null);
    }
  }, [formData.email, validateEmail, checkEmailAvailable, editingUser]);

  // Real-time password validation
  useEffect(() => {
    if (formData.password.length > 0 && !editingUser) {
      const validation = validatePassword(formData.password);
      if (!validation.valid) {
        setPasswordError(validation.error || '');
      } else {
        setPasswordError('');
      }
    } else {
      setPasswordError('');
    }
  }, [formData.password, validatePassword, editingUser]);

  const handleOpenModal = (user?: CloudUser) => {
    setError('');
    setUsernameError('');
    setEmailError('');
    setPasswordError('');
    setUsernameAvailable(null);
    setEmailAvailable(null);
    
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        isActive: user.isActive,
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'cashier',
        isActive: true,
      });
    }
    setShowModal(true);
  };

  const handleOpenDeleteModal = (user: CloudUser) => {
    setDeletingUser(user);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (editingUser) {
      // Update existing user
      const result = updateUser(editingUser.id, {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        isActive: formData.isActive,
        ...(formData.password ? { password: formData.password } : {}),
      });

      if (result.success) {
        setShowModal(false);
      } else {
        setError(result.error || 'Gagal mengupdate pengguna');
      }
    } else {
      // Add new user
      if (!formData.name.trim()) {
        setError('Nama harus diisi');
        setLoading(false);
        return;
      }

      if (!formData.username.trim()) {
        setError('Username harus diisi');
        setLoading(false);
        return;
      }

      if (usernameError || usernameAvailable === false) {
        setError('Username tidak valid atau sudah digunakan');
        setLoading(false);
        return;
      }

      if (!formData.email.trim()) {
        setError('Email harus diisi');
        setLoading(false);
        return;
      }

      if (emailError || emailAvailable === false) {
        setError('Email tidak valid atau sudah digunakan');
        setLoading(false);
        return;
      }

      if (!formData.password) {
        setError('Password harus diisi untuk pengguna baru');
        setLoading(false);
        return;
      }

      if (passwordError) {
        setError(passwordError);
        setLoading(false);
        return;
      }

      if (!currentBusiness) {
        setError('Tidak ada bisnis aktif');
        setLoading(false);
        return;
      }
      
      const result = addUser({
        businessId: currentBusiness.id,
        username: formData.username.toLowerCase(),
        name: formData.name,
        email: formData.email.toLowerCase(),
        password: formData.password,
        role: formData.role,
        isActive: formData.isActive,
      });

      if (result.success) {
        setShowModal(false);
      } else {
        setError(result.error || 'Gagal menambahkan pengguna');
      }
    }

    setLoading(false);
  };

  const handleDelete = async () => {
    if (deletingUser) {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const result = deleteUser(deletingUser.id);
      
      if (result.success) {
        setShowDeleteModal(false);
        setDeletingUser(null);
      } else {
        setError(result.error || 'Gagal menghapus pengguna');
      }
      
      setLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return <Badge variant="info">Pemilik</Badge>;
      case 'cashier':
        return <Badge variant="default">Kasir</Badge>;
      default:
        return <Badge>{role}</Badge>;
    }
  };

  // Get active sessions for a user
  const getUserSessions = (userId: string) => {
    return cloudData.sessions.filter(s => s.userId === userId && s.isActive);
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile':
        return <Smartphone className="w-3.5 h-3.5" />;
      case 'tablet':
        return <Tablet className="w-3.5 h-3.5" />;
      default:
        return <Monitor className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pengguna</h1>
          <p className="text-slate-500 mt-1">Kelola pengguna dan hak akses</p>
        </div>
        {currentUser?.role === 'owner' && (
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Pengguna
          </Button>
        )}
      </div>

      {/* Multi-device info */}
      <Card className="bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Shield className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-blue-800">Multi-Device Support</h3>
            <p className="text-sm text-blue-600 mt-1">
              Setiap pengguna dapat login di banyak perangkat sekaligus. Data akan tersinkronisasi otomatis.
              Username bersifat unik untuk memudahkan login di perangkat berbeda.
            </p>
          </div>
        </div>
      </Card>

      {/* Users List */}
      <div className="grid gap-4">
        {users.map((user) => {
          const sessions = getUserSessions(user.id);
          const isCurrentUser = user.id === currentUser?.id;
          
          return (
            <Card key={user.id} className={`${isCurrentUser ? 'ring-2 ring-slate-300' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Avatar */}
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    user.role === 'owner' ? 'bg-amber-100' : 'bg-slate-100'
                  }`}>
                    {user.role === 'owner' ? (
                      <Shield className="w-6 h-6 text-amber-600" />
                    ) : (
                      <User className="w-6 h-6 text-slate-600" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800">{user.name}</h3>
                      {isCurrentUser && (
                        <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                          Anda
                        </span>
                      )}
                      {getRoleBadge(user.role)}
                      {!user.isActive && (
                        <Badge variant="danger">Nonaktif</Badge>
                      )}
                      {!user.emailVerified && (
                        <Badge variant="warning">Email Belum Verifikasi</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <AtSign className="w-3.5 h-3.5" />
                        {user.username}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {user.email}
                      </span>
                    </div>
                    
                    {/* Active devices */}
                    {sessions.length > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-slate-400">Perangkat aktif:</span>
                        <div className="flex -space-x-1">
                          {sessions.slice(0, 3).map((session) => (
                            <div
                              key={session.id}
                              className="w-6 h-6 rounded-full bg-green-100 border-2 border-white flex items-center justify-center"
                              title={session.deviceName}
                            >
                              {getDeviceIcon(session.deviceType)}
                            </div>
                          ))}
                          {sessions.length > 3 && (
                            <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-xs text-slate-600">
                              +{sessions.length - 3}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-green-600">
                          {sessions.length} perangkat
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {currentUser?.role === 'owner' && !isCurrentUser && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenModal(user)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleOpenDeleteModal(user)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                
                {/* Edit own profile */}
                {isCurrentUser && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenModal(user)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profil
                  </Button>
                )}
              </div>
              
              {/* Last login info */}
              {user.lastLoginAt && (
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
                  Login terakhir: {formatDistanceToNow(new Date(user.lastLoginAt), { addSuffix: true, locale: id })}
                </div>
              )}
            </Card>
          );
        })}

        {users.length === 0 && (
          <Card className="text-center py-12">
            <UsersIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-600">Belum ada pengguna</h3>
            <p className="text-slate-400 mt-1">Tambahkan pengguna pertama</p>
          </Card>
        )}
      </div>

      {/* Add/Edit User Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Nama Lengkap"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Nama pengguna"
            required
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Username
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <AtSign className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') 
                })}
                placeholder="username"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border outline-none transition-all focus:ring-2 ${
                  usernameError
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                    : usernameAvailable === true
                    ? 'border-green-300 focus:border-green-400 focus:ring-green-200'
                    : usernameAvailable === false
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                    : 'border-slate-200 focus:border-slate-400 focus:ring-slate-200'
                }`}
                required
              />
              {formData.username.length >= 4 && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameAvailable === true && !usernameError && (
                    <Check className="w-4 h-4 text-green-500" />
                  )}
                  {(usernameAvailable === false || usernameError) && (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
              )}
            </div>
            {usernameError && (
              <p className="text-xs text-red-500 mt-1">{usernameError}</p>
            )}
            {usernameAvailable === false && !usernameError && (
              <p className="text-xs text-red-500 mt-1">Username sudah digunakan</p>
            )}
            {usernameAvailable === true && !usernameError && (
              <p className="text-xs text-green-500 mt-1">Username tersedia</p>
            )}
            <p className="text-xs text-slate-400 mt-1">
              Huruf kecil, angka, underscore. Min 4 karakter.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@contoh.com"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border outline-none transition-all focus:ring-2 ${
                  emailError
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                    : emailAvailable === true
                    ? 'border-green-300 focus:border-green-400 focus:ring-green-200'
                    : emailAvailable === false
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                    : 'border-slate-200 focus:border-slate-400 focus:ring-slate-200'
                }`}
                required
              />
              {formData.email.length > 0 && !emailError && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {emailAvailable === true && (
                    <Check className="w-4 h-4 text-green-500" />
                  )}
                  {emailAvailable === false && (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
              )}
            </div>
            {emailError && (
              <p className="text-xs text-red-500 mt-1">{emailError}</p>
            )}
            {emailAvailable === false && !emailError && (
              <p className="text-xs text-red-500 mt-1">Email sudah digunakan</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password {editingUser && <span className="text-slate-400 font-normal">(kosongkan jika tidak diubah)</span>}
            </label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={editingUser ? '••••••••' : 'Min 8 karakter'}
              error={passwordError}
            />
            {!editingUser && (
              <p className="text-xs text-slate-400 mt-1">
                Min 8 karakter, huruf besar, huruf kecil, dan angka
              </p>
            )}
          </div>

          <Select
            label="Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as 'owner' | 'cashier' })}
            options={[
              { value: 'cashier', label: 'Kasir' },
              { value: 'owner', label: 'Pemilik' },
            ]}
          />

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-slate-800 focus:ring-slate-500"
            />
            <span className="text-sm text-slate-700">Akun aktif</span>
          </label>

          {!editingUser && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
              <p className="text-sm text-blue-700">
                Email verifikasi akan dikirim ke alamat email pengguna untuk mengaktifkan akun.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              Batal
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Menyimpan...' : editingUser ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Hapus Pengguna"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>
          </div>
          
          <div className="text-center">
            <h3 className="text-lg font-semibold text-slate-800">
              Hapus "{deletingUser?.name}"?
            </h3>
            <p className="text-slate-600 mt-2">
              Pengguna akan dihapus dan semua sesi aktif akan dikeluarkan.
            </p>
          </div>

          {/* Active sessions warning */}
          {deletingUser && getUserSessions(deletingUser.id).length > 0 && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-700">
                  <p className="font-medium">Pengguna sedang aktif</p>
                  <p>Ada {getUserSessions(deletingUser.id).length} perangkat yang sedang login.</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowDeleteModal(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? 'Menghapus...' : 'Hapus'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
