import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Shield,
  Users,
  ClipboardList,
  AlertTriangle,
  ArrowLeft,
  Search,
  Filter,
  X,
  UserRound,
  CalendarDays,
  Phone,
  Mail,
  BadgeCheck,
  BookOpen,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

type AdminUser = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  role: string;
  createdAt: string;
  isDocumentsVerified: boolean;
  isSmsEnabled: boolean;
  isOtpEnabled: boolean;
  twoFactorEnabled: boolean;
};

type AdminOrder = {
  id: string;
  status: string;
  amount: string | number;
  createdAt: string;
  client?: { id: string; fullName: string; phone: string } | null;
  provider?: { id: string; fullName: string; phone: string } | null;
};

type AdminAuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  meta?: Record<string, unknown> | null;
  createdAt: string;
  actor?: { id: string; fullName: string; phone: string; role: string } | null;
};

export function AdminScreen() {
  const navigate = useNavigate();
  const { user, t } = useAppContext();
  const [stats, setStats] = useState({ usersCount: 0, ordersCount: 0, pendingOrders: 0, disputedOrders: 0 });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [userQuery, setUserQuery] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [auditQuery, setAuditQuery] = useState('');
  const [auditFilter, setAuditFilter] = useState<'all' | 'auth' | 'order' | '2fa' | 'payment'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'client' | 'provider'>('all');
  const [twoFactorFilter, setTwoFactorFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | string>('all');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const headers = { Authorization: `Bearer ${token}` };
      const [dashRes, usersRes, ordersRes, auditRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/dashboard', { headers }),
        fetch('http://localhost:5000/api/admin/users', { headers }),
        fetch('http://localhost:5000/api/admin/orders', { headers }),
        fetch('http://localhost:5000/api/admin/audit-logs', { headers }),
      ]);

      if (dashRes.ok) setStats(await dashRes.json());
      if (usersRes.ok) setUsers((await usersRes.json()).users || []);
      if (ordersRes.ok) setOrders((await ordersRes.json()).orders || []);
      if (auditRes.ok) setAuditLogs((await auditRes.json()).logs || []);
    };

    void load();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((item) => {
        const searchText = `${item.fullName} ${item.phone} ${item.email ?? ''} ${item.role}`.toLowerCase();
        const matchesQuery = searchText.includes(userQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || item.role.toLowerCase() === roleFilter;
        const matchesTwoFactor =
          twoFactorFilter === 'all' || (twoFactorFilter === 'yes' ? item.twoFactorEnabled : !item.twoFactorEnabled);
        return matchesQuery && matchesRole && matchesTwoFactor;
      }),
    [users, userQuery, roleFilter, twoFactorFilter],
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter((item) => {
        const searchText = `${item.id} ${item.client?.fullName ?? ''} ${item.provider?.fullName ?? ''}`.toLowerCase();
        const matchesQuery = searchText.includes(orderQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        return matchesQuery && matchesStatus;
      }),
    [orders, orderQuery, statusFilter],
  );

  const filteredAuditLogs = useMemo(
    () =>
      auditLogs.filter((item) => {
        const searchText = `${item.action} ${item.entityType} ${item.entityId ?? ''} ${item.actor?.fullName ?? ''}`.toLowerCase();
        const action = item.action.toLowerCase();
        const matchesQuery = searchText.includes(auditQuery.toLowerCase());
        const matchesAuditFilter =
          auditFilter === 'all' ||
          (auditFilter === 'auth' && action.startsWith('auth.')) ||
          (auditFilter === 'order' && action.startsWith('order.')) ||
          (auditFilter === '2fa' && action.startsWith('2fa.')) ||
          (auditFilter === 'payment' && (action.startsWith('payment.') || action.includes('capture') || action.includes('refund')));
        return matchesQuery && matchesAuditFilter;
      }),
    [auditLogs, auditQuery, auditFilter],
  );

  if (user?.role !== 'admin') {
    return <div className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-600">Доступ только для администратора</div>;
  }

  const closeDrawer = () => {
    setSelectedUser(null);
    setSelectedOrder(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="bg-slate-900 px-6 pb-6 pt-12 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full bg-white/10 p-2 hover:bg-white/20">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-cyan-300" />
              <h1 className="text-2xl font-bold">Admin Console</h1>
            </div>
            <p className="text-sm text-slate-300">Просмотр пользователей, заказов, аудита и состояния системы</p>
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-4 max-w-6xl space-y-6 px-6">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Поиск по пользователям"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">Все роли</option>
                <option value="admin">Admin</option>
                <option value="client">Client</option>
                <option value="provider">Provider</option>
              </select>
            </div>
            <div>
              <select
                value={twoFactorFilter}
                onChange={(e) => setTwoFactorFilter(e.target.value as any)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">2FA: все</option>
                <option value="yes">2FA: включена</option>
                <option value="no">2FA: выключена</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {['all', 'pending', 'active', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusFilter === status ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {status === 'all' ? 'Все заказы' : status}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Пользователи', value: stats.usersCount, icon: Users },
            { label: 'Заказы', value: stats.ordersCount, icon: ClipboardList },
            { label: 'Ожидают', value: stats.pendingOrders, icon: AlertTriangle },
            { label: 'Споры', value: stats.disputedOrders, icon: Shield },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{item.label}</p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">{item.value}</p>
                  </div>
                  <Icon className="h-6 w-6 text-slate-500" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-900">Пользователи</h2>
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Поиск пользователей"
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-gray-500">
                  <tr className="border-b">
                    <th className="py-3">Имя</th>
                    <th>Роль</th>
                    <th>2FA</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => {
                        setSelectedOrder(null);
                        setSelectedUser(u);
                      }}
                      className="cursor-pointer border-b last:border-0 hover:bg-gray-50"
                    >
                      <td className="py-3 font-medium text-gray-900">{u.fullName}</td>
                      <td className="uppercase text-gray-600">{u.role}</td>
                      <td className="text-gray-600">{u.twoFactorEnabled ? 'Да' : 'Нет'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-900">Заказы</h2>
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Поиск заказов"
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => {
                    setSelectedUser(null);
                    setSelectedOrder(order);
                  }}
                  className="w-full rounded-xl border border-gray-100 p-4 text-left hover:bg-gray-50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">#{order.id.slice(0, 8)}</p>
                      <p className="text-sm text-gray-600">
                        {order.client?.fullName || '—'} → {order.provider?.fullName || '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{order.amount}</p>
                      <p className="text-sm text-gray-500">{order.status}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-gray-900">Аудит</h2>
          </div>
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={auditQuery}
                onChange={(e) => setAuditQuery(e.target.value)}
                placeholder="Поиск по аудит-событиям"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'Все события' },
                { value: 'auth', label: 'Входы / регистрация' },
                { value: 'order', label: 'Заказы' },
                { value: '2fa', label: '2FA' },
                { value: 'payment', label: 'Платежи' },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setAuditFilter(item.value as any)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    auditFilter === item.value ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-500">
                <tr className="border-b">
                  <th className="py-3">Событие</th>
                  <th>Объект</th>
                  <th>Кто</th>
                  <th>Когда</th>
                </tr>
              </thead>
              <tbody>
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} className="border-b last:border-0">
                    <td className="py-3 font-medium text-gray-900">{log.action}</td>
                    <td className="text-gray-600">
                      {log.entityType}
                      {log.entityId ? ` #${log.entityId.slice(0, 8)}` : ''}
                    </td>
                    <td className="text-gray-600">{log.actor?.fullName || 'system'}</td>
                    <td className="text-gray-600">{new Date(log.createdAt).toLocaleString('ru-RU')}</td>
                  </tr>
                ))}
                {!filteredAuditLogs.length && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-500">
                      Ничего не найдено
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {(selectedUser || selectedOrder) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-t-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedUser ? 'Профиль пользователя' : 'Детали заказа'}</h3>
                <p className="text-sm text-gray-500">
                  {selectedUser ? 'Быстрый просмотр аккаунта' : 'Быстрый просмотр заказа'}
                </p>
              </div>
              <button onClick={closeDrawer} className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200">
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedUser && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selectedUser.fullName}</p>
                      <p className="text-xs uppercase text-gray-500">{selectedUser.role}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{selectedUser.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span>{selectedUser.email || 'Email не указан'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-gray-400" />
                    <span>{selectedUser.twoFactorEnabled ? '2FA включена' : '2FA выключена'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-gray-400" />
                    <span>{new Date(selectedUser.createdAt).toLocaleString('ru-RU')}</span>
                  </div>
                </div>
              </div>
            )}

            {selectedOrder && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">Заказ</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">#{selectedOrder.id}</p>
                  <p className="mt-2 text-sm text-gray-600">Статус: {selectedOrder.status}</p>
                  <p className="text-sm text-gray-600">Сумма: {selectedOrder.amount}</p>
                </div>
                <div className="space-y-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <span>Клиент</span>
                    <span className="font-medium">{selectedOrder.client?.fullName || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Исполнитель</span>
                    <span className="font-medium">{selectedOrder.provider?.fullName || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Дата</span>
                    <span className="font-medium">{new Date(selectedOrder.createdAt).toLocaleString('ru-RU')}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
