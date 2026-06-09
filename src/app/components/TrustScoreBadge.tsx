import { Shield, CheckCircle2, Phone, Mail, FileCheck } from 'lucide-react';
import { Provider } from '../data/mockData';
import { Progress } from './ui/progress';
import { useApp } from '../../context/AppContext';

interface TrustScoreBadgeProps {
  provider: Provider;
  detailed?: boolean;
}

export function TrustScoreBadge({ provider, detailed = false }: TrustScoreBadgeProps) {
  const { t } = useApp();

  const computedTrustScore = (() => {
    const ratingScore = Math.max(0, Math.min(10, (provider.rating / 5) * 10));
    const ordersScore = Math.max(0, Math.min(20, (provider.ordersCompleted / 300) * 20));
    const verificationScore = [
      provider.phoneVerified,
      provider.emailVerified,
      provider.documentsVerified,
      provider.profileConfirmed,
      provider.guaranteedSafe,
      provider.verified,
    ].filter(Boolean).length * (50 / 6);

    const raw = ratingScore + ordersScore + verificationScore;

    return Math.max(0, Math.min(100, Math.round(raw)));
  })();

  const trustHighlights = [
    {
      label: t('Телефон подтвержден'),
      ok: provider.phoneVerified,
    },
    {
      label: t('Email подтвержден'),
      ok: provider.emailVerified,
    },
    {
      label: t('Документы проверены'),
      ok: provider.documentsVerified,
    },
    {
      label: t('Профиль подтвержден'),
      ok: provider.profileConfirmed,
    },
    {
      label: t('Безопасная сделка доступна'),
      ok: provider.guaranteedSafe,
    },
    {
      label: t('50+ заказов'),
      ok: provider.ordersCompleted >= 50,
    },
  ];

  const getTrustLevelFromScore = (score: number): Provider['trustLevel'] => {
    if (score >= 90) return 'Verified Pro';
    if (score >= 80) return 'Gold';
    if (score >= 65) return 'Silver';
    return 'Bronze';
  };

  const computedTrustLevel = getTrustLevelFromScore(computedTrustScore);

  const getTrustLevelColor = (level: string) => {
    switch (level) {
      case 'Verified Pro':
        return 'bg-purple-100 text-purple-700';
      case 'Gold':
        return 'bg-yellow-100 text-yellow-700';
      case 'Silver':
        return 'bg-gray-100 text-gray-700';
      case 'Bronze':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getTrustLevelIcon = (level: string) => {
    switch (level) {
      case 'Verified Pro':
        return '👑';
      case 'Gold':
        return '🥇';
      case 'Silver':
        return '🥈';
      case 'Bronze':
        return '🥉';
      default:
        return '🎖️';
    }
  };

  if (!detailed) {
    return (
      <div className="flex items-center gap-2">
        <div className={`px-2 py-1 rounded-lg text-xs font-medium ${getTrustLevelColor(computedTrustLevel)}`}>
          <span className="mr-1">{getTrustLevelIcon(computedTrustLevel)}</span>
          {t(computedTrustLevel)}
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Shield className="w-4 h-4 text-blue-600" />
          <span className="font-semibold">{computedTrustScore}%</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">{t('Trust Score')}</h3>
        <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${getTrustLevelColor(computedTrustLevel)}`}>
          <span className="mr-1">{getTrustLevelIcon(computedTrustLevel)}</span>
          {t(computedTrustLevel)}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">{computedTrustScore}%</span>
          </div>
          <span className="text-sm text-gray-500">{t('Уровень доверия')}</span>
        </div>
        <Progress value={computedTrustScore} className="h-2" />
        <p className="mt-2 text-xs text-gray-500">
          {t('Счёт складывается из верификаций, безопасности и истории работы')}
        </p>
        <p className={`mt-2 text-xs font-semibold ${computedTrustScore >= 80 ? 'text-green-700' : computedTrustScore >= 65 ? 'text-yellow-700' : 'text-red-700'}`}>
          {computedTrustScore >= 80
            ? t('Профиль выглядит надёжным')
            : computedTrustScore >= 65
              ? t('Нужен дополнительный сигнал доверия')
              : t('Профиль требует внимания')}
        </p>
      </div>

      <div className="space-y-3 pt-3 border-t">
        <div className="grid grid-cols-2 gap-2">
          {trustHighlights.map((item) => (
            <div
              key={item.label}
              className={`rounded-xl px-3 py-2 text-xs font-medium ${
                item.ok ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'
              }`}
            >
              {item.label}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {provider.phoneVerified ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
          )}
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-gray-400" />
            <span className={provider.phoneVerified ? 'text-gray-700' : 'text-gray-400'}>
              {t('Подтвержден телефон')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {provider.emailVerified ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
          )}
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className={provider.emailVerified ? 'text-gray-700' : 'text-gray-400'}>
              {t('Подтвержден email')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {provider.documentsVerified ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
          )}
          <div className="flex items-center gap-2 text-sm">
            <FileCheck className="w-4 h-4 text-gray-400" />
            <span className={provider.documentsVerified ? 'text-gray-700' : 'text-gray-400'}>
              {t('Подтверждены документы')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {provider.ordersCompleted >= 50 ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className={provider.ordersCompleted >= 50 ? 'text-gray-700' : 'text-gray-400'}>
              {t('Более 50 выполненных заказов')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
