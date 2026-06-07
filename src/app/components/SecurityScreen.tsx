import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Monitor, Smartphone, Laptop } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SecurityScreen() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [sessions, setSessions] = useState<any[]>([]);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(
    null,
  );

  const parseDeviceName = (ua: string) => {
    if (!ua || ua === 'Неизвестное устройство') return 'Неизвестное устройство';
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const isMac = /Mac/i.test(ua);
    const browser = ua.includes('Chrome')
      ? 'Chrome'
      : ua.includes('Firefox')
        ? 'Firefox'
        : 'Safari';
    return `${browser} ${isMobile ? 'на мобильном устройстве' : isMac ? 'на macOS' : 'на Windows'}`;
  };

  const getDeviceIcon = (ua: string) => {
    if (/Android|iPhone|iPad/i.test(ua))
      return <Smartphone className="w-6 h-6" />;
    if (/Mac/i.test(ua)) return <Laptop className="w-6 h-6" />;
    return <Monitor className="w-6 h-6" />;
  };

  const fetchSessions = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;
    try {
      const res = await fetch('http://localhost:5000/api/auth/sessions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Ошибка загрузки сессий:', err);
    }
  };

  const deleteSession = async (sessionId: string) => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    setDeletingSessionId(sessionId);
    try {
      const res = await fetch(
        `http://localhost:5000/api/auth/sessions/${sessionId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        await fetchSessions();
      } else {
        const errorText = await res.text();
        alert(`Не удалось завершить сессию: ${errorText}`);
      }
    } catch (err) {
      console.error('Ошибка удаления сессии:', err);
      alert('Ошибка удаления сессии. Попробуйте позже.');
    } finally {
      setDeletingSessionId(null);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto flex flex-col font-sans pb-10">
      <div className="bg-blue-600 p-6 pt-12 flex items-center gap-4 sticky top-0 z-40 shadow-lg">
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-white/20 rounded-full text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-black text-white uppercase tracking-wider">
          {t('Безопасность')}
        </h1>
      </div>

      <div className="p-6 space-y-6">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg">
          <Monitor className="w-8 h-8 mb-3 text-blue-200" />
          <h3 className="font-bold text-lg">{t('Активные сессии')}</h3>
          <p className="text-blue-100 text-sm opacity-80">
            {t('Управление активными устройствами и сессиями')}
          </p>
        </div>

        <section>
          <h2 className="text-[11px] font-black uppercase text-gray-400 tracking-widest mb-3 ml-2">
            {t('Активные сессии')}
          </h2>
          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {sessions.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                {t('Сессии не найдены')}
              </div>
            ) : (
              sessions.map((s: any) => (
                <div key={s.id} className="p-5 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                    {getDeviceIcon(s.deviceName)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-[15px]">
                      {parseDeviceName(s.deviceName)}
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      {s.isCurrent ? t('Это устройство') : t('Активная сессия')}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteSession(s.id)}
                    disabled={s.isCurrent || deletingSessionId === s.id}
                    className="text-xs font-bold uppercase px-4 py-2 rounded-2xl bg-red-50 text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {s.isCurrent
                      ? t('Текущая')
                      : deletingSessionId === s.id
                        ? t('Завершение...')
                        : t('Завершить')}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
