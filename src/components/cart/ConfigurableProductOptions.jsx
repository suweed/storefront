import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function ConfigurableProductOptions({
    product,
    inline = false,
    selectedOptions,
    setSelectedOptions,
    quantity,
    setQuantity,
}) {
    const { language } = useLanguage();
    
    if (!product?.configurable_options) return null;

    const COLOR_MAP = {
        Black: '#222',
        Purple: '#800080',
        Red: '#e53935',
        Blue: '#1976d2',
        Yellow: '#ffd600',
    };

    const isDisabled = !product.configurable_options.every(
        opt => selectedOptions[opt.attribute_code] !== undefined && selectedOptions[opt.attribute_code] !== null
    );

    function renderOptions(opt) {
        return (
            <div className="flex gap-2 flex-wrap">
                {opt.attribute_code === 'color'
                    ? opt.values.map(val => (
                        <button
                            key={val.value_index}
                            type="button"
                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition
                                ${Number(selectedOptions[opt.attribute_code]) === Number(val.value_index)
                                    ? 'border-blue-600 ring-2 ring-blue-300'
                                    : 'border-gray-300'}
                            `}
                            style={{
                                backgroundColor: COLOR_MAP[val.label] || val.label || '#eee',
                                color: val.label === 'Yellow' ? '#333' : '#fff'
                            }}
                            title={val.label}
                            onClick={() => {
                                setSelectedOptions({
                                    ...selectedOptions,
                                    [opt.attribute_code]: val.value_index
                                });
                            }}
                        >
                            {Number(selectedOptions[opt.attribute_code]) === Number(val.value_index) && (
                                <span className="w-3 h-3 bg-white rounded-full block" />
                            )}
                        </button>
                    ))
                    : opt.values.map(val => (
                        <button
                            key={val.value_index}
                            type="button"
                            className={`px-3 py-1 rounded border text-sm font-medium transition
                                ${Number(selectedOptions[opt.attribute_code]) === Number(val.value_index)
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 bg-white text-gray-800'}
                            `}
                            onClick={() => {
                                setSelectedOptions({
                                    ...selectedOptions,
                                    [opt.attribute_code]: val.value_index
                                });
                            }}
                        >
                            {val.label}
                        </button>
                    ))}
            </div>
        );
    }

    // Solo muestra el input de cantidad si se pasan ambos props (solo en detalle de producto)
    return (
        <div>
            {product.configurable_options.map(opt => (
                <div key={opt.attribute_code} className="mb-3">
                    <label className="block mb-1 font-semibold">
                        {getTranslated(opt.label, language)} <span className="text-red-500">*</span>
                    </label>
                    {renderOptions(opt)}
                </div>
            ))}
            {typeof setQuantity === 'function' && typeof quantity !== 'undefined' && (
                <div className="mb-4 flex items-center gap-2">
                    <label className="font-semibold">{getTranslated('quantity', language)}:</label>
                    <input
                        type="number"
                        min={1}
                        value={quantity}
                        onChange={e => {
                            const val = e.target.value;
                            if (val === '' || Number(val) < 1) {
                                setQuantity('');
                            } else {
                                setQuantity(Number(val));
                            }
                        }}
                        className="border rounded px-2 py-1 w-20"
                    />
                </div>
            )}
        </div>
    );
}