import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

const PROMOS = [
  {
    id: 'promo-20off-200',
    label: '20% OFF Every $200-plus purchase!*',
    threshold: 200,
    missingMessage: (missing, language) =>
      getTranslated('promo_20off_missing', language, { missing: missing.toFixed(2) }),
    appliedMessage: 'promo_20off_applied',
    maxMissing: 50,
    priority: 1,
    type: 'subtotal',
  },
  {
    id: 'promo-envio-gratis',
    label: '¡Envío gratis en compras mayores a $500!',
    threshold: 500,
    missingMessage: (missing, language) =>
      getTranslated('promo_free_shipping_missing', language, { missing: missing.toFixed(2) }),
    appliedMessage: 'promo_free_shipping_applied',
    maxMissing: 100,
    priority: 2,
    type: 'total',
  },
];

export default function CartPromoAlert({ subtotal, total, discountApplied, appliedPromos = [] }) {
  const { language } = useLanguage();
  const sortedPromos = PROMOS.sort((a, b) => a.priority - b.priority);

  for (const promo of sortedPromos) {
    const value = promo.type === 'subtotal' ? subtotal : total;

    if (promo.type === 'total' && value >= promo.threshold && (promo.id === 'promo-envio-gratis' && discountApplied)) {
        return (
            <div
                className="bg-green-100 border-l-4 border-green-500 text-green-800 p-2 mb-2 rounded text-center font-semibold"
                dangerouslySetInnerHTML={{ __html: getTranslated(promo.appliedMessage, language) }}
            />
        )
      continue;
    }

    if (value >= promo.threshold) continue;
    const missing = promo.threshold - value;

    if (missing > 0 && missing <= promo.maxMissing) {
      return (
        <div
          className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-2 mb-2 rounded text-center font-semibold"
          dangerouslySetInnerHTML={{ __html: promo.missingMessage(missing, language) }}
        />
      );
    }
  }

  return null;
}