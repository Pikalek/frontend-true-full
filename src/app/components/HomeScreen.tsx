import { useState, useEffect, type MouseEvent } from "react";
import { Link } from "react-router";
import { Search, Star, Shield, Map, Heart } from "lucide-react";
import { categories, providers } from "../data/mockData";
import { useAppContext } from "../../context/AppContext";

const iconComponents: Record<string, any> = {
  Wrench: () => "🔧",
  Sparkles: () => "✨",
  Truck: () => "🚚",
  Laptop: () => "💻",
  MessageSquare: () => "💬",
  Home: () => "🏠",
};

export function HomeScreen() {
  const { lang, translate } = useAppContext();
  const t = (text: string) => translate(text, lang);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : ["1", "2", "3"];
  });

  const getTrustLabel = (score: number) => {
    if (score >= 85) return { text: t("Надёжный"), tone: "text-green-700 bg-green-50" };
    if (score >= 70) return { text: t("Нормальный"), tone: "text-blue-700 bg-blue-50" };
    if (score >= 55) return { text: t("Требует внимания"), tone: "text-yellow-700 bg-yellow-50" };
    return { text: t("Высокий риск"), tone: "text-red-700 bg-red-50" };
  };

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (e: MouseEvent, id: string) => {
    e.preventDefault();
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(favId => favId !== id) : [...prev, id]
    );
  };

  const filteredProviders = providers.filter((provider) => {
    const matchesSearch =
      provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || provider.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    const scoreA = a.trustScore ?? 0;
    const scoreB = b.trustScore ?? 0;

    if (scoreB !== scoreA) return scoreB - scoreA;
    if ((b.rating ?? 0) !== (a.rating ?? 0)) return (b.rating ?? 0) - (a.rating ?? 0);
    return (b.ordersCompleted ?? 0) - (a.ordersCompleted ?? 0);
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pb-20">
      {/* Header */}
      <div className="bg-blue-700 dark:bg-blue-900 px-6 pt-12 pb-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">SafeService</h1>
          <Link
            to="/app/providers-map"
            className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <Map className="w-5 h-5 text-white" />
          </Link>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Поиск услуг...")}
            className="w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="px-6 py-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t("Категории")}</h2>
        <div className="grid grid-cols-3 gap-3">
          {categories.map((category) => {
            const Icon = iconComponents[category.icon];
            const isSelected = selectedCategory === category.name;

            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(isSelected ? null : category.name)}
                className={`p-4 rounded-2xl shadow-sm transition-all active:scale-90 ${
                  isSelected
                    ? "bg-blue-700 text-white"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-md"
                }`}
              >
                <div className="text-2xl mb-2">{Icon()}</div>
                <p className="text-xs font-medium">{t(category.name)}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Popular Services */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {selectedCategory ? t(selectedCategory) : t("Популярные")}
          </h2>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-sm text-blue-700 dark:text-blue-400"
            >
              {t("Сбросить")}
            </button>
          )}
        </div>

        <div className="space-y-4">
          {filteredProviders.map((provider) => (
            <Link
              key={provider.id}
              to={`/provider/${provider.id}`}
              className="block bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-all p-4 relative"
            >
              <div className="flex gap-4">
                <img
                  src={provider.photo}
                  alt={provider.name}
                  className="w-20 h-20 rounded-xl object-cover"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate pr-6">
                      {provider.name}
                    </h3>

                    <button
                      onClick={(e) => toggleFavorite(e, provider.id)}
                      className="absolute top-4 right-4 p-1 z-10 transition-transform active:scale-125"
                    >
                      <Heart
                        className={`w-5 h-5 transition-colors ${
                          favorites.includes(provider.id)
                            ? "fill-red-500 text-red-500"
                            : "text-gray-300 dark:text-gray-600"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{t(provider.category)}</p>

                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold dark:text-gray-200">{provider.rating}</span>
                    </div>
                    <span className="text-gray-500">
                      {provider.ordersCompleted} {t("заказов")}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-blue-700 dark:text-blue-400 font-bold text-sm">
                      {lang === 'kk' || lang === 'kz'
                        ? `${provider.priceSettings.type === 'hour' ? 'сағатына' : 'тапсырысқа'} ${provider.priceSettings.amount} ₸ бастап`
                        : `от ${provider.priceSettings.amount} ₸/${provider.priceSettings.type === 'hour' ? 'час' : 'заказ'}`
                      }
                    </span>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {provider.trustScore}%
                      </span>
                    </div>
                  </div>
                  <div className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${getTrustLabel(provider.trustScore).tone}`}>
                    {getTrustLabel(provider.trustScore).text}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
