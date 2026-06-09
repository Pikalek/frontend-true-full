import { useState, type FormEvent, type MouseEvent } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, CreditCard, Shield, Lock, CheckCircle2 } from "lucide-react";
import { useAppContext } from "../../context/AppContext";

export function PaymentScreen() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { lang, translate, ordersList, processCardPayment, processCashPayment } = useAppContext();
  const t = (text: string) => translate(text, lang);
  const order = ordersList.find((o) => o.id === orderId);

  const [cardData, setCardData] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash">(
    order?.paymentMethod === "cash" ? "cash" : "card",
  );

  if (!order) {
    return <div>{t("Заказ не найден")}</div>;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (order.paymentMethod === "cash" || order.paymentStatus === "hold") {
      navigate(`/order-tracking/${orderId}`);
      return;
    }

    if (orderId) {
      if (paymentMethod === "cash") {
        processCashPayment(orderId);
      } else {
        processCardPayment(orderId);
      }
    }
    navigate(`/order-tracking/${orderId}`);
  };

  const formatCardNumber = (value: string) => {
    return value
      .replace(/\s/g, "")
      .replace(/(\d{4})/g, "$1 ")
      .trim();
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto pb-24">
      {/* Header */}
      <div className="bg-blue-700 px-6 pt-12 pb-6">
        <button onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">{t("Оплата")}</h1>
        <div className="flex items-center gap-2 text-sm text-blue-100">
          <Shield className="w-4 h-4" />
          <span>{t("Безопасная сделка")}</span>
        </div>
      </div>

      {/* Security Info */}
      <div className="px-6 py-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{t("Защита платежа")}</h3>
              <p className="text-sm text-gray-600">{t("Деньги в безопасности")}</p>
            </div>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            {t("Средства будут заморожены и переведены исполнителю только после выполнения работы и вашего подтверждения.")}
          </p>
        </div>
      </div>

      {/* Order Summary */}
      <div className="px-6 pb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">{t("Детали заказа")}</h3>

          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
            <img
              src={order.providerPhoto}
              alt={order.providerName}
              className="w-12 h-12 rounded-xl object-cover"
            />
            <div>
              <div className="font-semibold text-gray-900">{order.providerName}</div>
              <div className="text-sm text-gray-600">{t(order.service)}</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{t("Стоимость услуги")}</span>
              <span className="font-semibold text-gray-900">{order.price}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{t("Комиссия сервиса")}</span>
              <span className="font-semibold text-gray-900">0 ₸</span>
            </div>
            <div className="pt-2 border-t border-gray-100">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-900">{t("Итого")}</span>
                <span className="text-xl font-bold text-blue-700">{order.price}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="px-6 pb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">{t("Способ оплаты")}</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("cash")}
              className={`py-3 rounded-xl font-semibold border transition-colors ${
                paymentMethod === "cash"
                  ? "bg-blue-700 text-white border-blue-700"
                  : "bg-white text-gray-700 border-gray-200"
              }`}
            >
              {t("Оплата наличными")}
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`py-3 rounded-xl font-semibold border transition-colors ${
                paymentMethod === "card"
                  ? "bg-blue-700 text-white border-blue-700"
                  : "bg-white text-gray-700 border-gray-200"
              }`}
            >
              {t("Оплата картой")}
            </button>
          </div>
          {paymentMethod === "cash" && (
            <p className="mt-3 text-sm text-gray-600">
              {t("Оплата произойдет при встрече с исполнителем. Деньги не резервируются.")}
            </p>
          )}
        </div>
      </div>

      {/* Payment Form */}
      <form onSubmit={handleSubmit} className="px-6 space-y-4">
        <div className={`${paymentMethod === "card" ? "block" : "hidden"} bg-white rounded-2xl p-4 shadow-sm`}> 
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            {t("Данные карты")}
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("Номер карты")}
              </label>
              <input
                type="text"
                value={cardData.number}
                onChange={(e) =>
                  setCardData({
                    ...cardData,
                    number: formatCardNumber(e.target.value.slice(0, 19)),
                  })
                }
                placeholder="1234 5678 9012 3456"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("Имя владельца")}
              </label>
              <input
                type="text"
                value={cardData.name}
                onChange={(e) =>
                  setCardData({ ...cardData, name: e.target.value.toUpperCase() })
                }
                placeholder="IVAN IVANOV"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("Срок действия")}
                </label>
                <input
                  type="text"
                  value={cardData.expiry}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, "");
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + "/" + value.slice(2, 4);
                    }
                    setCardData({ ...cardData, expiry: value });
                  }}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  value={cardData.cvv}
                  onChange={(e) =>
                    setCardData({
                      ...cardData,
                      cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
                    })
                  }
                  placeholder="123"
                  maxLength={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-gray-600">
            <Lock className="w-4 h-4" />
            <span>{t("Ваши данные защищены и не передаются третьим лицам")}</span>
          </div>
        </div>
      </form>

      {/* Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-md mx-auto">
        <button
          onClick={handleSubmit}
          className="w-full bg-blue-700 text-white py-4 rounded-xl font-semibold hover:bg-blue-800 transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" />
          {paymentMethod === "cash" ? t("Завершить оформление") : t("Подтвердить оплату")}
        </button>
      </div>
    </div>
  );
}
