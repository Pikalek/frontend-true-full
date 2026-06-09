import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Smartphone,
  ChevronRight,
  Mail,
  AppWindow,
  Key,
  CheckCircle,
  ShieldAlert,
  Eye,
  EyeOff,
  AlertTriangle,
  Phone,
  ChevronDown,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const COUNTRIES = [
  { code: '+7', label: 'Казахстан', flag: '🇰🇿' },
  { code: '+7', label: 'Россия', flag: '🇷🇺' },
  { code: '+998', label: 'Узбекистан', flag: '🇺🇿' },
  { code: '+996', label: 'Кыргызстан', flag: '🇰🇬' },
  { code: '+375', label: 'Беларусь', flag: '🇧🇾' },
  { code: '+90', label: 'Турция', flag: '🇹🇷' },
  { code: '+1', label: 'США', flag: '🇺🇸' },
  { code: '+44', label: 'Великобритания', flag: '🇬🇧' },
  { code: '+49', label: 'Германия', flag: '🇩🇪' },
  { code: '+971', label: 'ОАЭ', flag: '🇦🇪' },
];

export function SecurityCenterScreen() {
  const navigate = useNavigate();
  const { user, setUser, t } = useApp(); // Добавлен t()

  const [activeTab, setActiveTab] = useState<
    'main' | 'password' | '2fa_config'
  >('main');
  const [is2FA, setIs2FA] = useState(false);
  const [isStatusLoaded, setIsStatusLoaded] = useState(false);
  const [method2FA, setMethod2FA] = useState<'sms' | 'totp' | 'backup'>('sms');
  const [isToggling2FA, setIsToggling2FA] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isPhoneEditOpen, setIsPhoneEditOpen] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tempPhone, setTempPhone] = useState('');

  const [isOtpSetupOpen, setIsOtpSetupOpen] = useState(false);
  const [otpQrCodeUrl, setOtpQrCodeUrl] = useState('');
  const [otpVerificationCode, setOtpVerificationCode] = useState('');
  const [otpVerificationError, setOtpVerificationError] = useState('');
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isBackupActionOpen, setIsBackupActionOpen] = useState(false);
  const [backupModalView, setBackupModalView] = useState<'view' | 'verify'>(
    'view',
  );
  const [hasExistingCodes, setHasExistingCodes] = useState(false);
  const [backupCodeInput, setBackupCodeInput] = useState('');
  const [backupCodeError, setBackupCodeError] = useState('');
  const [isVerifyingBackupCode, setIsVerifyingBackupCode] = useState(false);
  const [isGeneratingBackupCodes, setIsGeneratingBackupCodes] = useState(false);
  const [backupCodesError, setBackupCodesError] = useState('');
  const [isResettingBackupCodes, setIsResettingBackupCodes] = useState(false);
  const [resetBackupCodesError, setResetBackupCodesError] = useState('');

  const enabledMethods = user?.enabledMfaMethods ?? [];
  const isSmsActive = enabledMethods.includes('sms');
  const isTotpActive = enabledMethods.includes('totp');
  const isBackupConfigured = enabledMethods.includes('backup');
  const isBackupActive = isBackupConfigured && hasExistingCodes;

  const getPasswordStrength = (pass: string) => {
    if (!pass)
      return {
        label: t('Введите пароль'),
        color: 'bg-gray-200',
        width: '0%',
        text: 'text-gray-400',
      };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 0:
      case 1:
        return {
          label: t('Очень слабый'),
          color: 'bg-red-500',
          width: '25%',
          text: 'text-red-500',
        };
      case 2:
        return {
          label: t('Слабый'),
          color: 'bg-orange-400',
          width: '50%',
          text: 'text-orange-500',
        };
      case 3:
        return {
          label: t('Хороший'),
          color: 'bg-blue-500',
          width: '75%',
          text: 'text-blue-500',
        };
      case 4:
        return {
          label: t('Надежный'),
          color: 'bg-green-500',
          width: '100%',
          text: 'text-green-600',
        };
      default:
        return {
          label: t('Слабый'),
          color: 'bg-red-500',
          width: '25%',
          text: 'text-red-500',
        };
    }
  };

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(
      (c) =>
        c.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.includes(searchQuery),
    );
  }, [searchQuery]);

  const strength = getPasswordStrength(newPass);

  const handleChangePassword = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Сессия не найдена'));
      return;
    }

    if (!currentPass.trim()) {
      alert(t('Введите текущий пароль'));
      return;
    }

    if (newPass.trim().length < 8) {
      alert(t('Новый пароль должен быть не короче 8 символов'));
      return;
    }

    if (newPass !== confirmNewPass) {
      alert(t('Пароли не совпадают'));
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPass,
          newPassword: newPass,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || t('Не удалось обновить пароль'));
        return;
      }

      alert(t('Пароль обновлён'));
      setCurrentPass('');
      setNewPass('');
      setConfirmNewPass('');
      setActiveTab('main');
    } catch (error) {
      console.error('Ошибка смены пароля:', error);
      alert(t('Ошибка сети'));
    }
  };

  const fetchSecurityStatus = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        console.log('DEBUG: 2FA Status from API:', data);
        setIs2FA(!!data.twoFactorEnabled);
        if (data.twoFactorMethod) {
          setMethod2FA(
            data.twoFactorMethod === 'backup'
              ? 'backup'
              : (data.twoFactorMethod as 'sms' | 'totp'),
          );
        }
        setUser({
          ...user,
          twoFactorEnabled: data.twoFactorEnabled,
          twoFactorMethod: data.twoFactorMethod || user.twoFactorMethod,
          enabledMfaMethods: data.enabledMfaMethods || user.enabledMfaMethods,
          isSmsEnabled: data.isSmsEnabled ?? user.isSmsEnabled,
          isOtpEnabled: data.isOtpEnabled ?? user.isOtpEnabled,
        });
      }
    } catch (err) {
      console.error('Ошибка загрузки статуса 2FA:', err);
    } finally {
      setIsStatusLoaded(true);
    }
  };

  const setupOtpAuthenticator = async () => {
    if (isToggling2FA) return;

    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Необходима авторизация для включения 2FA'));
      return;
    }

    const currentPassword = window.prompt(
      t('Введите текущий пароль для подтверждения операции'),
    );
    if (!currentPassword) return;

    setVerificationError('');
    setOtpVerificationError('');
    setMethod2FA('totp');
    setIsToggling2FA(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/otp/setup', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(
          `Не удалось создать QR-код: ${data?.error || t('Произошла ошибка')}`,
        );
        return;
      }

      setOtpQrCodeUrl(data.qrCodeUrl);
      setIsOtpSetupOpen(true);
    } catch (err) {
      console.error('Ошибка создания QR-кода 2FA:', err);
      alert(t('Не удалось создать QR-код. Попробуйте позже.'));
    } finally {
      setIsToggling2FA(false);
    }
  };

  const generateBackupCodes = async () => {
    if (isGeneratingBackupCodes) return;

    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Необходима авторизация для генерации резервных кодов'));
      return;
    }

    const currentPassword = window.prompt(
      t('Введите текущий пароль для подтверждения операции'),
    );
    if (!currentPassword) return;

    setBackupCodesError('');
    setBackupCodes([]);
    setIsGeneratingBackupCodes(true);

    try {
      const res = await fetch(
        'http://localhost:5000/api/auth/2fa/backup-codes/generate',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ currentPassword }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || t('Произошла ошибка'));
      }

      setBackupCodes(data.codes || []);
      setHasExistingCodes(true);
      setIsBackupActionOpen(false);
      setIsBackupModalOpen(true);
      setMethod2FA('backup');
      setIs2FA(true);
      await fetchSecurityStatus();
      await fetchBackupCodesStatus();
    } catch (err) {
      console.error('Ошибка генерации резервных кодов:', err);
      setBackupCodesError(
        (err as Error).message || t('Не удалось создать резервные коды'),
      );
    } finally {
      setIsGeneratingBackupCodes(false);
    }
  };

  const openBackupActionModal = (view: 'view' | 'verify') => {
    setBackupModalView(view);
    setBackupCodeInput('');
    setBackupCodeError('');
    setIsBackupActionOpen(true);
  };

  const handleBackupCodesClick = () => {
    if (hasExistingCodes) {
      openBackupActionModal('verify');
      return;
    }

    openBackupActionModal('view');
  };

  const fetchBackupCodesStatus = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const res = await fetch(
        'http://localhost:5000/api/auth/2fa/backup-codes/status',
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) return;

      const data = await res.json();
      setHasExistingCodes(Boolean(data.hasExistingCodes));
    } catch (err) {
      console.error('Ошибка проверки наличия резервных кодов:', err);
    }
  };

  const handleResetBackupCodes = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Необходима авторизация для сброса резервных кодов'));
      return;
    }

    const password = window.prompt(
      t('Введите пароль для сброса резервных кодов'),
    );
    if (!password) return;

    setResetBackupCodesError('');
    setIsResettingBackupCodes(true);

    try {
      const res = await fetch(
        'http://localhost:5000/api/auth/2fa/backup-codes/reset',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ password }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || t('Не удалось сбросить резервные коды'));
      }

      setHasExistingCodes(false);
      setBackupCodes([]);
      setBackupCodeInput('');
      setIsBackupActionOpen(false);
      await fetchBackupCodesStatus();
      alert(t('Резервные коды успешно сброшены'));
    } catch (err) {
      console.error('Ошибка сброса резервных кодов:', err);
      setResetBackupCodesError(
        (err as Error).message || t('Не удалось сбросить резервные коды'),
      );
    } finally {
      setIsResettingBackupCodes(false);
    }
  };

  const activateTwoFactor = async (
    selectedMethod: 'sms' | 'totp' | 'backup',
  ) => {
    if (isToggling2FA || (selectedMethod === 'totp' && isTotpActive)) return;

    if (selectedMethod === 'totp') {
      await setupOtpAuthenticator();
      return;
    }

    if (selectedMethod === 'backup') {
      handleBackupCodesClick();
      return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Необходима авторизация для включения 2FA'));
      return;
    }

    const currentPassword = window.prompt(
      t('Введите текущий пароль для подтверждения операции'),
    );
    if (!currentPassword) return;

    setVerificationError('');
    setMethod2FA(selectedMethod);
    setIsToggling2FA(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/toggle', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enabled: true,
          action: 'enable',
          method: selectedMethod,
          confirmed: false,
          currentPassword,
        }),
      });

      const data = await res.json();
      console.log('Ответ сервера:', data);

      if (res.ok) {
        setIs2FA(true);
        await fetchSecurityStatus();
        return;
      }

      if (
        res.status === 400 &&
        data?.error?.toString().includes('Подтвердите включение 2FA')
      ) {
        setIsVerificationModalOpen(true);
        setVerificationCode('');
        setVerificationError('');
        return;
      }

      alert(`Не удалось включить 2FA: ${data?.error || t('Произошла ошибка')}`);
    } catch (err) {
      console.error('Ошибка включения 2FA:', err);
      alert(t('Не удалось включить 2FA. Попробуйте позже.'));
    } finally {
      setIsToggling2FA(false);
    }
  };

  const disableTwoFactorMethod = async (method: 'sms' | 'totp' | 'backup') => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert(t('Необходима авторизация для отключения метода'));
      return;
    }

    const currentPassword = window.prompt(
      t('Введите текущий пароль для подтверждения операции'),
    );
    if (!currentPassword) return;

    if (
      method === 'backup' &&
      !window.confirm(t('Вы действительно хотите отключить резервные коды?'))
    ) {
      return;
    }

    setIsToggling2FA(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/toggle', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enabled: false,
          action: 'disable',
          method,
          currentPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(
          `Не удалось отключить метод: ${data?.error || t('Произошла ошибка')}`,
        );
        return;
      }

      await fetchSecurityStatus();
      await fetchBackupCodesStatus();
      alert(t('Метод успешно отключен'));
    } catch (err) {
      console.error('Ошибка отключения метода 2FA:', err);
      alert(t('Не удалось отключить метод. Попробуйте позже.'));
    } finally {
      setIsToggling2FA(false);
    }
  };

  const verifyOtpAuthenticator = async () => {
    if (isOtpVerifying || otpVerificationCode.length < 6) return;

    const token = localStorage.getItem('authToken');
    if (!token) {
      setOtpVerificationError(t('Требуется авторизация'));
      return;
    }

    setOtpVerificationError('');
    setIsOtpVerifying(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/otp/verify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: otpVerificationCode }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        setOtpVerificationError(
          errorText || t('Неверный код. Попробуйте еще раз.'),
        );
        return;
      }

      setIs2FA(true);
      await fetchSecurityStatus();
      setIsOtpSetupOpen(false);
      setOtpQrCodeUrl('');
      setOtpVerificationCode('');
      setOtpVerificationError('');
      alert(t('2FA успешно включена!'));
    } catch (err) {
      console.error('Ошибка подтверждения TOTP:', err);
      setOtpVerificationError(
        t('Не удалось подтвердить код. Попробуйте позже.'),
      );
    } finally {
      setIsOtpVerifying(false);
    }
  };

  const verifyBackupCode = async () => {
    if (isVerifyingBackupCode || backupCodeInput.trim().length === 0) return;

    const token = localStorage.getItem('authToken');
    if (!token) {
      setBackupCodeError(t('Требуется авторизация'));
      return;
    }

    setBackupCodeError('');
    setIsVerifyingBackupCode(true);

    try {
      const res = await fetch(
        'http://localhost:5000/api/auth/2fa/backup-code/verify',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code: backupCodeInput.trim() }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        setBackupCodeError(data?.error || t('Неверный код'));
        return;
      }

      setIsBackupActionOpen(false);
      setBackupCodeInput('');
      alert(t('Резервный код принят'));
      await fetchSecurityStatus();
      await fetchBackupCodesStatus();
    } catch (err) {
      console.error('Ошибка проверки резервного кода:', err);
      setBackupCodeError(t('Не удалось проверить код. Попробуйте позже.'));
    } finally {
      setIsVerifyingBackupCode(false);
    }
  };

  const verifyTwoFactorCode = async () => {
    if (isVerifyingCode || verificationCode.length < 6) return;

    const token = localStorage.getItem('authToken');
    if (!token) {
      setVerificationError(t('Требуется авторизация'));
      return;
    }

    setVerificationError('');
    setIsVerifyingCode(true);

    const payload = {
      enabled: true,
      method: method2FA,
      confirmed: true,
      code: verificationCode,
    };
    console.log('Отправка на сервер:', payload);

    try {
      const res = await fetch('http://localhost:5000/api/auth/2fa/toggle', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        setVerificationError(
          errorText || t('Неверный код. Попробуйте еще раз.'),
        );
        return;
      }

      setIs2FA(true);
      await fetchSecurityStatus();
      setIsVerificationModalOpen(false);
      setVerificationCode('');
      setVerificationError('');
      alert(t('2FA успешно включена!'));
    } catch (err) {
      console.error('Ошибка подтверждения 2FA:', err);
      setVerificationError(t('Не удалось подтвердить код. Попробуйте позже.'));
    } finally {
      setIsVerifyingCode(false);
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchSecurityStatus();
      await fetchBackupCodesStatus();
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto font-sans pb-10 flex flex-col">
      {/* HEADER */}
      <div className="bg-blue-600 p-6 pt-12 flex items-center gap-4 sticky top-0 z-40 shadow-lg shrink-0">
        <button
          onClick={() =>
            activeTab === 'main' ? navigate(-1) : setActiveTab('main')
          }
          className="p-2 bg-white/20 rounded-full text-white active:scale-90 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-black text-white uppercase tracking-wider">
          {activeTab === 'main'
            ? t('Безопасность')
            : activeTab === 'password'
              ? t('Пароль')
              : t('Настройка 2FA')}
        </h1>
      </div>

      <div className="p-6 space-y-6 flex-1 overflow-y-auto">
        {activeTab === 'main' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div
              className={`rounded-[32px] p-6 shadow-sm border transition-all duration-700 flex items-center gap-4 ${isStatusLoaded ? (is2FA ? 'bg-white border-gray-100' : 'bg-red-50 border-red-200 animate-pulse') : 'bg-gray-50 border-gray-200'}`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isStatusLoaded ? (is2FA ? 'bg-green-50 text-green-500' : 'bg-white text-red-500 shadow-md') : 'bg-gray-100 text-gray-400'}`}
              >
                {isStatusLoaded ? (
                  is2FA ? (
                    <ShieldCheck className="w-8 h-8" />
                  ) : (
                    <ShieldAlert className="w-8 h-8" />
                  )
                ) : (
                  <ShieldCheck className="w-8 h-8" />
                )}
              </div>
              <div className="text-left">
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  {isStatusLoaded
                    ? is2FA
                      ? t('Аккаунт защищен')
                      : t('Аккаунт уязвим')
                    : t('Загрузка статуса...')}
                </h2>
                <p className="text-xs text-gray-500">
                  {isStatusLoaded
                    ? is2FA
                      ? t('Все протоколы активны')
                      : t('Включите 2FA защиту')
                    : t('Получаем состояние защиты')}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setActiveTab('password')}
                className="w-full p-5 bg-white border border-gray-100 rounded-[28px] flex items-center justify-between active:scale-[0.98] transition-all shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-sm text-gray-800 block">
                      {t('Пароль')}
                    </span>
                    <span className={`text-[10px] font-bold ${strength.text}`}>
                      {t('Сложность')}: {strength.label}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </button>

              <button
                onClick={() => setActiveTab('2fa_config')}
                className="w-full p-5 bg-white border border-gray-100 rounded-[28px] flex items-center justify-between active:scale-[0.98] transition-all shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-sm text-gray-800 block">
                      {t('2FA Защита')}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase tracking-widest ${is2FA ? 'text-green-600' : 'text-red-500'}`}
                    >
                      {is2FA ? t('Включена') : t('Отключена')}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </button>

              <button
                onClick={() => {
                  setTempPhone('');
                  setIsPhoneEditOpen(true);
                }}
                className="w-full p-5 bg-white border border-gray-100 rounded-[28px] flex items-center justify-between active:scale-[0.98] transition-all shadow-sm"
              >
                <div className="flex items-center gap-4 text-left">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-gray-800 block">
                      {t('Номер телефона')}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium italic">
                      {user.phone}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-blue-600 font-black px-3 py-1 bg-blue-50 rounded-full uppercase">
                  {t('Edit')}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ЭКРАН 2FA */}
        {activeTab === '2fa_config' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <p className="text-[11px] text-center text-gray-400 font-bold uppercase tracking-widest mb-2">
              {t('Выберите метод входа')}
            </p>
            {[
              { id: 'sms', title: t('SMS-код'), desc: user.phone, icon: Mail },
              {
                id: 'totp',
                title: t('Authenticator App'),
                desc: 'Google / Authy',
                icon: AppWindow,
                tag: 'NEW',
              },
              {
                id: 'backup',
                title: t('Резервные коды'),
                desc: t('8 одноразовых ключей'),
                icon: Key,
              },
            ].map((m) => {
              const isActive =
                m.id === 'sms'
                  ? isSmsActive
                  : m.id === 'totp'
                    ? isTotpActive
                    : isBackupActive;
              const isConfigured =
                m.id === 'sms'
                  ? isSmsActive
                  : m.id === 'totp'
                    ? isTotpActive
                    : isBackupConfigured;
              const disabledButton = isToggling2FA;
              const actionLabel = isConfigured
                ? m.id === 'backup'
                  ? t('Открыть')
                  : t('Отключить')
                : m.id === 'backup'
                  ? t('Генерировать')
                  : t('Настроить');

              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (m.id === 'sms') {
                      if (isSmsActive) {
                        void disableTwoFactorMethod('sms');
                        return;
                      }
                      void activateTwoFactor('sms');
                      return;
                    }

                    if (m.id === 'totp') {
                      if (isTotpActive) {
                        void disableTwoFactorMethod('totp');
                        return;
                      }
                      void setupOtpAuthenticator();
                      return;
                    }

                    if (m.id === 'backup') {
                      if (isBackupConfigured) {
                        handleBackupCodesClick();
                        return;
                      }
                      void generateBackupCodes();
                      return;
                    }
                  }}
                  disabled={disabledButton}
                  className={`w-full p-5 rounded-[28px] border transition-all duration-200 flex items-center justify-between ${
                    isActive
                      ? 'bg-blue-50 border-blue-500 shadow-md hover:border-blue-600'
                      : 'bg-white border-gray-100 hover:border-blue-200 hover:bg-gray-50'
                  } ${disabledButton ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
                >
                  <div className="flex items-center gap-4 text-left">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${method2FA === m.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}
                    >
                      <m.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                        {m.title}{' '}
                        {m.tag && (
                          <span className="text-[8px] bg-blue-600 text-white px-1.5 rounded-md">
                            {m.tag}
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-gray-400">{m.desc}</p>
                      <p className="text-[10px] text-gray-500 mt-2">
                        {actionLabel}
                      </p>
                      <p
                        className={`text-[9px] font-black uppercase tracking-widest mt-1 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
                      >
                        {isActive ? t('Активно') : t('Отключено')}
                      </p>
                    </div>
                  </div>
                  {method2FA === m.id && (
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  )}
                </button>
              );
            })}

            <div className="bg-white border border-gray-100 rounded-[28px] p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    {t('Резервные коды')}
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {hasExistingCodes
                      ? t(
                          'У вас есть активные резервные коды. Откройте модалку, чтобы просмотреть или ввести код.',
                        )
                      : t(
                          'Сгенерируйте 8 одноразовых кодов для входа без Authenticator',
                        )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (hasExistingCodes) {
                        handleBackupCodesClick();
                      } else {
                        openBackupActionModal('view');
                      }
                    }}
                    disabled={isGeneratingBackupCodes}
                    className="text-xs uppercase font-black tracking-widest px-4 py-3 bg-blue-600 text-white rounded-[24px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
                  >
                    {hasExistingCodes
                      ? t('Открыть резервные коды')
                      : isGeneratingBackupCodes
                        ? t('Генерация...')
                        : t('Сгенерировать')}
                  </button>
                  {hasExistingCodes && (
                    <button
                      onClick={() => void disableTwoFactorMethod('backup')}
                      className="text-xs uppercase font-black tracking-widest px-4 py-3 bg-red-100 text-red-600 rounded-[24px] hover:bg-red-200 transition-colors"
                    >
                      {t('Отключить')}
                    </button>
                  )}
                </div>
              </div>
              {backupCodesError ? (
                <p className="text-[10px] text-red-600">{backupCodesError}</p>
              ) : null}
            </div>

            {is2FA && (
              <button
                onClick={() => setIsConfirmModalOpen(true)}
                className="w-full py-4 text-red-500 font-bold text-[10px] uppercase tracking-widest hover:bg-red-50 rounded-2xl transition-colors mt-2"
              >
                {t('Отключить защиту')}
              </button>
            )}
          </div>
        )}

        {/* ВЕРИФИКАЦИЯ 2FA */}
        {isVerificationModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white rounded-[32px] w-full max-w-sm p-6 shadow-2xl">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {t('Подтвердите 2FA')}
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  {t(
                    'Введите 6-значный код из выбранного метода для завершения активации',
                  )}
                </p>
              </div>

              <div className="flex justify-center mb-4">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) =>
                    setVerificationCode(e.target.value.replace(/\D/g, ''))
                  }
                  className="w-full max-w-xs text-center text-3xl tracking-[0.5em] font-black p-4 bg-gray-100 rounded-3xl outline-none border border-gray-200 focus:border-blue-500 transition-all"
                />
              </div>
              {verificationError && (
                <p className="text-center text-sm text-red-600 mb-4">
                  {verificationError}
                </p>
              )}
              <div className="space-y-3">
                <button
                  onClick={verifyTwoFactorCode}
                  disabled={verificationCode.length < 6 || isVerifyingCode}
                  className="w-full py-4 bg-blue-600 text-white rounded-[24px] font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isVerifyingCode ? t('Проверка...') : t('Подтвердить')}
                </button>
                <button
                  onClick={() => {
                    setIsVerificationModalOpen(false);
                    setVerificationCode('');
                    setVerificationError('');
                  }}
                  className="w-full py-4 bg-gray-100 text-gray-700 rounded-[24px] font-bold transition-all"
                >
                  {t('Отмена')}
                </button>
              </div>
            </div>
          </div>
        )}

        {isOtpSetupOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white rounded-[32px] w-full max-w-sm p-6 shadow-2xl">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {t('Настройка Authenticator App')}
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  {t(
                    'Сканируйте QR-код в приложении и введите 6-значный код для активации',
                  )}
                </p>
              </div>

              <div className="flex justify-center mb-4">
                {otpQrCodeUrl ? (
                  <img
                    src={otpQrCodeUrl}
                    alt={t('QR-код для Authenticator App')}
                    className="w-full max-w-xs rounded-3xl border border-gray-200"
                  />
                ) : (
                  <div className="w-full max-w-xs h-64 bg-gray-100 rounded-3xl flex items-center justify-center text-gray-400 text-sm">
                    {t('Загрузка QR-кода...')}
                  </div>
                )}
              </div>

              <div className="flex justify-center mb-4">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpVerificationCode}
                  onChange={(e) =>
                    setOtpVerificationCode(e.target.value.replace(/\D/g, ''))
                  }
                  className="w-full max-w-xs text-center text-3xl tracking-[0.5em] font-black p-4 bg-gray-100 rounded-3xl outline-none border border-gray-200 focus:border-blue-500 transition-all"
                />
              </div>
              {otpVerificationError && (
                <p className="text-center text-sm text-red-600 mb-4">
                  {otpVerificationError}
                </p>
              )}
              <div className="space-y-3">
                <button
                  onClick={verifyOtpAuthenticator}
                  disabled={otpVerificationCode.length < 6 || isOtpVerifying}
                  className="w-full py-4 bg-blue-600 text-white rounded-[24px] font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isOtpVerifying ? t('Проверка...') : t('Подтвердить')}
                </button>
                <button
                  onClick={() => {
                    setIsOtpSetupOpen(false);
                    setOtpQrCodeUrl('');
                    setOtpVerificationCode('');
                    setOtpVerificationError('');
                  }}
                  className="w-full py-4 bg-gray-100 text-gray-700 rounded-[24px] font-bold transition-all"
                >
                  {t('Отмена')}
                </button>
              </div>
            </div>
          </div>
        )}

        {isBackupActionOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white rounded-[32px] w-full max-w-sm p-6 shadow-2xl">
              <div className="text-center mb-5">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {t('Резервные коды')}
                </h3>
                <p className="text-sm text-gray-500">
                  {hasExistingCodes
                    ? t(
                        'Выберите действие: просмотреть коды или ввести код для проверки',
                      )
                    : t(
                        'Создайте новые резервные коды для входа без Authenticator',
                      )}
                </p>
              </div>

              {backupModalView === 'view' ? (
                <div className="space-y-4">
                  {hasExistingCodes ? (
                    <>
                      <button
                        type="button"
                        disabled={backupCodes.length === 0}
                        onClick={() => {
                          if (backupCodes.length > 0) {
                            setIsBackupModalOpen(true);
                            setIsBackupActionOpen(false);
                          }
                        }}
                        className="w-full py-4 rounded-[24px] font-bold transition-all border border-gray-200 bg-white text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        {t('Посмотреть коды')}
                      </button>

                      <button
                        type="button"
                        onClick={() => setBackupModalView('verify')}
                        className="w-full py-4 rounded-[24px] font-bold bg-blue-600 text-white transition-all hover:bg-blue-700"
                      >
                        {t('Ввести код')}
                      </button>

                      <button
                        type="button"
                        onClick={handleResetBackupCodes}
                        disabled={isResettingBackupCodes}
                        className="w-full py-4 rounded-[24px] font-bold border border-gray-200 bg-white text-gray-900 transition-all hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isResettingBackupCodes
                          ? t('Сброс...')
                          : t('Сбросить коды')}
                      </button>

                      {resetBackupCodesError ? (
                        <p className="text-xs text-red-600">
                          {resetBackupCodesError}
                        </p>
                      ) : null}

                      <p className="text-xs text-gray-500">
                        {backupCodes.length > 0
                          ? t(
                              'Список кодов доступен только сразу после генерации.',
                            )
                          : t(
                              'Коды уже сгенерированы, вы можете ввести любой действующий код.',
                            )}
                      </p>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={generateBackupCodes}
                        disabled={isGeneratingBackupCodes}
                        className="w-full py-4 rounded-[24px] font-bold bg-blue-600 text-white transition-all hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingBackupCodes
                          ? t('Генерация...')
                          : t('Сгенерировать')}
                      </button>
                      <p className="text-xs text-gray-500">
                        {t(
                          'После генерации вы сможете сохранить коды и использовать их для входа.',
                        )}
                      </p>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsBackupActionOpen(false)}
                    className="w-full py-4 bg-gray-100 text-gray-700 rounded-[24px] font-bold transition-all hover:bg-gray-200"
                  >
                    {t('Закрыть')}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    {t('Введите резервный код')}
                  </label>
                  <input
                    type="text"
                    value={backupCodeInput}
                    onChange={(e) => {
                      setBackupCodeInput(e.target.value.toUpperCase());
                      if (backupCodeError) setBackupCodeError('');
                    }}
                    placeholder="XXXX-XXXX"
                    className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {backupCodeError && (
                    <p className="text-red-600 text-sm">{backupCodeError}</p>
                  )}
                  <button
                    type="button"
                    onClick={verifyBackupCode}
                    disabled={
                      backupCodeInput.trim().length === 0 ||
                      isVerifyingBackupCode
                    }
                    className="w-full py-4 bg-blue-600 text-white rounded-[24px] font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-blue-700"
                  >
                    {isVerifyingBackupCode ? t('Проверка...') : t('Проверить')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBackupModalView('view');
                      setBackupCodeInput('');
                      setBackupCodeError('');
                    }}
                    className="w-full py-4 bg-gray-100 text-gray-700 rounded-[24px] font-bold transition-all hover:bg-gray-200"
                  >
                    {t('Назад')}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {isBackupModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white rounded-[32px] w-full max-w-md p-6 shadow-2xl">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {t('Ваши резервные коды')}
                </h3>
                <p className="text-sm text-gray-500">
                  {t(
                    'Сохраните эти коды в надежном месте, вы не сможете увидеть их снова',
                  )}
                </p>
              </div>
              <div className="grid gap-3 mb-4">
                {backupCodes.map((code) => (
                  <div
                    key={code}
                    className="px-4 py-3 bg-gray-100 rounded-3xl text-center font-mono text-sm tracking-widest text-gray-800"
                  >
                    {code}
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(backupCodes.join('\n'));
                    alert(t('Коды скопированы'));
                  }}
                  className="w-full py-4 bg-blue-600 text-white rounded-[24px] font-bold transition-all"
                >
                  {t('Скопировать')}
                </button>
                <button
                  onClick={() => {
                    setIsBackupModalOpen(false);
                    setBackupCodes([]);
                  }}
                  className="w-full py-4 bg-gray-100 text-gray-700 rounded-[24px] font-bold transition-all"
                >
                  {t('Закрыть')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ЭКРАН ПАРОЛЯ */}
        {activeTab === 'password' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 space-y-6">
              <div className="relative text-left">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-2 block">
                  {t('Текущий пароль')}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    placeholder={t('Введите текущий пароль')}
                    className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 transition-all font-medium text-gray-900 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showPass ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
              <div className="relative text-left">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-2 block">
                  {t('Новый пароль')}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder={t('Минимум 8 символов')}
                    className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 transition-all font-medium text-gray-900 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showPass ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <div className="mt-4 px-1">
                  <span
                    className={`text-[9px] font-black uppercase ${strength.text}`}
                  >
                    {t('Надежность')}: {strength.label}
                  </span>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mt-1.5">
                    <div
                      className={`h-full transition-all duration-700 ${strength.color}`}
                      style={{ width: strength.width }}
                    />
                  </div>
                </div>
              </div>
              <div className="relative text-left">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-2 block">
                  {t('Подтвердите новый пароль')}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmNewPass}
                    onChange={(e) => setConfirmNewPass(e.target.value)}
                    placeholder={t('Повторите новый пароль')}
                    className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 transition-all font-medium text-gray-900 pr-12"
                  />
                </div>
              </div>
              <button
                onClick={handleChangePassword}
                className="w-full py-4 bg-blue-600 text-white rounded-[20px] font-bold shadow-lg shadow-blue-100 active:scale-95 transition-all"
              >
                {t('Обновить пароль')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* МОДАЛКА: СМЕНА ТЕЛЕФОНА */}
      {isPhoneEditOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[40px] p-8 animate-in slide-in-from-bottom-10 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 shrink-0" />
            <h3 className="text-xl font-black text-center text-gray-900 uppercase tracking-tighter mb-6">
              {t('Новый номер')}
            </h3>

            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div className="relative">
                <button
                  onClick={() => setShowCountryPicker(!showCountryPicker)}
                  className="w-full flex items-center justify-between bg-gray-50 p-5 rounded-[24px] border border-gray-100 active:bg-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl leading-none">
                      {country.flag}
                    </span>
                    <span className="font-bold text-gray-900 text-sm">
                      {country.label} ({country.code})
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-400 transition-transform ${showCountryPicker ? 'rotate-180' : ''}`}
                  />
                </button>

                {showCountryPicker && (
                  <div className="absolute top-[85px] left-0 right-0 bg-white border border-gray-100 rounded-[24px] shadow-2xl z-50 flex flex-col max-h-[250px] overflow-hidden animate-in zoom-in-95">
                    <div className="p-3 border-b border-gray-50 sticky top-0 bg-white z-10">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                        <input
                          placeholder={t('Поиск страны...')}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-xl text-sm outline-none"
                        />
                      </div>
                    </div>
                    <div className="overflow-y-auto text-left">
                      {filteredCountries.map((c) => (
                        <button
                          key={c.label + c.code}
                          onClick={() => {
                            setCountry(c);
                            setShowCountryPicker(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-5 py-4 hover:bg-blue-50 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <span>{c.flag}</span>
                            <span className="font-bold text-gray-700 text-sm">
                              {c.label}
                            </span>
                          </div>
                          <span className="text-xs font-black text-gray-300">
                            {c.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 p-5 rounded-[24px] border border-gray-100 flex items-center focus-within:ring-2 ring-blue-500/10 transition-all">
                <span className="text-gray-400 font-bold mr-3 border-r border-gray-200 pr-3">
                  {country.code}
                </span>
                <input
                  type="tel"
                  value={tempPhone}
                  onChange={(e) =>
                    setTempPhone(e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="000 000 00 00"
                  className="w-full bg-transparent outline-none font-bold text-lg text-gray-900 tracking-widest"
                />
              </div>
            </div>

            <div className="pt-6 space-y-3 shrink-0">
              <button
                disabled={tempPhone.length < 5}
                onClick={() => {
                  const finalPhone = `${country.code} ${tempPhone}`;
                  setUser({ ...user, phone: finalPhone });
                  setIsPhoneEditOpen(false);
                }}
                className={`w-full py-5 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all shadow-lg ${tempPhone.length >= 5 ? 'bg-blue-600 text-white shadow-blue-100 active:scale-95' : 'bg-gray-100 text-gray-300'}`}
              >
                {t('Подтвердить смену')}
              </button>
              <button
                onClick={() => setIsPhoneEditOpen(false)}
                className="w-full py-4 text-gray-400 font-bold text-xs uppercase tracking-widest"
              >
                {t('Отмена')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛКА: ОТКЛЮЧЕНИЕ 2FA */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full rounded-[32px] p-8 text-center animate-in zoom-in-95 shadow-2xl">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">{t('Отключить защиту?')}</h3>
            <p className="text-sm text-gray-500 mb-8">
              {t('Это сделает ваш аккаунт уязвимым для взлома.')}
            </p>
            <div className="space-y-3">
              <button
                onClick={async () => {
                  const token = localStorage.getItem('authToken');
                  if (!token) return;
                  try {
                    const res = await fetch(
                      'http://localhost:5000/api/auth/2fa/toggle',
                      {
                        method: 'POST',
                        headers: {
                          Authorization: `Bearer ${token}`,
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ enabled: false }),
                      },
                    );
                    if (res.ok) {
                      setIs2FA(false);
                      setIsConfirmModalOpen(false);
                    } else {
                      const errorText = await res.text();
                      alert(`Не удалось отключить 2FA: ${errorText}`);
                    }
                  } catch (err) {
                    console.error('Ошибка отключения 2FA:', err);
                    alert('Ошибка отключения 2FA. Попробуйте позже.');
                  }
                }}
                className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold active:scale-95 transition-all"
              >
                {t('Да, отключить')}
              </button>
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="w-full py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold"
              >
                {t('Отмена')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
