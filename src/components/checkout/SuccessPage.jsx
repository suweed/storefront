import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';
import CheckoutTotals from './../checkout/CheckoutTotals';

export default function SuccessPage({ order, setView, onGoHome }) {
  const { language } = useLanguage();

  if (!order) {
    return (
      <div className="p-8 max-w-lg mx-auto mt-20 rounded shadow text-center">
        <h2 className="text-2xl font-bold mb-4">{getTranslated('order_created', language)}</h2>
        <p className="mb-4">{getTranslated('order_created_message_error', language)}</p>
        <button
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
          onClick={onGoHome || (() => setView('home'))}
        >
          {getTranslated('menu_home', language)}
        </button>
      </div>
    );
  }

  const {
    order_number,
    created_at,
    shipping_address,
    payment_methods,
    items = [],
    grand_total,
    total
  } = order;

  // Formatea fecha
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString(language === 'es' ? 'es-MX' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const statusFlow = [
    'pending',
    'processing',
    'payment_review',
    'complete'
  ];

  const statusLabels = statusFlow.reduce((acc, key) => {
    acc[key] = getTranslated(`order_status_${key}`, language);
    return acc;
  }, {});

  const timeline = statusFlow.map((key, idx) => ({
    label: statusLabels[key] || key,
    completed: idx === 0, // solo el primer paso en verde
  }));

  return (
    <div className="p-8 max-w-2xl mx-auto mt-20 rounded shadow bg-white dark:bg-gray-900 text-black dark:text-white">
      <h2 className="text-2xl font-bold mb-2 text-green-700">{getTranslated('order_created', language)}</h2>
      <div className="mb-2">
        <span className="font-semibold">{getTranslated('your_order_number', language)}:</span>
        <span className="ml-2 text-blue-700 font-bold text-lg">{order_number || '-'}</span>
      </div>
      <div className="mb-4 text-gray-600">{formatDate(created_at)}</div>

      {/* Resumen de la orden */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="font-semibold mb-1">{getTranslated('shipping_address', language)}</h3>
          {shipping_address ? (
            <div>
              <div>{shipping_address.firstname} {shipping_address.lastname}</div>
              <div>{shipping_address.street?.join(', ')}, {shipping_address.city}, {shipping_address.region}, {shipping_address.postcode}</div>
              <div>{shipping_address.country_code} - {getTranslated('phone_abrev', language)}: {shipping_address.telephone}</div>
            </div>
          ) : <div>-</div>}
        </div>
        <div>
          <h3 className="font-semibold mb-1">{getTranslated('payment_method', language)}</h3>
          <div>
            {payment_methods?.[0]?.name || payment_methods?.[0]?.title || '-'}
          </div>
        </div>
      </div>

      {/* Productos */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">{getTranslated('products', language)}</h3>
        <div
          className="max-h-48 overflow-y-auto border rounded p-2 bg-gray-50 dark:bg-gray-800"
          style={{ minHeight: '60px' }}
        >
          <ul>
            {items.map((item, idx) => (
              <li key={item.product_sku + '-' + idx} className="flex items-center gap-3 mb-3 border-b pb-2">
                <img
                  src={item.product.image?.url}
                  alt={item.product_name}
                  className="w-12 h-12 rounded border"
                />
                <div className="flex-1">
                  <div className="font-semibold">{item.product_name}</div>
                  <div className="text-sm text-gray-600">SKU: {item.product_sku}</div>
                  <div className="text-sm">Cantidad: {item.quantity_ordered}</div>
                  <div className="text-sm font-bold">
                    {item.product_sale_price
                      ? `$ ${item.product_sale_price.value.toLocaleString('es-MX', { minimumFractionDigits: 2 })} ${item.product_sale_price.currency}`
                      : ''}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Línea de tiempo */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">{getTranslated('order_status', language)}</h3>
        <ol className="relative border-l border-gray-300 dark:border-gray-600">
          {timeline.map((t, idx) => (
            <li key={idx} className="mb-4 ml-4">
              <div className={`absolute w-3 h-3 rounded-full -left-1.5 border border-white
                ${t.completed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}
              `} />
              <div className={`text-sm ${t.completed ? 'text-green-700 font-bold' : ''}`}>
                {t.label}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className='mb-6'>
        <div className="mb-2">
          <span className="font-semibold">Subtotal:</span>{' '}
          <span>
            $ {total?.subtotal?.value?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
          </span>
        </div>
        {total?.discounts && total.discounts.length > 0 && (
          <div className="mb-2">
            <span className="font-semibold">Descuentos:</span>{' '}
            {total.discounts.map((d, i) => (
              <span key={i} className="text-red-600">
                -$ {d.amount.value.toLocaleString('es-MX', { minimumFractionDigits: 2 })} ({d.label})
              </span>
            ))}
          </div>
        )}
        <div className="mb-2">
          <span className="font-semibold">Envío:</span>{' '}
          <span>
            $ {total?.total_shipping?.value?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
          </span>
        </div>
        <div className="mb-2">
          <span className="font-semibold">Total:</span>{' '}
          <span className="font-bold text-lg">
            $ {grand_total?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
          </span>
        </div>
      </div>

      <button
        className="w-full bg-blue-600 text-white py-2 rounded font-semibold"
        onClick={() => setView('myProfile')}
      >
        {getTranslated('orders', language)}
      </button>
    </div>
  );
}