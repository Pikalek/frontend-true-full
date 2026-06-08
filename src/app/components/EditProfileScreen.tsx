import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Camera, Check, Briefcase, User, Shield, FileText, Upload, Loader2, AlertCircle } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export function EditProfileScreen() {
  const navigate = useNavigate();
  const { user, setUser, fetchUser, lang, translate } = useAppContext();
  const t = (text: string) => translate(text, lang);
  const [identityForm, setIdentityForm] = useState({
    inn: '',
    passportFile: null as File | null,
  });
  const [isUploadingIdentity, setIsUploadingIdentity] = useState(false);
  const [identityError, setIdentityError] = useState('');

  // Функция для динамического форматирования ввода телефона по маске +7 (7XX) XXX-XX-XX
  const formatInputPhone = (value: string) => {
    // Очищаем строку от всего, кроме цифр
    const digits = value.replace(/\D/g, '');
    
    // Если строка пустая, так и оставляем
    if (!digits.length) return '';

    // Логика форматирования в зависимости от количества введенных цифр
    // Если первая цифра 7 или 8, мы её пропускаем, чтобы не дублировать код страны
    let cleanDigits = digits;
    if (digits.startsWith('7') || digits.startsWith('8')) {
      cleanDigits = digits.slice(1);
    }

    // Обрезаем до 10 знаков (номер без кода страны)
    cleanDigits = cleanDigits.slice(0, 10);

    // Собираем красивую маску по кусочкам
    let formatted = '+7';
    if (cleanDigits.length > 0) {
      formatted += ` (${cleanDigits.slice(0, 3)}`;
    }
    if (cleanDigits.length >= 3) {
      formatted += `) ${cleanDigits.slice(3, 6)}`;
    }
    if (cleanDigits.length >= 6) {
      formatted += `-${cleanDigits.slice(6, 8)}`;
    }
    if (cleanDigits.length >= 8) {
      formatted += `-${cleanDigits.slice(8, 10)}`;
    }

    return formatted;
  };

  const [formData, setFormData] = useState({
    name: user?.name || '',
    // Сразу форматируем старый номер при загрузке, если он есть
    phone: user?.phone ? formatInputPhone(user.phone) : '',
    bio: user?.bio || '',
    skills: user?.skills || '',
    category: user?.category || 'Клининг',
    price: user?.price || '',
  });

  // Перехватчик изменения телефона
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formattedPhone = formatInputPhone(rawValue);
    setFormData({ ...formData, phone: formattedPhone });
  };

  const handleSave = () => {
    const isProvider = formData.category !== '' && formData.price !== '';

    const updatedUser = {
      ...user,
      ...formData,
      isProvider
    };

    setUser(updatedUser);
    localStorage.setItem('user_data', JSON.stringify(updatedUser));
    alert(t('Профиль успешно обновлен!'));
    navigate(-1);
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
      reader.readAsDataURL(file);
    });
  };

  const handleIdentityUpload = async () => {
    const inn = identityForm.inn.replace(/\D/g, '');
    setIdentityError('');

    if (inn.length !== 12) {
      setIdentityError(t('Введите корректный ИИН из 12 цифр'));
      return;
    }

    if (!identityForm.passportFile) {
      setIdentityError(t('Выберите скан паспорта или ID карты'));
      return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
      setIdentityError(t('Необходима авторизация'));
      return;
    }

    setIsUploadingIdentity(true);

    try {
      const passportData = await readFileAsDataUrl(identityForm.passportFile);
      const response = await fetch('http://localhost:5000/api/auth/update-identity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ inn, passportData }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Не удалось сохранить документы');
      }

      const refreshedUser = await fetchUser(token);
      if (!refreshedUser) {
        setUser({ ...user, isDocumentsVerified: Boolean(data?.isDocumentsVerified) });
      }
    } catch (error) {
      setIdentityError(
        error instanceof Error
          ? error.message
          : t('Сервер недоступен. Попробуйте позже.'),
      );
    } finally {
      setIsUploadingIdentity(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto pb-10">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-4 flex items-center justify-between border-b sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 active:opacity-50 transition-opacity">
          <ArrowLeft />
        </button>
        <h1 className="text-xl font-bold">{t('Редактирование')}</h1>
        <button onClick={handleSave} className="p-2 -mr-2 text-blue-700 active:scale-90 transition-transform">
          <Check size={28} />
        </button>
      </div>

      <div className="p-6 space-y-8">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 bg-gray-200 rounded-full border-4 border-white shadow-sm overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} alt="avatar" />
            </div>
            <button className="absolute bottom-0 right-0 bg-blue-700 p-2 rounded-full text-white border-4 border-gray-50">
              <Camera size={16} />
            </button>
          </div>
        </div>

        <section>
          <div className="flex items-center gap-2 mb-4 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <User size={14} /> <span>{t('Личные данные')}</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4 border border-gray-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Имя пользователя')}</label>
              <input
                type="text"
                placeholder={t('Ваше имя')}
                className="w-full border-b border-gray-100 py-2 outline-none focus:border-blue-700 transition-colors"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Номер телефона')}</label>
              <input
                type="tel"
                placeholder="+7 (777) 000-00-00"
                className="w-full border-b border-gray-100 py-2 outline-none focus:border-blue-700 transition-colors font-bold text-gray-800 tracking-wide"
                value={formData.phone}
                onChange={handlePhoneChange} // Используем наш новый обработчик!
              />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <Shield size={14} /> <span>{t('Верификация')}</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${user?.isDocumentsVerified ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  <FileText size={20} />
                </div>
                <div>
                  <span className="text-sm font-bold block">{t('ID карта / Паспорт')}</span>
                  <span className="text-[10px] text-gray-400 italic">
                    {user?.isDocumentsVerified ? t('Проверка пройдена') : t('Требуется подтверждение')}
                  </span>
                </div>
              </div>
              <div
                className={`text-xs px-4 py-2 rounded-xl font-bold ${
                  user?.isDocumentsVerified
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {user?.isDocumentsVerified ? t('Готово') : t('Загрузить')}
              </div>
            </div>

            {!user?.isDocumentsVerified && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">{t('ИИН')}</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    placeholder="000000000000"
                    className="w-full border-b border-gray-100 py-2 outline-none focus:border-blue-700 transition-colors tracking-wide"
                    value={identityForm.inn}
                    onChange={(e) =>
                      setIdentityForm({
                        ...identityForm,
                        inn: e.target.value.replace(/\D/g, '').slice(0, 12),
                      })
                    }
                  />
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-200 px-4 py-3 text-sm text-gray-600 cursor-pointer hover:border-blue-300 hover:bg-blue-50/40 transition-colors">
                  <span className="truncate">
                    {identityForm.passportFile
                      ? identityForm.passportFile.name
                      : t('Скан паспорта или ID карты')}
                  </span>
                  <Upload size={18} className="shrink-0 text-blue-700" />
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) =>
                      setIdentityForm({
                        ...identityForm,
                        passportFile: e.target.files?.[0] ?? null,
                      })
                    }
                  />
                </label>

                {identityError && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{identityError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleIdentityUpload}
                  disabled={isUploadingIdentity}
                  className="w-full flex items-center justify-center gap-2 bg-blue-700 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isUploadingIdentity ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}
                  <span>{isUploadingIdentity ? t('Отправка...') : t('Отправить на проверку')}</span>
                </button>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <Briefcase size={14} /> <span>{t('Профиль специалиста')}</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm space-y-5 border border-gray-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Категория')}</label>
              <select
                className="w-full border-b border-gray-100 py-2 outline-none bg-transparent focus:border-blue-700 transition-colors"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Сантехник">{t('Сантехник')}</option>
                <option value="Слесарь">{t('Слесарь')}</option>
                <option value="Клининг">{t('Клининг')}</option>
                <option value="Электрик">{t('Электрик')}</option>
                <option value="Курьер">{t('Курьер')}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Навыки (через запятую)')}</label>
              <input
                type="text"
                placeholder={t('Сварка, установка окон...')}
                className="w-full border-b border-gray-100 py-2 outline-none focus:border-blue-700 transition-colors"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Опыт работы')}</label>
              <textarea
                placeholder={t('Расскажите о себе...')}
                className="w-full border-b border-gray-100 py-2 outline-none h-20 resize-none focus:border-blue-700 transition-colors text-sm"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{t('Цена в час (₸)')}</label>
              <input
                type="number"
                placeholder="5000"
                className="w-full border-b border-gray-100 py-2 outline-none focus:border-blue-700 transition-colors font-bold text-blue-700"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
