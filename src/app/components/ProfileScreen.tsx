import { useState, useRef, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  User,
  Settings,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  AlertCircle,
  Edit3,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const DEFAULT_AVATARS = [
  '/assets/avatar1.png',
  '/assets/avatar2.png',
  '/assets/avatar3.png',
  '/assets/avatar4.png',
  '/assets/avatar5.png',
];

export function ProfileScreen() {
  const navigate = useNavigate();
  const { user, setUser, t } = useApp(); // Добавили t для перевода
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const avatarSource =
    user.avatarUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      user.name || 'user',
    )}`;

  const handleAvatarSelect = (avatar: string) => {
    setUser({ ...user, avatarUrl: avatar });
    setIsAvatarModalOpen(false);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleUploadedFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result && typeof reader.result === 'string') {
        setUser({ ...user, avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
    setIsAvatarModalOpen(false);
  };

  const formatPhone = (rawPhone: string | undefined) => {
    const value = (rawPhone ?? '').trim();
    if (!value) return t('Номер не указан');

    let digits = value.replace(/\D/g, '');
    if (digits.length === 10 && digits.startsWith('7')) {
      digits = '7' + digits;
    }
    if (digits.length === 11 && digits.startsWith('8')) {
      digits = '7' + digits.slice(1);
    }

    const match = digits.match(/^7(\d{3})(\d{3})(\d{2})(\d{2})$/);
    if (match) {
      return `+7 (${match[1]}) ${match[2]}-${match[3]}-${match[4]}`;
    }

    return value;
  };

  const handleConfirmLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  const ordersCount =
    typeof user.ordersCompleted === 'number' ? user.ordersCompleted : 0;
  const favoritesCount =
    typeof user.favoriteCount === 'number' ? user.favoriteCount : 0;
  const ratingDisplay =
    typeof user.rating === 'number' ? user.rating.toFixed(1) : '-';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-700 px-6 pt-12 pb-8 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />

        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-blue-600/30 shadow-xl overflow-hidden">
              <img
                src={avatarSource}
                alt="avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.onerror = null;
                  img.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name || 'user')}`;
                }}
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {user.name || t('Пользователь')}
              </h2>
              <p className="text-blue-100 opacity-80">
                {formatPhone(user.phone)}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAvatarModalOpen(true)}
            className="p-3 bg-white/20 hover:bg-white/30 rounded-2xl text-white transition-all active:scale-90"
          >
            <Edit3 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 -mt-4 relative z-20">
        <div className="bg-white rounded-3xl shadow-lg p-4 grid grid-cols-3 gap-4 border border-gray-100">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {ordersCount}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
              {t('Заказов')}
            </div>
          </div>
          <div className="text-center border-x border-gray-100">
            <div className="text-2xl font-bold text-gray-900">
              {favoritesCount}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
              {t('Избранное')}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {ratingDisplay}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
              {t('Рейтинг')}
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="px-6 py-6 space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadedFile}
          className="hidden"
        />

        {user.isProvider && (
          <div className="bg-gradient-to-r from-blue-700 to-blue-600 rounded-2xl p-4 text-white shadow-md shadow-blue-200 mb-2">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-blue-100">{t('Ваш статус')}:</p>
                <p className="font-bold text-lg">
                  {t('Специалист')} ({t(user.category)})
                </p>
                {user.skills && (
                  <p className="text-[10px] text-blue-100 mt-1 opacity-80">
                    {user.skills}
                  </p>
                )}
              </div>
              <div className="bg-white/20 p-2 rounded-lg text-xs font-bold uppercase tracking-tighter">
                Active
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          <Link
            to="/edit-profile"
            className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">
                  {t('Мои данные')}
                </div>
                <div className="text-xs text-gray-500">
                  {t('Навыки, услуги и контакты')}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Link>

          <Link
            to="/security-center"
            className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">
                  {t('Центр безопасности')}
                </div>
                <div className="text-xs text-gray-500">
                  {t('Защита аккаунта')}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Link>

          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">
                    Админка
                  </div>
                  <div className="text-xs text-gray-500">
                    Панель управления системой
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </Link>
          )}

          <Link
            to="/settings"
            className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Settings className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">
                  {t('Настройки')}
                </div>
                <div className="text-xs text-gray-500">
                  {t('Язык и уведомления')}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Link>

          <Link
            to="/notifications"
            className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-sm">
                  {t('Уведомления')}
                </div>
                <div className="text-xs text-gray-500">
                  {t('Настройки пушей')}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          <Link
            to="/help"
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900 text-sm">
                  {t('Помощь')}
                </div>
                <div className="text-xs text-gray-500">
                  {t('FAQ и поддержка')}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Link>
        </div>

        {isAvatarModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white rounded-[32px] w-full max-w-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {t('Выберите аватар')}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {t(
                      'Выберите один из стандартных аватаров или загрузите свое фото',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {DEFAULT_AVATARS.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => handleAvatarSelect(avatar)}
                    className={`rounded-3xl overflow-hidden border p-1 transition-all ${user.avatarUrl === avatar ? 'border-blue-600 ring-2 ring-blue-200' : 'border-gray-200 hover:border-blue-300'}`}
                  >
                    <img
                      src={avatar}
                      alt={t('Аватар')}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleUploadClick}
                className="w-full py-4 rounded-3xl bg-blue-600 text-white font-semibold transition-colors hover:bg-blue-700"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <Camera className="w-5 h-5" />
                  {t('Загрузить фото')}
                </span>
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowExitConfirm(true)}
          className="w-full bg-white rounded-3xl shadow-sm flex items-center justify-between px-4 py-4 hover:bg-red-50 transition-all border border-transparent hover:border-red-100 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <LogOut className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-left font-semibold text-red-600 text-sm">
              {t('Выйти')}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-red-200" />
        </button>
      </div>

      {/* Модалка подтверждения */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {t('Завершить сеанс?')}
            </h3>
            <p className="text-gray-500 mb-8 text-sm">
              {t(
                'Ваши настройки сохранятся, но придется авторизоваться снова.',
              )}
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleConfirmLogout}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 active:scale-95 transition-all"
              >
                {t('Да, выйти')}
              </button>
              <button
                onClick={() => setShowExitConfirm(false)}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold active:scale-95 transition-all"
              >
                {t('Отмена')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 pb-12 text-center text-xs text-gray-400 font-medium uppercase tracking-widest">
        SafeService App v1.0.0
      </div>
    </div>
  );
}
