import { useEffect, useState } from 'react';
import { useUser } from '../../../context/UserContext';
import { getAddresses } from '../../../graphql/customer/address/getAddresses';
import { addAddress } from '../../../graphql/customer/address/addAddress';
import { updateAddress } from '../../../graphql/customer/address/updateAddress';
import { deleteAddress } from '../../../graphql/customer/address/deleteAddress';
import DataTable from 'react-data-table-component';
import { PencilSquareIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import AddressFormModal from '../../checkout/AddressFormModal';
import { useLanguage } from '../../../context/LanguageContext';
import { getTranslated } from '../../common/getTranslated';
import LoginModal from '../LoginModal';

function formatAddress(addr, language) {
  return (
    <>
      <div className='font-bold text-black'>{addr.firstname} {addr.lastname}</div>
      <div className='font-bold text-black'>{addr.street.join(', ')}</div>
      <div className='font-bold text-black'>{addr.city}, {addr.region?.region}, {addr.postcode}</div>
      <div className='font-bold text-black'>{addr.country_code}</div>
      <div className='font-bold text-black'>{getTranslated('phone_abrev', language)}: {addr.telephone}</div>
    </>
  );
}

export default function Addresses() {
  const { token } = useUser();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterText, setFilterText] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editAddress, setEditAddress] = useState(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [viewAddress, setViewAddress] = useState(null);
  const defaultShipping = addresses.find(a => a.default_shipping);
  const defaultBilling = addresses.find(a => a.default_billing);
  const { language } = useLanguage();
  const [showLogin, setShowLogin] = useState(false);

  // Handlers
  const handleAddAddress = () => {
    setEditAddress(null);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleEditAddress = (addr) => {
    setEditAddress(addr);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleViewAddress = (addr) => {
    setViewAddress(addr);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm(getTranslated('confirm_delete_address', language))) return;
    setAddressLoading(true);
    try {
      await deleteAddress(token, addressId);
      const updated = await getAddresses(token);
      setAddresses(updated);
    } catch (err) {
      setAddressError(err.message || getTranslated('error_delete_address', language));
    }
    setAddressLoading(false);
  };

  const handleSetDefault = async (addressId, type) => {
    setAddressLoading(true);
    try {
      await updateAddress(token, { id: addressId, [`default_${type}`]: true });
      const updated = await getAddresses(token);
      setAddresses(updated);
    } catch (err) {
      setAddressError(err.message || getTranslated("error_update_address", language));
    }
    setAddressLoading(false);
  };

  const handleSaveAddress = async (address, useForShipping, useForBilling) => {
    setAddressLoading(true);
    setAddressError('');
    try {
      if (modalMode === 'edit') {
        await updateAddress(token, {
          ...address,
          default_shipping: useForShipping,
          default_billing: useForBilling,
        });
      } else {
        await addAddress(token, {
          ...address,
          default_shipping: useForShipping,
          default_billing: useForBilling,
        });
      }
      setModalOpen(false);
      const updated = await getAddresses(token);
      setAddresses(updated);
    } catch (err) {
      setAddressError(err.message || getTranslated('error_save_address', language));
    }
    setAddressLoading(false);
  };

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    getAddresses(token)
      .then(res => setAddresses(res))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) return <div className="text-red-500">{getTranslated('not_logged_in', language)}</div>;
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
          <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        )}
      </div>
    );
  }
  if (loading) return <div>{getTranslated('loading_addresses', language)}</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  // DataTable columns
  const columns = [
    {
      name: getTranslated('address', language),
      selector: row => `${row.street.join(', ')}, ${row.city}, ${row.region?.region}, ${row.postcode}, ${row.country_code}`,
      sortable: true,
      grow: 2,
      wrap: true,
    },
    {
      name: getTranslated('phone', language),
      selector: row => row.telephone,
      sortable: true,
      grow: 1,
      maxwidth: '120px',
    },
    {
      name: getTranslated('type', language),
      cell: row => (
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={!!row.default_shipping}
              onChange={() => handleSetDefault(row.id, 'shipping')}
              disabled={!!row.default_shipping}
            />
            {getTranslated('shipping', language)}
          </label>
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={!!row.default_billing}
              onChange={() => handleSetDefault(row.id, 'billing')}
              disabled={!!row.default_billing}
            />
            {getTranslated('billing', language)}
          </label>
        </div>
      ),
      ignoreRowClick: true,
      width: '110px',
    },
    {
      name: '',
      cell: row => (
        <div className="flex gap-2">
          <button
            className="text-blue-600"
            title={getTranslated('view', language)}
            onClick={() => handleViewAddress(row)}
          >
            <EyeIcon className="w-5 h-5" />
          </button>
          <button
            className="text-blue-600"
            title={getTranslated('edit', language)}
            onClick={() => handleEditAddress(row)}
          >
            <PencilSquareIcon className="w-5 h-5" />
          </button>
          <button
            className="text-red-600"
            title={getTranslated('delete', language)}
            onClick={() => handleDeleteAddress(row.id)}
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      ),
      ignoreRowClick: true,
      width: '110px',
    },
  ];

  const filteredAddresses = addresses.filter(addr => {
    const searchString = [
      addr.firstname,
      addr.lastname,
      addr.street.join(' '),
      addr.city,
      addr.region?.region,
      addr.postcode,
      addr.country_code,
      addr.telephone
    ]
      .join(' ')
      .toLowerCase();

    return searchString.includes(filterText.toLowerCase());
  });

  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-4">
        <div
          className="border rounded p-4 flex-1 min-w-[220px] bg-blue-50"
          style={{color: 'var(--text-color-negative)'}}
        >
          <div className="font-bold text-blue-700 mb-1">{getTranslated('shipping_address_default', language)}</div>
          {defaultShipping ? ( formatAddress(defaultShipping, language) ) : (
            <div className="text-gray-500">{getTranslated('no_address_default', language)}</div>
          )}
        </div>
        <div
          className="border rounded p-4 flex-1 min-w-[220px] bg-green-50"
          style={{color: 'var(--text-color-negative)'}}
        >
          <div className="font-bold text-green-700 mb-1">{getTranslated('billing_address_default', language)}</div>
          {defaultBilling ? ( formatAddress(defaultBilling, language) ) : (
            <div className="text-gray-500">{getTranslated('no_address_default', language)}</div>
          )}
        </div>
      </div>
      <div className="flex justify-between items-center mb-2">
        <div className="font-semibold">{getTranslated('my_addresses', language)}</div>
        <button
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
          onClick={handleAddAddress}
        >
          + {getTranslated('add_address', language)}
        </button>
      </div>

      <div className="mb-2">
        <input
          type="text"
          className="border px-2 py-1 rounded w-full md:w-1/3"
          placeholder={getTranslated('search_address', language)}
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={filteredAddresses}
          pagination
          paginationPerPage={3}
          paginationRowsPerPageOptions={[3]}
          noDataComponent={getTranslated('no_addresses_found', language)}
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
                minHeight: '48px',
                maxHeight: '80px',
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

      {/* Modal para agregar/editar/ver dirección */}
      <AddressFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditAddress(null);
          setViewAddress(null);
        }}
        onSave={modalMode === 'view' ? undefined : handleSaveAddress}
        loading={addressLoading}
        error={addressError}
        initialData={modalMode === 'edit' ? editAddress : modalMode === 'view' ? viewAddress : null}
        readOnly={modalMode === 'view'}
        showDefaultCheckboxes={modalMode !== 'view'}
      />
    </div>
  );
}