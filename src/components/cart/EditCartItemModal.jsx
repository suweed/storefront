import { useState } from 'react';
import ConfigurableProductOptions from './ConfigurableProductOptions';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function EditCartItemModal({ open, onClose, item, configurable, onSave }) {
  const { language } = useLanguage();
  const [selectedOptions, setSelectedOptions] = useState(() => {
    if (!configurable) return {};
    const variant = configurable.variants?.find(v => v.product.sku === item.product.sku);
    const opts = {};
    variant?.attributes?.forEach(attr => {
      opts[attr.code] = attr.value_index;
    });
    return opts;
  });
  const [quantity, setQuantity] = useState(item.quantity);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded shadow-lg p-6 min-w-[320px] max-w-[95vw]">
        <h2 className="text-lg font-bold mb-4">{getTranslated("edit_item", language)}</h2>
        <ConfigurableProductOptions
          product={configurable}
          inline={true}
          selectedOptions={selectedOptions}
          setSelectedOptions={setSelectedOptions}
          quantity={quantity}
          setQuantity={setQuantity}
        />
        <div className="flex gap-2 mt-4">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded"
            onClick={() => onSave(selectedOptions, quantity)}
          >
            {getTranslated("save", language)}
          </button>
          <button
            className="bg-gray-300 text-gray-800 px-4 py-2 rounded"
            onClick={onClose}
          >
            {getTranslated("cancel", language)}
          </button>
        </div>
      </div>
    </div>
  );
}