import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Shield, Star, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { providers } from '../data/mockData';
import { useApp } from '../../context/AppContext';

export function SafeDealScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { t, ordersList } = useApp();

  const order = ordersList.find((item) => item.id === orderId);
  const provider = order ? providers.find((item) => item.id === order.providerId) : null;

  if (!order || !provider) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        {t('Заказ не найден')}
      </div>
    );
  }

  const riskLevel = order.riskLevel || 'low';

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return { bg: 'bg-green-100', text: 'text-green-700', icon: 'text-green-600' };
      case 'medium':
        return { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: 'text-yellow-600' };
      case 'high':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: 'text-red-600' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', icon: 'text-gray-600' };
    }
  };

  const getRiskText = (level: string) => {
    switch (level) {
      case 'low':
        return t('Низкий риск');
      case 'medium':
        return t('Средний риск');
      case 'high':
        return t('Высокий риск');
      default:
        return t('Неизвестно');
    }
  };

  const colors = getRiskColor(riskLevel);

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      <div className="bg-blue-700 px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="text-white active:scale-90 transition-transform">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-white">{t('Безопасная сделка')}</h1>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{t('Безопасная сделка SafeService')}</h2>
              <p className="text-sm text-gray-600">{t('Ваши деньги в безопасности')}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-blue-600 mt-0.5" />
              <p className="text-sm text-gray-700">
                {t('Деньги резервируются системой до подтверждения выполнения работы')}
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
              <p className="text-sm text-gray-700">
                {t('Исполнитель получит оплату только после вашего подтверждения')}
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
              <p className="text-sm text-gray-700">
                {t('Гарантия возврата средств при невыполнении услуги')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">{t('Информация об исполнителе')}</h3>

          <div className="flex gap-4 mb-4">
            <img
              src={provider.photo}
              alt={provider.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900">{provider.name}</h4>
                {provider.verified && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{provider.rating}</span>
                </div>
                <span>•</span>
                <span>
                  {provider.ordersCompleted} {t('заказов')}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">{t('Trust Score')}</p>
              <p className="text-lg font-bold text-gray-900">{provider.trustScore}%</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">{t('Уровень')}</p>
              <p className="text-sm font-semibold text-gray-900">{t(provider.trustLevel)}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">{t('Документы проверены')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">{t('Профиль подтвержден')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">{t('Гарантированная безопасность')}</span>
            </div>
          </div>
        </div>

        <div className={`${colors.bg} rounded-2xl shadow-sm p-5`}>
          <div className="flex items-center gap-2 mb-4">
            {riskLevel === 'low' ? (
              <CheckCircle2 className={`w-5 h-5 ${colors.icon}`} />
            ) : (
              <AlertCircle className={`w-5 h-5 ${colors.icon}`} />
            )}
            <h3 className={`font-semibold ${colors.text}`}>{t('Анализ безопасности')}</h3>
          </div>

          <div className="bg-white rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{t('Уровень риска')}</span>
              <span className={`text-sm font-semibold ${colors.text}`}>{getRiskText(riskLevel)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{t('Рейтинг исполнителя')}</span>
              <span className="text-sm font-semibold text-gray-900">{provider.rating} / 5.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{t('Выполнено заказов')}</span>
              <span className="text-sm font-semibold text-gray-900">{provider.ordersCompleted}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{t('Отзывы')}</span>
              <span className="text-sm font-semibold text-gray-900">{provider.reviewsCount}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">{t('Детали заказа')}</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t('Услуга')}</span>
              <span className="text-sm font-medium text-gray-900">{t(order.service)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t('Дата')}</span>
              <span className="text-sm font-medium text-gray-900">{order.date}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t('Время')}</span>
              <span className="text-sm font-medium text-gray-900">{order.time}</span>
            </div>
            <div className="pt-3 border-t flex items-center justify-between">
              <span className="font-semibold text-gray-900">{t('Итого к оплате')}</span>
              <span className="text-xl font-bold text-blue-700">{order.price}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 pb-6">
          {order.paymentMethod === 'cash' && (
            <div className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold flex items-center justify-center gap-2">
              {t('Оплата наличными')}
            </div>
          )}

          {order.paymentStatus === 'hold' && order.paymentMethod !== 'cash' && (
            <button
              onClick={() => navigate(`/order-tracking/${order.id}`)}
              className="w-full py-4 bg-blue-50 text-blue-700 rounded-xl font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 active:scale-95"
            >
              <Lock className="w-5 h-5" />
              {t('Отследить')}
            </button>
          )}

          {order.status === 'pending' && order.paymentMethod !== 'cash' && order.paymentStatus !== 'hold' && (
            <button
              onClick={() => navigate(`/payment/${order.id}`)}
              className="w-full py-4 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 active:scale-95 shadow-lg shadow-blue-100"
            >
              <Lock className="w-5 h-5" />
              {t('Продолжить с защищенной оплатой')}
            </button>
          )}

          <button
            onClick={() => navigate(-1)}
            className="w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors active:scale-95"
          >
            {t('Назад')}
          </button>
        </div>
      </div>
    </div>
  );
}
