import { useEffect, useState } from 'react';
import { useUser } from '../../../context/UserContext';
import { EyeIcon } from '@heroicons/react/24/outline';
import { getOrders } from '../../../graphql/customer/getOrders';
import DataTable from 'react-data-table-component';
import { useLanguage } from '../../../context/LanguageContext';
import { getTranslated } from '../../common/getTranslated';
import LoginModal from '../LoginModal';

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

function formatCurrency(amount, currency = 'MXN') {
  if (typeof amount !== 'number') amount = Number(amount);
  return amount.toLocaleString('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export default function Orders({ setView, setSelectedOrder }) {
    const { token } = useUser();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterText, setFilterText] = useState('');
    const { language } = useLanguage();
    const [showLogin, setShowLogin] = useState(false);

    useEffect(() => {
      if (!token) return;
      setLoading(true);
      getOrders(token, {})
      .then(res => {
        setOrders(res.items);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
    }, [token]);

    if (!token) return <div className="text-red-500">{getTranslated('not_logged_in', language)}</div>;
    if (loading) return <div>{getTranslated('loading_orders', language)}</div>;
    if (error === 'SESSION_EXPIRED') {
      return (
        <div className="text-red-500">
          {getTranslated('session_expired', language)}
          <br />
          <button
            className="mt-2 bg-blue-600 text-white px-3 py-1 rounded"
            onClick={() => {
              setShowLogin(true);
            }}
          >
            {getTranslated('login', language)}
          </button>
          {showLogin && (
            <LoginModal
              isOpen={showLogin}
              onClose={async () => {
                setShowLogin(false);
                setError('');
                setLoading(true);
                try {
                  const res = await getOrders(token, {});
                  setOrders(res.items);
                } catch (err) {
                  setError(err.message);
                } finally {
                  setLoading(false);
                }
              }}
            />
          )}
        </div>
      );
    }
    if (error) return <div className="text-red-500">{error}</div>;
    if (!orders.length) return <div className="text-gray-500">{getTranslated('no_orders', language)}</div>;

    const getStatusLabel = (status) => {
      const map = {
        pending: 'Pendiente',
        processing: 'Procesando',
        complete: 'Completa',
        canceled: 'Cancelada',
        closed: 'Cerrada',
        holded: 'En espera',
        payment_review: 'Revisión de pago',
        fraud: 'Fraude',
      };
      return map[status?.toLowerCase()] || status;
    }

    const filteredOrders = orders.filter(order => {
      const searchString = [
        order.increment_id,
        formatDate(order.created_at),
        order.grand_total,
        order.currency,
        getStatusLabel(order.status)
      ].join(' ').toLowerCase();
      return searchString.includes(filterText.toLowerCase());
    });

    const handleViewOrder = (order) => {
      setSelectedOrder(order);
      setView('orderDetail');
    };

    const columns = [
      {
        name: getTranslated('order_number', language),
        selector: row => row.order_number,
        sortable: true,
        wrap: true,
        width: '100px'
      },
      {
        name: getTranslated('order_date', language),
        selector: row => formatDate(row.created_at),
        sortable: true,
        wrap: true,
        width: '190px'
      },
      {
        name: getTranslated('order_status', language),
        selector: row => getStatusLabel(row.status),
        sortable: true,
        wrap: true,
        width: '85px'
      },
      {
        name: getTranslated('order_total', language),
        selector: row => formatCurrency(row.grand_total, row.currency),
        sortable: true,
        wrap: true,
        width: '80px'
      },
      {
        name: '',
        cell: row => (
            <div className="flex justify-center items-center w-full">
                <button
                    className="text-blue-600 hover:text-blue-800 flex items-center justify-center mx-auto"
                    title={getTranslated('view', language)}
                    onClick={() => handleViewOrder(row)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}
                >
                    <EyeIcon className="w-5 h-5 inline" />
                </button>
            </div>
        ),
        ignoreRowClick: true,
        width: '40px'
      },
    ];

    return (
        <div>
            <div className="mb-2">
                <input
                    type="text"
                    className="border px-2 py-1 rounded w-full md:w-1/3"
                    placeholder={getTranslated('search_order', language)}
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                />
            </div>
            <div className="overflow-x-auto">
              <DataTable
                columns={columns}
                data={filteredOrders}
                pagination
                paginationPerPage={[8]}
                paginationRowsPerPageOptions={[8, 16, 32]}
                noDataComponent={getTranslated('no_orders_found', language)}
                highlightOnHover
                striped
                dense
                customStyles={{
                  table: {
                    style: {
                      minWidth: '400px',
                      width: '100%',
                      maxWidth: '100%',
                    }
                  },
                  rows: {
                    style: {
                      minHeight: '50px',
                      height: '50px',
                      maxHeight: '50px',
                    }
                  },
                  headCells: {
                    style: {
                      fontSize: '0.95rem',
                      paddingLeft: '8px',
                      paddingRight: '8px',
                    }
                  },
                  cells: {
                    style: {
                      paddingLeft: '8px',
                      paddingRight: '8px',
                      fontSize: '0.95rem',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                    }
                  }
                }}
              />
            </div>
        </div>
    );
}