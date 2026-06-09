import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Star, CheckCircle2, Heart } from "lucide-react";
import { providers } from "../data/mockData";
import { useAppContext } from "../../context/AppContext";

export function FavoritesScreen() {
  const { lang, translate } = useAppContext();
  const t = (text: string) => translate(text, lang);

  const getTrustLabel = (score: number) => {
    if (score >= 85) return { text: t("Надёжный"), tone: "text-green-700 bg-green-50" };
    if (score >= 70) return { text: t("Нормальный"), tone: "text-blue-700 bg-blue-50" };
    if (score >= 55) return { text: t("Требует внимания"), tone: "text-yellow-700 bg-yellow-50" };
    return { text: t("Высокий риск"), tone: "text-red-700 bg-red-50" };
  };

  // Инициализируем массив ID избранных мастеров из localStorage
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : ["1", "2", "3"];
  });

  // Следим за изменениями списка и сохраняем обновленный массив в память
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  // Удаление мастера из избранного при клике на сердечко
  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => prev.filter(favId => favId !== id));
  };

  // Фильтруем мастеров, оставляя только тех, чьи ID есть в списке избранного
  const favoriteProviders = providers
    .filter((p) => favoriteIds.includes(p.id))
    .sort((a, b) => {
      const scoreA = a.trustScore ?? 0;
      const scoreB = b.trustScore ?? 0;

      if (scoreB !== scoreA) return scoreB - scoreA;
      if ((b.rating ?? 0) !== (a.rating ?? 0)) return (b.rating ?? 0) - (a.rating ?? 0);
      return (b.ordersCompleted ?? 0) - (a.ordersCompleted ?? 0);
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">{t("Избранное")}</h1>
        <p className="text-sm text-gray-600 mt-2">
          {favoriteProviders.length} {t("исполнителей")}
        </p>
      </div>

      {/* Favorites List */}
      <div className="px-6 py-6 space-y-4 pb-20">
        {favoriteProviders.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">{t("Нет избранных исполнителей")}</p>
            <Link
              to="/app"
              className="inline-block mt-4 text-blue-700 font-semibold hover:underline"
            >
              {t("Найти исполнителей")}
            </Link>
          </div>
        ) : (
          favoriteProviders.map((provider) => (
            <div
              key={provider.id}
              className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100 transition-all active:scale-[0.98]"
            >
              <div className="flex gap-4 mb-4">
                <img
                  src={provider.photo}
                  alt={provider.name}
                  className="w-20 h-20 rounded-xl object-cover"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">{provider.name}</h3>
                    <button
                      onClick={() => toggleFavorite(provider.id)}
                      className="text-red-500 p-1 hover:bg-red-50 rounded-full transition-colors active:scale-125"
                    >
                      <Heart className="w-5 h-5 fill-current" />
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-2">{t(provider.category)}</p>

                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{provider.rating}</span>
                      <span className="text-gray-500">({provider.reviewsCount})</span>
                    </div>
                    <span className="text-gray-500">
                      {provider.ordersCompleted} {t("заказов")}
                    </span>
                  </div>
                  <div className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${getTrustLabel(provider.trustScore).tone}`}>
                    {getTrustLabel(provider.trustScore).text}
                  </div>
                </div>
              </div>

              {provider.verified && (
                <div className="mb-3 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-xs text-green-600 font-medium bg-green-50 w-fit px-2 py-1 rounded-lg">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t("Проверенный исполнитель")}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Link
                  to={`/provider/${provider.id}`}
                  className="flex-1 py-2.5 px-4 text-center text-blue-700 border-2 border-blue-700 rounded-xl font-bold hover:bg-blue-50 transition-all active:scale-95"
                >
                  {t("Профиль")}
                </Link>
                <Link
                  to={`/order/${provider.id}`}
                  className="flex-1 py-2.5 px-4 text-center bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all shadow-md shadow-blue-100 active:scale-95"
                >
                  {t("Заказать")}
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
