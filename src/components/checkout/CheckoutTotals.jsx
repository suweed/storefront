import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function CheckoutTotals({ subtotal, shipping, total, discount, discountLabel }) {
  const { language } = useLanguage();

  return (
    <div className="mb-4">
      <div className="flex justify-between">
        <span>{getTranslated('subtotal', language)}:</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>
      {discount > 0 && (
        <div>
          <div className="flex justify-between items-center">
            <span className="font-semibold text-base text-green-700">{getTranslated('discount', language)}:</span>
            <span className="font-semibold text-base text-green-700">
              -${discount.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-gray-600">
              {discountLabel}
            </span>
          </div>
        </div>
      )}
      <div className="flex justify-between">
        <span>{getTranslated('shipping', language)}:</span>
        <span>${shipping.toFixed(2)}</span>
      </div>
      <div className="flex justify-between font-bold">
        <span>{getTranslated('total', language)}:</span>
        <span>${total.toFixed(2)}</span>
      </div>
    </div>
  );
}