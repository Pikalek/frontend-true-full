import { useNavigate } from 'react-router';
import { ArrowLeft, Bell, CircleDot, CheckCheck, ArrowRight } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export function NotificationsScreen() {
  const navigate = useNavigate();
  const { lang, translate, notifications, markNotificationRead, markAllNotificationsRead } = useAppContext();
  const t = (text: string) => translate(text, lang);
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 pt-12 pb-4 border-b border-gray-100 flex items-center gap-4 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-gray-100 rounded-full active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">{t('Уведомления')}</h1>
      </div>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-[28px] p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-gray-900">{t('Недавние события')}</h2>
            </div>
            <button
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700"
            >
              <CheckCheck className="h-4 w-4" />
              {t('Все прочитано')}
            </button>
          </div>
          <p className="mb-3 text-xs text-gray-500">
            {t('Новых уведомлений')}: {unreadCount}
          </p>

          <div className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-500">{t('Пока нет уведомлений')}</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    item.read ? 'border-gray-100 bg-gray-50' : 'border-blue-100 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <CircleDot className={`mt-1 h-4 w-4 ${item.read ? 'text-gray-300' : 'text-blue-600'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-gray-900">{item.title}</p>
                        <span className="text-[10px] text-gray-400">
                          {new Date(item.createdAt).toLocaleTimeString('ru-RU', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{item.body}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!item.read && (
                          <button
                            onClick={() => markNotificationRead(item.id)}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-gray-700"
                          >
                            <CheckCheck className="h-4 w-4" />
                            {t('Прочитать')}
                          </button>
                        )}
                        {item.orderId && (
                          <button
                            onClick={() => navigate(`/order-tracking/${item.orderId}`)}
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
                          >
                            {t('Открыть заказ')}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
