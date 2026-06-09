import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { providers } from '../data/mockData';
import { Progress } from './ui/progress';
import { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

export function OrderTrackingScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const {
    lang,
    translate,
    user,
    ordersList,
    completeService,
    confirmEscrowPayment,
    openDispute,
    refundDispute,
    forceCaptureDispute,
  } = useAppContext();

  const t = (text: string) => translate(text, lang);
  const userRole = user?.isProvider ? 'PROVIDER' : 'OWNER';
  const order = ordersList.find((item) => item.id === orderId);
  const provider = order
    ? providers.find((item) => item.id === order.providerId)
    : null;

  if (!order || !provider) {
    return <div>{t('Заказ не найден')}</div>;
  }

  const trackingSteps = order.trackingSteps || [
    {
      id: '1',
      title: 'Заказ создан',
      completed: true,
      timestamp: '2026-03-11 09:30',
    },
    {
      id: '2',
      title: 'Исполнитель принял заказ',
      completed: true,
      timestamp: '2026-03-11 10:00',
    },
    {
      id: '3',
      title: 'Исполнитель в пути',
      completed: order.status !== 'pending',
    },
    {
      id: '4',
      title: 'Работа выполняется',
      completed: ['waiting-confirmation', 'completed'].includes(order.status),
    },
    {
      id: '5',
      title: 'Заказ завершен',
      completed: order.status === 'completed',
    },
  ];

  const completedSteps = trackingSteps.filter((step) => step.completed).length;
  const progress = (completedSteps / trackingSteps.length) * 100;
  const paymentHistory = order.paymentHistory || [];

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return t('Ожидает оплаты');
      case 'confirmed':
        return t('Подтвержден');
      case 'in-progress':
        return t('В процессе');
      case 'waiting-confirmation':
        return t('Ожидает подтверждения');
      case 'completed':
        return t('Завершен');
      case 'disputed':
        return t('Спор открыт');
      case 'cancelled':
        return t('Отменен');
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'in-progress':
        return 'bg-purple-100 text-purple-700';
      case 'waiting-confirmation':
        return 'bg-cyan-100 text-cyan-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'disputed':
        return 'bg-orange-100 text-orange-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getEscrowText = () => {
    if (order.paymentMethod === 'cash') {
      return t('Оплата наличными при встрече');
    }

    switch (order.paymentStatus) {
      case 'hold':
        return t('Деньги зарезервированы, списание еще не выполнено');
      case 'captured':
        return t('Деньги списаны и будут переведены исполнителю');
      case 'refunded':
        return t('Деньги возвращены клиенту');
      default:
        return t('Оплата по безопасной сделке еще не начата');
    }
  };

  const handleOpenDispute = () => {
    setIsDisputeOpen(false);
    openDispute(order.id);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-700 px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="text-white">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-white">
            {t('Отслеживание заказа')}
          </h1>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">
              {t('Заказ')} #{order.id}
            </h3>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
            >
              {getStatusText(order.status)}
            </span>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="text-gray-600">{t('Прогресс')}</span>
              <span className="font-semibold text-gray-900">
                {completedSteps} {t('из')} {trackingSteps.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">{t('Дата')}</p>
              <p className="text-sm font-semibold text-gray-900">
                {order.date}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">{t('Время')}</p>
              <p className="text-sm font-semibold text-gray-900">
                {order.time}
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-blue-50 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-blue-900">Escrow</span>
              <span className="font-bold text-blue-700">
                {order.paymentMethod === 'cash'
                  ? t('Наличные')
                  : (order.paymentStatus?.toUpperCase() ?? 'NO HOLD')}
              </span>
            </div>
            <p className="mt-1 text-xs text-blue-700">{getEscrowText()}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-5">
            {t('Этапы выполнения')}
          </h3>
          <div className="relative">
            {trackingSteps.map((step, index) => {
              const isLast = index === trackingSteps.length - 1;
              const isCompleted = step.completed;
              const isNext =
                !isCompleted && index > 0 && trackingSteps[index - 1].completed;

              return (
                <div key={step.id} className="relative pb-8 last:pb-0">
                  {!isLast && (
                    <div
                      className={`absolute left-4 top-10 w-0.5 h-full -ml-px ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                    />
                  )}

                  <div className="relative flex items-start gap-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isCompleted
                          ? 'bg-green-600'
                          : isNext
                            ? 'bg-blue-600'
                            : 'bg-gray-200'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : isNext ? (
                        <Clock className="w-4 h-4 text-white animate-pulse" />
                      ) : (
                        <div className="w-3 h-3 bg-white rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 pt-0.5">
                      <h4
                        className={`font-medium ${
                          isCompleted
                            ? 'text-gray-900'
                            : isNext
                              ? 'text-blue-700'
                              : 'text-gray-400'
                        }`}
                      >
                        {t(step.title)}
                      </h4>
                      {step.timestamp && (
                        <p className="text-sm text-gray-500 mt-1">
                          {step.timestamp}
                        </p>
                      )}
                      {isNext && (
                        <p className="text-sm text-blue-600 mt-1 font-medium">
                          {t('В процессе...')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-5">
            {t('История оплат')}
          </h3>
          <div className="space-y-3">
            {paymentHistory.length === 0 ? (
              <p className="text-sm text-gray-500">
                {t('История оплат пока пустая')}
              </p>
            ) : (
              paymentHistory.map((item: any) => (
                <div key={item.id} className="rounded-2xl bg-gray-50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(item.timestamp).toLocaleString('ru-RU')}
                      </p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] uppercase text-gray-600">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">
            {t('Исполнитель')}
          </h3>
          <div className="flex gap-4 mb-4">
            <img
              src={provider.photo}
              alt={provider.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-1">
                {provider.name}
              </h4>
              <p className="text-sm text-gray-600">{t(order.service)}</p>
              <div className="flex items-center gap-1 mt-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  {provider.distance}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="py-3 bg-blue-700 text-white rounded-xl font-medium hover:bg-blue-800 transition-colors flex items-center justify-center gap-2">
              <Phone className="w-4 h-4" />
              {t('Позвонить')}
            </button>
            <button
              onClick={() => navigate(`/chat/${order.id}`)}
              className="py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {t('Написать')}
            </button>
          </div>
        </div>

        {order.status === 'in-progress' &&
          (order.paymentStatus === 'hold' ||
            order.paymentMethod === 'cash') && (
            <div className="space-y-3 pb-6">
              {userRole === 'PROVIDER' && (
                <button
                  onClick={() => completeService(order.id)}
                  className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors"
                >
                  {t('Работа выполнена')}
                </button>
              )}
              {userRole === 'OWNER' && (
                <button
                  onClick={() => setIsDisputeOpen(true)}
                  className="w-full py-3 bg-white border border-orange-200 text-orange-700 rounded-xl font-medium hover:bg-orange-50 transition-colors"
                >
                  {t('Открыть спор')}
                </button>
              )}
            </div>
          )}

        {order.status === 'waiting-confirmation' && userRole === 'OWNER' && (
          <div className="space-y-3 pb-6">
            <button
              onClick={() => confirmEscrowPayment(order.id)}
              className="w-full py-4 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-800 transition-colors"
            >
              {t('Подтвердить выполнение')}
            </button>
            <button
              onClick={() => setIsDisputeOpen(true)}
              className="w-full py-3 bg-white border border-orange-200 text-orange-700 rounded-xl font-medium hover:bg-orange-50 transition-colors"
            >
              {t('Открыть спор')}
            </button>
          </div>
        )}

        {order.status === 'disputed' && order.paymentStatus === 'hold' && (
          <div className="space-y-3 pb-6">
            <button
              onClick={() => refundDispute(order.id)}
              className="w-full py-4 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
            >
              Refund
            </button>
            <button
              onClick={() => forceCaptureDispute(order.id)}
              className="w-full py-3 bg-white border border-green-200 text-green-700 rounded-xl font-medium hover:bg-green-50 transition-colors"
            >
              Force Capture
            </button>
          </div>
        )}
      </div>

      {isDisputeOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-t-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {t('Открыть спор?')}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {t('Это остановит обычный сценарий сделки')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDisputeOpen(false)}
                className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
              {t(
                'Спор стоит открывать только если работа не выполнена, есть конфликт по качеству или нужна помощь администратора.',
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setIsDisputeOpen(false)}
                className="rounded-xl border border-gray-200 bg-white py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                {t('Отмена')}
              </button>
              <button
                onClick={handleOpenDispute}
                className="rounded-xl bg-orange-600 py-3 font-semibold text-white hover:bg-orange-700"
              >
                {t('Открыть спор')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
