import { useState, useContext } from 'react';
import { useCart } from '../../context/CartContext';
import { NotificationsContext } from '../../context/NotificationsContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';
import Swal from 'sweetalert2';

export default function BtnAddToCart({
  sku,
  product,
  selectedOptions = {},
  quantity = 1,
  disabled = false,
  onAddedToCart
}) {
  const { addToCart, fetchCart, loading } = useCart();
  const [added, setAdded] = useState(false);
  const { language } = useLanguage();
  const isConfigurable = product?.type_id === 'configurable';
  const requiredOptions = product?.configurable_options?.length || 0;
  const selectedCount = Object.keys(selectedOptions).length;
  const isDisabled =
    loading ||
    disabled ||
    (isConfigurable && selectedCount < requiredOptions);
  const notifications = useContext(NotificationsContext);

  const handleAdd = async () => {
    if (isDisabled) return;
    if (isConfigurable && selectedCount < requiredOptions) {
      await Swal.fire({
        icon: 'warning',
        title: getTranslated('select_options_title', language),
        text: getTranslated('select_options_text', language),
        confirmButtonText: getTranslated('ok', language),
      });
      return;
    }
    if (isConfigurable && selectedCount > 0) {
      const variant = product.variants?.find(v =>
        Object.entries(selectedOptions).every(
          ([code, value]) =>
            v.attributes.some(attr => attr.code === code && attr.value_index === Number(value))
        )
      );
      const simpleSku = variant?.product?.sku;
      if (!simpleSku) {
        await Swal.fire({
          icon: 'warning',
          title: getTranslated('select_options_title', language),
          text: getTranslated('select_options_text', language),
          confirmButtonText: getTranslated('ok', language),
        });
        return;
      }
      await addToCart(product.sku, simpleSku, quantity);
    } else if (product?.type_id === 'simple' && sku) {
      await addToCart(sku, sku, quantity);
    } else {
      await Swal.fire({
        icon: 'warning',
        title: getTranslated('select_options_title', language),
        text: getTranslated('select_options_text', language),
        confirmButtonText: getTranslated('ok', language),
      });
      return;
    }
    await fetchCart();
    setAdded(true);
    if (onAddedToCart) {
      onAddedToCart();
      notifications.createNotification('success', getTranslated('added_to_cart_success', language));
    }
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      className={`mt-2 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={handleAdd}
      disabled={isDisabled}
    >
      {added ? getTranslated('added', language) : getTranslated('add_to_cart', language)}
    </button>
  );
}