import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Shield, Eye, EyeOff, Fingerprint } from "lucide-react";
import { useAppContext } from "../../context/AppContext";

export function LoginScreen() {
  const { lang, translate, fetchUser } = useAppContext();
  const t = (text: string) => translate(text, lang);
  
  // Используем login вместо phone, чтобы принимать и email, и телефон
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ login: "", password: "" });

  const navigate = useNavigate();

  const validate = () => {
    let valid = true;
    let newErrors = { login: "", password: "" };

    if (!login) {
      newErrors.login = t("Введите Email или телефон");
      valid = false;
    }

    if (!password) {
      newErrors.password = t("Введите пароль");
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = t("Пароль должен быть не менее 6 символов");
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();

    if (validate()) {
      try {
        const response = await fetch("http://localhost:5000/api/auth/login", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json" 
          },
          // Передаем deviceName в теле запроса
          body: JSON.stringify({ 
            login, 
            password, 
            deviceName: navigator.userAgent // Добавляем данные об устройстве
          }),
        });

        const data = await response.json();

        if (response.ok) {
          console.log("Успешный вход, токен получен:", data.token);
          const token = data.token ?? data.authToken;

          if (!token) {
            setErrors({ ...errors, password: "Сервер не вернул токен" });
            return;
          }

          localStorage.setItem("authToken", token);
          await fetchUser(token);
          navigate("/app");
        } else {
          setErrors({ ...errors, password: data.message || "Ошибка входа" });
        }
      } catch (error) {
        console.error("Ошибка соединения с сервером:", error);
        setErrors({ ...errors, login: "Сервер недоступен" });
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto">
      <div className="flex-1 px-6 pt-12">
        <div className="mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-blue-700" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("Вход")}</h1>
          <p className="text-gray-600">{t("Рады видеть вас снова!")}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("Email или телефон")}
            </label>
            <input
              type="text"
              value={login}
              onChange={(e) => {
                setLogin(e.target.value);
                if (errors.login) setErrors({ ...errors, login: "" });
              }}
              className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 ${
                errors.login
                  ? "border-red-500 focus:ring-red-200 bg-red-50"
                  : "border-gray-300 focus:ring-blue-700 focus:border-transparent"
              }`}
              placeholder="example@mail.com или 7771234567"
            />
            {errors.login && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.login}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("Пароль")}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: "" });
                }}
                className={`w-full px-4 py-3 border rounded-xl transition-all focus:outline-none focus:ring-2 ${
                  errors.password
                    ? "border-red-500 focus:ring-red-200 bg-red-50"
                    : "border-gray-300 focus:ring-blue-700 focus:border-transparent"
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
            {errors.password && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.password}</p>}
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-blue-700 hover:underline">
              {t("Забыли пароль?")}
            </Link>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-4 rounded-xl font-semibold hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98]"
          >
            {t("Войти")}
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">{t("или")}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/app")}
            className="w-full border-2 border-gray-300 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Fingerprint className="w-5 h-5" />
            Face ID / Touch ID
          </button>
        </form>

        <div className="mt-8 text-center">
          <span className="text-gray-600">{t("Нет аккаунта?")} </span>
          <Link to="/register" className="text-blue-700 font-semibold hover:underline">
            {t("Зарегистрироваться")}
          </Link>
        </div>

        <div className="mt-8 mb-4 flex items-center justify-center gap-2 text-sm text-gray-500">
          <Shield className="w-4 h-4 text-blue-700" />
          <span>{t("Защищенный вход")}</span>
        </div>
      </div>
    </div>
  );
}
