import { createBrowserRouter } from "react-router";
import { MainLayout } from "./layouts/MainLayout";
import { SplashScreen } from "./components/SplashScreen";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { RegisterScreen } from "./components/RegisterScreen";
import { LoginScreen } from "./components/LoginScreen";
import { HomeScreen } from "./components/HomeScreen";
import { OrdersScreen } from "./components/OrdersScreen";
import { MessagesScreen } from "./components/MessagesScreen";
import { FavoritesScreen } from "./components/FavoritesScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { ProviderProfileScreen } from "./components/ProviderProfileScreen";
import { OrderServiceScreen } from "./components/OrderServiceScreen";
import { ChatScreen } from "./components/ChatScreen";
import { PaymentScreen } from "./components/PaymentScreen";
import { SecurityScreen } from "./components/SecurityScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { SecurityCenterScreen } from "./components/SecurityCenterScreen";
import { SafeDealScreen } from "./components/SafeDealScreen";
import { OrderTrackingScreen } from "./components/OrderTrackingScreen";
import { ProvidersMapScreen } from "./components/ProvidersMapScreen";
import { NotificationsScreen } from "./components/NotificationsScreen"; 
import { HelpScreen } from "./components/HelpScreen";
import { SupportChatScreen } from "./components/SupportChatScreen";
import { ForgotPasswordScreen } from "./components/ForgotPasswordScreen";
import { EditProfileScreen } from "./components/EditProfileScreen";
import { AdminScreen } from "./components/AdminScreen";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashScreen />,
  },
  {
    path: "/support-chat",
    element: <SupportChatScreen />,
  },
  {
    path: "/onboarding",
    element: <OnboardingScreen />,
  },
  {
    path: "/register",
    element: <RegisterScreen />,
  },
  {
    path: "/login",
    element: <LoginScreen />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPasswordScreen />,
  },
  {
    path: "/app",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomeScreen />,
      },
      {
        path: "orders", // Доступен по адресу /app/orders
        element: <OrdersScreen />,
      },
      {
        path: "messages",
        element: <MessagesScreen />,
      },
      {
        path: "favorites",
        element: <FavoritesScreen />,
      },
      {
        path: "profile",
        element: <ProfileScreen />,
      },
      {
        path: "providers-map",
        element: <ProvidersMapScreen />,
      },
    ],
  },
  {
    path: "/edit-profile",
    element: <EditProfileScreen />,
  },
  {
    path: "/provider/:id",
    element: <ProviderProfileScreen />,
  },
  {
    path: "/order/:id", // Изменили :providerId на :id для стабильности параметров
    element: <OrderServiceScreen />,
  },
  {
    path: "/chat/:orderId",
    element: <ChatScreen />,
  },
  {
    path: "/payment/:orderId",
    element: <PaymentScreen />,
  },
  {
    path: "/security",
    element: <SecurityScreen />,
  },
  {
    path: "/settings",
    element: <SettingsScreen />,
  },
  {
    path: "/security-center",
    element: <SecurityCenterScreen />,
  },
  {
    path: "/notifications",
    element: <NotificationsScreen />,
  },
  {
    path: "/safe-deal/:orderId",
    element: <SafeDealScreen />,
  },
  {
    path: "/help",
    element: <HelpScreen />,
  },
  {
    path: "/order-tracking/:orderId",
    element: <OrderTrackingScreen />,
  },
  {
    path: "/admin",
    element: <AdminScreen />,
  },
]);
