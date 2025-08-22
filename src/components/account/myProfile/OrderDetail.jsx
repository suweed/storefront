function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }) + ' ' + date.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

function getStatusTimeline(status) {
  const steps = [
    { key: 'pending', label: 'Pendiente' },
    { key: 'processing', label: 'Procesando' },
    { key: 'complete', label: 'Completada' },
    { key: 'canceled', label: 'Cancelada' },
  ];
  const currentIdx = steps.findIndex(s => s.key === status?.toLowerCase());
  return steps.map((step, idx) => ({
    ...step,
    active: idx <= currentIdx,
    current: idx === currentIdx,
  }));
}

export default function OrderDetail({ order, setView }) {
  const timeline = getStatusTimeline(order.status);

  return (
    <div
      className="max-w-2xl mx-auto mt-15 rounded shadow p-6"
      style={{
          background: 'var(--bg-color)',
          color: 'var(--header-text)',
          borderLeft: '1px solid var(--border-color)'
      }}
    >
      <button
        className="mb-4 text-blue-600 underline"
        onClick={() => setView('myProfile')}
      >
        &larr; Volver a mis pedidos
      </button>
      <h2 className="text-2xl font-bold mb-2">Detalle de la orden #{order.increment_id}</h2>
      <div className="mb-2 text-gray-600">
        Fecha: {formatDate(order.created_at || order.order_date)}
      </div>
      <div className="mb-4">
        <div className="font-semibold">Estatus:</div>
        <div className="flex items-center gap-2 mt-2">
          {timeline.map((step, idx) => (
            <div key={step.key} className="flex items-center">
              <div className={`w-3 h-3 rounded-full ${step.active ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <span className={`ml-2 text-sm ${step.current ? 'font-bold text-blue-700' : 'text-gray-500'}`}>{step.label}</span>
              {idx < timeline.length - 1 && (
                <div className={`mx-2 w-8 h-1 ${timeline[idx + 1].active ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mb-4">
        <div className="font-semibold mb-2">Productos</div>
        <ul
          className="overflow-y-auto"
          style={{ maxHeight: '350px', minHeight: '60px'}}
        >
          {Array.isArray(order.items) && order.items.length > 0 ? (
            order.items.map((item, idx) => (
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
            ))
          ) : (
            <li className="text-gray-500">No hay productos en esta orden.</li>
          )}
        </ul>
      </div>
      <div className="mb-2">
        <span className="font-semibold">Total:</span>{' '}
        <span className="font-bold text-lg">
          $ {order.grand_total?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
        </span>
      </div>
      <div className="mb-2">
        <span className="font-semibold">Subtotal:</span>{' '}
        <span>
          $ {order.total?.subtotal?.value?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
        </span>
      </div>
      {order.total?.discounts && order.total.discounts.length > 0 && (
        <div className="mb-2">
          <span className="font-semibold">Descuentos:</span>{' '}
          {order.total.discounts.map((d, i) => (
            <span key={i} className="text-red-600">
              -$ {d.amount.value.toLocaleString('es-MX', { minimumFractionDigits: 2 })} ({d.label})
            </span>
          ))}
        </div>
      )}
      <div className="mb-2">
        <span className="font-semibold">Envío:</span>{' '}
        <span>
          $ {order.total?.total_shipping?.value?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
        </span>
      </div>
      <div className="mb-2">
        <span className="font-semibold">Impuestos:</span>{' '}
        <span>
          $ {order.total?.total_tax?.value?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}
        </span>
      </div>
    </div>
  );
}