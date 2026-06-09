import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Shield, Eye, EyeOff, Fingerprint } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export function LoginScreen() {
  const { lang, translate, fetchUser } = useAppContext();
  const t = (text: string) => translate(text, lang);

  // Используем login вместо phone, чтобы принимать и email, и телефон
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [backupCodeError, setBackupCodeError] = useState('');
  const [availableMethods, setAvailableMethods] = useState<string[]>([]);
  const [preferredMethod, setPreferredMethod] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [authStage, setAuthStage] = useState<
    'credentials' | 'chooseMethod' | 'challenge'
  >('credentials');
  const [tempAuthToken, setTempAuthToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState('');
  const [isRequestingMfaCode, setIsRequestingMfaCode] = useState(false);
  const [errors, setErrors] = useState({ login: '', password: '' });

  const navigate = useNavigate();

  const validate = () => {
    let valid = true;
    let newErrors = { login: '', password: '' };

    if (!login) {
      newErrors.login = t('Введите Email или телефон');
      valid = false;
    }

    if (!password) {
      newErrors.password = t('Введите пароль');
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = t('Пароль должен быть не менее 6 символов');
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();

    if (authStage !== 'credentials') return;
    if (!validate()) return;

    if (useBackupCode && !backupCode.trim()) {
      setBackupCodeError(t('Введите резервный код'));
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login,
          password,
          deviceName: navigator.userAgent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ ...errors, password: data.message || t('Ошибка входа') });
        return;
      }

      const token = data.token ?? data.authToken;
      if (!token) {
        setErrors({ ...errors, password: t('Сервер не вернул токен') });
        return;
      }

      const methods = Array.isArray(data.availableMethods)
        ? data.availableMethods
        : [];
      setTempAuthToken(token);
      setAvailableMethods(methods);
      setPreferredMethod(data.preferredMethod || null);

      if (methods.length === 0) {
        localStorage.setItem('authToken', token);
        await fetchUser(token);
        navigate('/app');
        return;
      }

      if (methods.length === 1) {
        setSelectedMethod(methods[0]);
        setAuthStage('challenge');

        if (methods[0] !== 'backup') {
          await requestMfaCode(methods[0]);
        }
        return;
      }

      if (useBackupCode && methods.includes('backup')) {
        setSelectedMethod('backup');
        setAuthStage('challenge');
        return;
      }

      setAuthStage('chooseMethod');
    } catch (error) {
      console.error('Ошибка соединения с сервером:', error);
      setErrors({ ...errors, login: t('Сервер недоступен') });
    }
  };

  const requestMfaCode = async (method: string) => {
    if (!tempAuthToken) return;
    setIsRequestingMfaCode(true);
    setMfaError('');
    try {
      const endpoint =
        method === 'backup'
          ? 'http://localhost:5000/api/auth/2fa/request'
          : 'http://localhost:5000/api/auth/2fa/request';
      const response = await fetch(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tempAuthToken}`,
          },
          body: JSON.stringify({ method }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t('Не удалось отправить код'));
      }
      return data;
    } catch (error) {
      setMfaError((error as Error).message || t('Не удалось отправить код'));
    } finally {
      setIsRequestingMfaCode(false);
    }
  };

  const verifyMfaCode = async () => {
    if (!tempAuthToken || !selectedMethod) return;
    setMfaError('');

    const body: any = { method: selectedMethod };
    if (selectedMethod === 'backup') {
      body.code = backupCode.trim();
    } else {
      body.code = mfaCode.trim();
    }

    try {
      const url =
        selectedMethod === 'backup'
          ? 'http://localhost:5000/api/auth/2fa/backup-code/verify'
          : selectedMethod === 'totp'
            ? 'http://localhost:5000/api/auth/2fa/verify-totp'
            : 'http://localhost:5000/api/auth/2fa/verify-sms';

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tempAuthToken}`,
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setMfaError(data.error || t('Неверный код'));
        return;
      }

      localStorage.setItem('authToken', tempAuthToken);
      await fetchUser(tempAuthToken);
      navigate('/app');
    } catch (error) {
      console.error('Ошибка проверки 2FA:', error);
      setMfaError(t('Сервер недоступен'));
    }
  };

  const resetLoginFlow = () => {
    setAuthStage('credentials');
    setTempAuthToken(null);
    setAvailableMethods([]);
    setPreferredMethod(null);
    setSelectedMethod(null);
    setMfaCode('');
    setMfaError('');
    setBackupCodeError('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto">
      <div className="flex-1 px-6 pt-12">
        <div className="mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-blue-700" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('Вход')}</h1>
          <p className="text-gray-600">{t('Рады видеть вас снова!')}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5" noValidate>
          {authStage === 'credentials' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('Email или телефон')}
                </label>
                <input
                  type="text"
                  value={login}
                  onChange={(e) => {
                    setLogin(e.target.value);
                    if (errors.login) setErrors({ ...errors, login: '' });
                  }}
                  className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 ${
                    errors.login
                      ? 'border-red-500 focus:ring-red-200 bg-red-50'
                      : 'border-gray-300 focus:ring-blue-700 focus:border-transparent'
                  }`}
                  placeholder="example@mail.com или 7771234567"
                />
                {errors.login && (
                  <p className="text-red-500 text-xs mt-1.5 ml-1">
                    {errors.login}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('Пароль')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password)
                        setErrors({ ...errors, password: '' });
                    }}
                    className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-red-500 focus:ring-red-200 bg-red-50'
                        : 'border-gray-300 focus:ring-blue-700 focus:border-transparent'
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1.5 ml-1">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex justify-between items-center gap-2">
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-700 hover:underline"
                >
                  {t('Забыли пароль?')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setUseBackupCode((prev) => !prev);
                    setBackupCode('');
                    setBackupCodeError('');
                  }}
                  className="text-sm text-gray-700 hover:text-blue-700 transition-colors"
                >
                  {useBackupCode
                    ? t('Обычный вход')
                    : t('Использовать резервный код')}
                </button>
              </div>

              {useBackupCode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Резервный код')}
                  </label>
                  <input
                    type="text"
                    value={backupCode}
                    onChange={(e) => {
                      setBackupCode(e.target.value);
                      if (backupCodeError) setBackupCodeError('');
                    }}
                    className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 ${
                      backupCodeError
                        ? 'border-red-500 focus:ring-red-200 bg-red-50'
                        : 'border-gray-300 focus:ring-blue-700 focus:border-transparent'
                    }`}
                    placeholder="XXXX-XXXX"
                  />
                  {backupCodeError && (
                    <p className="text-red-500 text-xs mt-1.5 ml-1">
                      {backupCodeError}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-700 text-white py-4 rounded-xl font-semibold hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98]"
              >
                {t('Войти')}
              </button>
            </>
          )}

          {authStage === 'chooseMethod' && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-sm text-gray-600 mb-3">
                  {t('Выберите метод для входа')}
                </p>
                {availableMethods.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={async () => {
                      setSelectedMethod(method);
                      setAuthStage('challenge');
                      if (method !== 'backup') {
                        await requestMfaCode(method);
                      }
                    }}
                    className="w-full text-left px-4 py-3 mb-3 rounded-2xl border border-gray-200 bg-white hover:border-blue-400"
                  >
                    <span className="font-semibold">
                      {method === 'sms'
                        ? t('SMS-код')
                        : method === 'totp'
                          ? t('TOTP / Authenticator')
                          : t('Резервные коды')}
                    </span>
                    {preferredMethod === method && (
                      <span className="text-xs text-blue-600 ml-2">
                        {t('Предпочтительный')}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={resetLoginFlow}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                {t('Вернуться к логину')}
              </button>
            </div>
          )}

          {authStage === 'challenge' && selectedMethod && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
                <p className="font-semibold text-gray-900 mb-2">
                  {selectedMethod === 'sms'
                    ? t('Введите SMS-код')
                    : selectedMethod === 'totp'
                      ? t('Введите код из Authenticator')
                      : t('Введите резервный код')}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedMethod === 'backup'
                    ? t('Используйте один из действующих резервных кодов')
                    : t('Мы отправили код на ваш активный метод 2FA')}
                </p>
              </div>

              {selectedMethod !== 'backup' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Код подтверждения')}
                  </label>
                  <input
                    type="text"
                    value={mfaCode}
                    onChange={(e) => {
                      setMfaCode(e.target.value);
                      if (mfaError) setMfaError('');
                    }}
                    className="w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-700"
                    placeholder="123456"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Резервный код')}
                  </label>
                  <input
                    type="text"
                    value={backupCode}
                    onChange={(e) => {
                      setBackupCode(e.target.value);
                      if (backupCodeError) setBackupCodeError('');
                    }}
                    className="w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-700"
                    placeholder="XXXX-XXXX"
                  />
                </div>
              )}

              {(mfaError || backupCodeError) && (
                <p className="text-red-500 text-xs">
                  {mfaError || backupCodeError}
                </p>
              )}

              <button
                type="button"
                onClick={verifyMfaCode}
                className="w-full bg-blue-700 text-white py-4 rounded-xl font-semibold hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98]"
              >
                {t('Подтвердить')}
              </button>
              {selectedMethod !== 'backup' && (
                <button
                  type="button"
                  onClick={() => requestMfaCode(selectedMethod)}
                  disabled={isRequestingMfaCode}
                  className="w-full py-4 bg-white text-gray-700 rounded-xl border border-gray-200 font-semibold hover:bg-gray-50 transition-colors"
                >
                  {isRequestingMfaCode
                    ? t('Отправка...')
                    : t('Отправить код снова')}
                </button>
              )}

              {availableMethods.length > 1 && (
                <button
                  type="button"
                  onClick={() => setAuthStage('chooseMethod')}
                  className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  {t('Выбрать другой метод')}
                </button>
              )}
            </div>
          )}
        </form>

        <div className="mt-8 text-center">
          <span className="text-gray-600">{t('Нет аккаунта?')} </span>
          <Link
            to="/register"
            className="text-blue-700 font-semibold hover:underline"
          >
            {t('Зарегистрироваться')}
          </Link>
        </div>

        <div className="mt-8 mb-4 flex items-center justify-center gap-2 text-sm text-gray-500">
          <Shield className="w-4 h-4 text-blue-700" />
          <span>{t('Защищенный вход')}</span>
        </div>
      </div>
    </div>
  );
}
