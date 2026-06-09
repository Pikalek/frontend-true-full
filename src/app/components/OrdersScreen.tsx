import { useState } from "react";
import { Link } from "react-router";
import { Calendar, Clock, CheckCircle2, XCircle, Loader, Star, MessageSquare, X } from "lucide-react";
import { useApp } from "../../context/AppContext"; // Используем актуальный хук useApp

// ФУНКЦИЯ ДЛЯ ЗАЩИТЫ ОТ XSS: Очищает пользовательский ввод от потенциально опасного кода
const sanitizeInput = (text: string): string => {
  return text
    .replace(/</g, "&lt;")   // Превращает < в безопасную сущность
    .replace(/>/g, "&gt;")   // Превращает > в безопасную сущность
    .replace(/"/g, "&quot;") // Экранирует кавычки
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;") // Обезвреживает закрывающие слеши тегов
    .replace(/<\/?[^>]+(>|$)/g, ""); // Полностью удаляет любые структуры HTML-тегов, если они прошли
};

export function OrdersScreen() {
  // 1. ИЗВЛЕКАЕМ ОБЪЕКТ user ИЗ ГЛОБАЛЬНОГО КОНТЕКСТА ПРИЛОЖЕНИЯ
  const {
    lang,
    translate,
    t,
    reviews,
    addReview,
    ordersList,
    user,
    completeService,
    confirmEscrowPayment,
    openDispute,
    refundDispute,
    forceCaptureDispute,
  } = useApp();
  const userRole = user?.isProvider ? "PROVIDER" : "OWNER";
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");

  // Состояния для управления модальным окном отзыва
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedProviderName, setSelectedProviderName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // ИБ-СТЕМИНГ: Состояние блокировки для предотвращения повторной отправки (Rate Limiting на клиенте)
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Фильтруем заказы, которые лежат в контексте (ordersList)
  const activeOrders = (ordersList || []).filter((order) =>
    ["pending", "confirmed", "in-progress", "waiting-confirmation", "disputed"].includes(order.status)
  );
  const completedOrders = (ordersList || []).filter((order) =>
    ["completed", "cancelled"].includes(order.status) || order.paymentStatus === "refunded"
  );

  const displayedOrders = activeTab === "active" ? activeOrders : completedOrders;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-blue-100 text-blue-800";
      case "in-progress": return "bg-purple-100 text-purple-800";
      case "waiting-confirmation": return "bg-cyan-100 text-cyan-800";
      case "completed": return "bg-green-100 text-green-800";
      case "disputed": return "bg-orange-100 text-orange-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending": return t("Ожидание");
      case "confirmed": return t("Подтверждён");
      case "in-progress": return t("В работе");
      case "completed": return t("Завершён");
      case "cancelled": return t("Отменён");
      case "waiting-confirmation": return t("Ожидает подтверждения");
      case "disputed": return t("Спор открыт");
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Loader className="w-4 h-4 animate-spin" />;
      case "confirmed":
      case "completed": return <CheckCircle2 className="w-4 h-4" />;
      case "waiting-confirmation": return <CheckCircle2 className="w-4 h-4" />;
      case "cancelled": return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getPaymentLabel = (order: { paymentStatus?: string; paymentMethod?: string }) => {
    if (order.paymentMethod === "cash") return t("Оплата наличными");

    switch (order.paymentStatus) {
      case "hold": return "HOLD";
      case "captured": return "CAPTURED";
      case "refunded": return "REFUNDED";
      default: return "NO HOLD";
    }
  };

  // Открытие окна отзыва
  const handleOpenReviewModal = (orderId: string, providerName: string) => {
    setSelectedOrderId(orderId);
    setSelectedProviderName(providerName);
    setRating(5);
    setComment("");
    setIsSubmitting(false); // Сбрасываем флаг отправки при открытии нового окна
    setIsModalOpen(true);
  };

  // Сохранение отзыва в ГЛОБАЛЬНЫЙ контекст с валидацией безопасности
  const handleReviewSubmit = async () => {
    // ЗАЩИТА: Если идентификатор отсутствует или форма уже отправляется — блокируем выполнение
    if (!selectedOrderId || isSubmitting) return;

    // ИБ-ВАЛИДАЦИЯ: Ограничение максимальной длины текстового поля (Предотвращение буферного спама / DOS)
    if (comment.length > 300) {
      alert(t("Ошибка безопасности: Текст отзыва не должен превышать 300 символов."));
      return;
    }

    setIsSubmitting(true); // Активируем блокировку повторных кликов

    try {
      const currentOrder = (ordersList || []).find((o) => o.id === selectedOrderId);
      const providerId = currentOrder && 'providerId' in currentOrder ? String(currentOrder.providerId) : "3";

      // ПРИМЕНЯЕМ ЗАЩИТУ: Фильтруем и очищаем текст комментария перед сохранением от XSS
      const safeComment = sanitizeInput(comment.trim());

      // 2. ИСПРАВЛЕННАЯ ФУНКЦИЯ ОТПРАВКИ ОТЗЫВА С ИБ-ФИЛЬТРАЦИЕЙ
      await addReview({
        orderId: selectedOrderId,
        providerId: providerId,
        author: user?.name || t("Пользователь"), // Берём имя из профиля, если пусто - пишем "Пользователь"
        rating: rating,
        comment: safeComment, // Теперь сюда попадает абсолютно безопасная строка
        date: lang === "kk" ? "Жақында" : "Сегодня"
      });

      setIsModalOpen(false);
    } catch (error) {
      console.error("Review submission failed:", error);
    } finally {
      setIsSubmitting(false); // Разблокируем триггер в случае завершения или ошибки
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{t("Мои заказы")}</h1>

        {/* Tabs */}
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab("active")}
            className={`flex-1 pb-3 font-semibold transition-colors ${
              activeTab === "active"
                ? "text-blue-700 border-b-2 border-blue-700"
                : "text-gray-500"
            }`}
          >
            {t("Активные")} ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`flex-1 pb-3 font-semibold transition-colors ${
              activeTab === "completed"
                ? "text-blue-700 border-b-2 border-blue-700"
                : "text-gray-500"
            }`}
          >
            {t("История")} ({completedOrders.length})
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="px-6 py-6 space-y-4">
        {displayedOrders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {activeTab === "active" ? t("Нет активных заказов") : t("История заказов пуста")}
            </p>
          </div>
        ) : (
          displayedOrders.map((order) => {
            const existingReview = (reviews || []).find((r) => r.orderId === order.id);

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100"
              >
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={order.providerPhoto}
                    alt={order.providerName}
                    className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {order.providerName}
                        </h3>
                        <p className="text-sm text-gray-600">{t(order.service)}</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 shrink-0 ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {order.description && (
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl mb-3 line-clamp-2">
                    {order.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{order.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{order.time}</span>
                  </div>
                </div>

                <div className="mb-3 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-xs">
                  <span className="font-medium text-gray-500">Escrow</span>
                  <span className={`font-bold ${
                    order.paymentMethod === "cash"
                      ? "text-gray-700"
                      : order.paymentStatus === "hold"
                      ? "text-blue-700"
                      : order.paymentStatus === "captured"
                      ? "text-green-700"
                      : order.paymentStatus === "refunded"
                      ? "text-red-700"
                      : "text-gray-400"
                  }`}>
                    {getPaymentLabel(order)}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-base">{order.price}</span>

                  {order.status === "pending" && (
                    <span className="text-xs text-gray-400 italic">{t("Ожидайте ответа")}</span>
                  )}

                  {order.status === "pending" && order.paymentMethod === "cash" && (
                    <span className="ml-2 text-sm bg-gray-100 text-gray-700 px-4 py-2 rounded-xl font-bold">
                      {t("Оплата наличными")}
                    </span>
                  )}

                  {order.status === "pending" && order.paymentMethod !== "cash" && order.paymentStatus !== "hold" && (
                    <Link
                      to={`/payment/${order.id}`}
                      className="ml-2 text-sm bg-blue-700 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-800 transition-colors"
                    >
                      {t("Оплатить")}
                    </Link>
                  )}

                  {order.status === "pending" && order.paymentStatus === "hold" && (
                    <Link
                      to={`/order-tracking/${order.id}`}
                      className="ml-2 text-sm bg-blue-50 text-blue-700 px-4 py-2 rounded-xl font-bold hover:bg-blue-100 transition-colors"
                    >
                      {t("Отследить")}
                    </Link>
                  )}

                  {order.status === "confirmed" && (
                    <div className="flex gap-2">
                      <Link
                        to={`/order-tracking/${order.id}`}
                        className="text-sm text-blue-700 font-semibold"
                      >
                        {t("Отследить")}
                      </Link>
                      <Link
                        to={`/chat/${order.id}`}
                        className="text-sm text-blue-700 font-semibold"
                      >
                        {t("Написать")}
                      </Link>
                    </div>
                  )}


                  {order.status === "in-progress" && (order.paymentStatus === "hold" || order.paymentMethod === "cash") && (
                    <div className="ml-2 flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => completeService(order.id)}
                        className={`${userRole === "PROVIDER" ? "inline-flex" : "hidden"} text-sm bg-green-600 text-white px-3 py-2 rounded-xl font-bold hover:bg-green-700 transition-colors`}
                      >
                        {t("Работа выполнена")}
                      </button>
                      <button
                        onClick={() => openDispute(order.id)}
                        className={`${userRole === "OWNER" ? "inline-flex" : "hidden"} text-sm bg-orange-50 text-orange-700 px-3 py-2 rounded-xl font-bold hover:bg-orange-100 transition-colors`}
                      >
                        {t("Спор")}
                      </button>
                    </div>
                  )}

                  {order.status === "waiting-confirmation" && userRole === "OWNER" && (
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => confirmEscrowPayment(order.id)}
                        className="text-sm bg-blue-700 text-white px-3 py-2 rounded-xl font-bold hover:bg-blue-800 transition-colors"
                      >
                        {t("Подтвердить выполнение")}
                      </button>
                      <button
                        onClick={() => openDispute(order.id)}
                        className="text-sm bg-orange-50 text-orange-700 px-3 py-2 rounded-xl font-bold hover:bg-orange-100 transition-colors"
                      >
                        {t("Спор")}
                      </button>
                    </div>
                  )}

                  {order.status === "disputed" && order.paymentStatus === "hold" && (
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => refundDispute(order.id)}
                        className="text-sm bg-red-50 text-red-700 px-3 py-2 rounded-xl font-bold hover:bg-red-100 transition-colors"
                      >
                        Refund
                      </button>
                      <button
                        onClick={() => forceCaptureDispute(order.id)}
                        className="text-sm bg-green-50 text-green-700 px-3 py-2 rounded-xl font-bold hover:bg-green-100 transition-colors"
                      >
                        Force Capture
                      </button>
                    </div>
                  )}

                  {order.status === "completed" && (
                    existingReview ? (
                      <span className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-green-600 text-green-600" />
                        {t("Отзыв оставлен")} ({existingReview.rating}/5)
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenReviewModal(order.id, order.providerName)}
                        className="text-sm bg-blue-50 text-blue-700 px-4 py-2 rounded-xl font-bold hover:bg-blue-100 transition-colors"
                      >
                        {t("Оставить отзыв")}
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Модальное окно отзыва */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end justify-center backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 shadow-2xl pb-10">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">{t("Оцените работу")}</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="p-1 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              {t("Пожалуйста, поделитесь вашим мнением о мастере")} <span className="font-bold text-gray-900">{selectedProviderName}</span>.
            </p>

            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => !isSubmitting && setRating(star)}
                  className="p-1"
                  disabled={isSubmitting}
                >
                  <Star
                    className={`w-9 h-9 ${
                      star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="relative mb-6">
              <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t("Напишите отзыв (необязательно)...")}
                rows={3}
                maxLength={300} // НА ТИВНЫЙ ИБ-БАРЬЕР: Браузер сам не даст ввести больше 300 символов
                disabled={isSubmitting}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none disabled:opacity-60"
              />
              {/* Небольшой счетчик символов для удобства пользователя */}
              <div className="text-right text-xs text-gray-400 mt-1 px-1">
                {comment.length}/300
              </div>
            </div>

            <button
              onClick={handleReviewSubmit}
              disabled={isSubmitting}
              className={`w-full text-white font-bold py-3.5 rounded-2xl shadow-lg transition-all ${
                isSubmitting 
                  ? "bg-gray-400 shadow-none cursor-not-allowed opacity-70" 
                  : "bg-blue-600 shadow-blue-200 active:scale-95"
              }`}
            >
              {isSubmitting ? t("Отправка...") : t("Отправить отзыв")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
