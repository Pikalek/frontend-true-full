import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { dictionary } from '../utils/dictionary';
import { orders as mockOrders } from '../app/data/mockData';

// --- ФУНКЦИЯ ЦЕНТРАЛИЗОВАННОЙ ЗАЩИТЫ ОТ XSS (Глобальный санитайзер ввода) ---
export const sanitizeInput = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/</g, '&lt;') // Нейтрализует открывающие HTML-теги <
    .replace(/>/g, '&gt;') // Нейтрализует закрывающие HTML-теги >
    .replace(/"/g, '&quot;') // Экранирует двойные кавычки, ломая атрибуты тегов
    .replace(/'/g, '&#x27;') // Экранирует одинарные кавычки
    .replace(/\//g, '&#x2F;') // Обезвреживает закрывающие слеши в потенциальных тегах вроде </script>
    .replace(/<\/?[^>]+(>|$)/g, ''); // Регулярное выражение жестко вырезает любые остаточные структуры HTML
};

interface UserData {
  name: string;
  phone: string;
  email: string;
  bio: string;
  skills: string;
  category: string;
  price: string;
  isProvider: boolean;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isDocumentsVerified: boolean;
  twoFactorEnabled?: boolean;
  twoFactorMethod?: string;
  enabledMfaMethods?: string[];
  isSmsEnabled?: boolean;
  isOtpEnabled?: boolean;
  avatarUrl?: string;
  ordersCompleted?: number;
  favoriteCount?: number;
  rating?: number;
}

export interface GlobalReview {
  orderId: string;
  providerId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface GlobalOrder {
  id: string;
  providerId: string;
  providerName: string;
  providerPhoto: string;
  service: string;
  price: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  description?: string;
}

interface AppContextType {
  lang: 'ru' | 'kk';
  setLang: (lang: 'ru' | 'kk') => void;
  isDark: boolean;
  setIsDark: (isDark: boolean) => void;
  translate: (text: string, lang: 'ru' | 'kk') => string;
  t: (text: string) => string;
  user: UserData;
  setUser: (user: UserData) => void;
  fetchUser: (token?: string) => Promise<UserData | null>;
  reviews: GlobalReview[];
  addReview: (review: GlobalReview) => void;
  ordersList: GlobalOrder[];
  completeOrder: (orderId: string) => void;
  addNewOrder: (orderData: Omit<GlobalOrder, 'id' | 'status'>) => void;

  // Экспортируем утилиту ИБ, чтобы ее можно было вызывать из любого экрана через useApp()
  sanitizeInput: (text: string) => string;
}

const translations: any = {
  ru: {
    search: 'Поиск услуг...',
    categories: 'Категории',
    login: 'Вход',
    register: 'Регистрация',
    forgotPassword: 'Забыли пароль?',
    settings: 'Настройки',
    theme: 'Темная тема',
  },
  kk: {
    search: 'Қызметтерді іздеу...',
    categories: 'Санаттар',
    login: 'Кіру',
    register: 'Тіркелу',
    forgotPassword: 'Құпия сөзді ұмыттыңыз ба?',
    settings: 'Баптаулар',
    theme: 'Қараңғы режим',
  },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultUserData: UserData = {
  name: '',
  phone: '',
  email: '',
  bio: '',
  skills: '',
  category: '',
  price: '',
  isProvider: false,
  isPhoneVerified: false,
  isEmailVerified: false,
  isDocumentsVerified: false,
  twoFactorEnabled: false,
  twoFactorMethod: undefined,
  enabledMfaMethods: [],
  isSmsEnabled: false,
  isOtpEnabled: false,
  ordersCompleted: 0,
  favoriteCount: 0,
  rating: undefined,
};

const mapApiUserToUserData = (apiUser: any): UserData => ({
  ...defaultUserData,
  name: apiUser?.name ?? apiUser?.fullName ?? '',
  phone: apiUser?.phone ?? '',
  email: apiUser?.email ?? '',
  bio: apiUser?.bio ?? '',
  skills: apiUser?.skills ?? '',
  category: apiUser?.category ?? '',
  price: apiUser?.price ?? '',
  isProvider: Boolean(apiUser?.isProvider ?? apiUser?.role === 'provider'),
  isPhoneVerified: Boolean(apiUser?.isPhoneVerified),
  isEmailVerified: Boolean(apiUser?.isEmailVerified),
  isDocumentsVerified: Boolean(apiUser?.isDocumentsVerified),
  twoFactorEnabled: Boolean(apiUser?.twoFactorEnabled),
  twoFactorMethod: apiUser?.twoFactorMethod ?? undefined,
  enabledMfaMethods: apiUser?.enabledMfaMethods ?? [],
  avatarUrl: apiUser?.avatarUrl ?? apiUser?.avatar ?? '',
  ordersCompleted: Number(apiUser?.ordersCompleted ?? apiUser?.orders ?? 0),
  favoriteCount: Number(
    apiUser?.favoriteCount ??
      apiUser?.favoritesCount ??
      apiUser?.favoriteIds?.length ??
      0,
  ),
  rating: typeof apiUser?.rating === 'number' ? apiUser.rating : undefined,
  isSmsEnabled: Boolean(apiUser?.isSmsEnabled),
  isOtpEnabled: Boolean(apiUser?.isOtpEnabled),
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLang] = useState<'ru' | 'kk'>(() => {
    const saved = localStorage.getItem('app_lang');
    return saved === 'kk' || saved === 'ru' ? saved : 'ru';
  });

  useEffect(() => {
    localStorage.setItem('app_lang', lang);
  }, [lang]);

  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('is_dark') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('is_dark', isDark.toString());
    const authPages = ['/login', '/register', '/forgot-password'];
    const isAuthPage = authPages.some((page) =>
      window.location.pathname.includes(page),
    );

    if (isDark && !isAuthPage) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const translate = (text: string, targetLang: 'ru' | 'kk') => {
    if (targetLang === 'ru') return text;
    return (dictionary[targetLang] as any)?.[text] ?? text;
  };

  const t = (text: string): string => {
    if (translations[lang] && translations[lang][text]) {
      return translations[lang][text];
    }
    return translate(text, lang);
  };

  const [user, setInternalUser] = useState<UserData>(defaultUserData);

  // ИБ-ОБЕРТКА НАД СЕТТЕРОМ ПРОФИЛЯ: Автоматически фильтрует критические текстовые поля
  const setUser = (userData: UserData) => {
    const safeUser: UserData = {
      ...userData,
      name: sanitizeInput(userData.name).substring(0, 40), // Строгий лимит длины имени
      bio: sanitizeInput(userData.bio).substring(0, 200),
      skills: sanitizeInput(userData.skills).substring(0, 150),
      phone: userData.phone.replace(/[^0-9+() \-]/g, ''), // Разрешаем только телефонные символы
      avatarUrl: userData.avatarUrl ?? '',
    };
    setInternalUser(safeUser);
  };

  useEffect(() => {
    localStorage.removeItem('user_data');
  }, []);

  const fetchUser = useCallback(
    async (token?: string): Promise<UserData | null> => {
      const authToken = token ?? localStorage.getItem('authToken');

      if (!authToken) {
        setInternalUser(defaultUserData);
        return null;
      }

      const response = await fetch('http://localhost:5000/api/auth/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken');
        setInternalUser(defaultUserData);
        return null;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch current user');
      }

      const data = await response.json();
      const nextUser = mapApiUserToUserData(data.user ?? data);
      setUser(nextUser);
      return nextUser;
    },
    [],
  );

  useEffect(() => {
    void fetchUser();
  }, [fetchUser]);

  const [reviews, setReviews] = useState<GlobalReview[]>(() => {
    const saved = localStorage.getItem('app_global_reviews');
    if (!saved) {
      const oldSaved = localStorage.getItem('submitted_reviews');
      if (oldSaved) {
        try {
          const parsed = JSON.parse(oldSaved);
          return Object.entries(parsed).map(([orderId, data]: any) => ({
            orderId,
            providerId: '3',
            author: 'Александр К.',
            rating: data.rating,
            comment: sanitizeInput(data.comment), // На всякий случай фильтруем старые моки
            date: 'Сегодня',
          }));
        } catch (e) {
          return [];
        }
      }
    }
    return saved ? JSON.parse(saved) : [];
  });

  const addReview = (newReview: GlobalReview) => {
    setReviews((prev) => {
      const updated = [newReview, ...prev];
      localStorage.setItem('app_global_reviews', JSON.stringify(updated));
      return updated;
    });
  };

  const [ordersList, setOrdersList] = useState<GlobalOrder[]>(() => {
    const saved = localStorage.getItem('app_orders_list');
    return saved ? JSON.parse(saved) : mockOrders;
  });

  const completeOrder = (orderId: string) => {
    setOrdersList((prevOrders) => {
      const updated = prevOrders.map((order) =>
        order.id === orderId
          ? { ...order, status: 'completed' as const }
          : order,
      );
      localStorage.setItem('app_orders_list', JSON.stringify(updated));
      return updated;
    });
  };

  // ИБ-ВАЛИДАЦИЯ ПРИ СОЗДАНИИ ЗАКАЗА: Защита текстового описания от вредоносных скриптов
  const addNewOrder = (orderData: Omit<GlobalOrder, 'id' | 'status'>) => {
    setOrdersList((prevOrders) => {
      const newOrder: GlobalOrder = {
        id: `dyn-order-${Date.now()}`,
        status: 'pending',
        ...orderData,
        // Очищаем описание услуги от инъекций разметки или JS-кода
        description: orderData.description
          ? sanitizeInput(orderData.description).substring(0, 300)
          : '',
      };
      const updated = [newOrder, ...prevOrders];
      localStorage.setItem('app_orders_list', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        isDark,
        setIsDark,
        translate,
        t,
        user,
        setUser,
        fetchUser,
        reviews,
        addReview,
        ordersList,
        completeOrder,
        addNewOrder,
        sanitizeInput, // Экспортируем функцию санитизации
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

export const useAppContext = useApp;
