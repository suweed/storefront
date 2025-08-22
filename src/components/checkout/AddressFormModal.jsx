import { useState, useEffect } from 'react';
import { fetchRegions } from '../../graphql/region/fetchRegions';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function AddressFormModal({
  isOpen,
  onClose,
  onSave,
  loading,
  error,
  initialData,
  readOnly = false,
  showDefaultCheckboxes = true
}) {
  const { language } = useLanguage();
  const initialAddress = {
    firstname: '',
    lastname: '',
    street: '',
    number: '',
    city: '',
    region_id: '',
    region: '',
    region_code: '',
    postcode: '',
    country_code: 'MX',
    telephone: '',
    default_shipping: false,
    default_billing: false,
    sameForBilling: true,
  };

  const getInitialAddress = () => {
    if (!initialData) return initialAddress;
    const streetArr = initialData.street || [];
    return {
      ...initialData,
      street: streetArr[0] || '',
      number: streetArr[1] || '',
      region_id: initialData.region?.region_id ? String(initialData.region.region_id) : '',
      region: initialData.region?.region || '',
      region_code: initialData.region?.region_code || '',
      sameForBilling: initialData.default_billing || initialData.sameForBilling || false,
    };
  };

  const [address, setAddress] = useState(getInitialAddress());
  const [regions, setRegions] = useState([]);

  useEffect(() => {
    if (!isOpen) return;
    fetchRegions(address.country_code).then(setRegions);
  }, [isOpen, address.country_code]);

  useEffect(() => {
    setAddress(getInitialAddress());
    // eslint-disable-next-line
  }, [initialData, isOpen]);

  const handleChange = (field, value) => {
    setAddress(a => ({ ...a, [field]: value || '' }));
    if (field === 'sameForBilling' && value) {
      setAddress(a => ({ ...a, default_billing: true }));
    }
    if (field === 'country_code') {
      setAddress(a => ({
        ...a,
        region_id: '',
        region: '',
        region_code: ''
      }));
    }
    if (field === 'region_id') {
      const selected = regions.find(r => String(r.id) === String(value));
      if (selected) {
        setAddress(a => ({
          ...a,
          region_id: String(selected.id),
          region: selected.name,
          region_code: selected.code
        }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const streetArray = [address.street || ''];
    if (address.number) streetArray.push(address.number);

    const finalAddress = {
      ...address,
      street: streetArray,
      region: {
        region_id: Number(address.region_id),
        region: address.region,
        region_code: address.region_code
      },
      default_billing: address.sameForBilling ? true : address.default_billing
    };
    onSave(finalAddress, address.default_shipping, address.sameForBilling || address.default_billing);
    setAddress(initialAddress);
    onClose();
  };

  if (!isOpen) return null;

  if (readOnly) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
        <div className="p-6 rounded shadow w-full max-w-md bg-white text-black">
          <h2 className="font-bold text-lg mb-4">{getTranslated('address_details', language)}</h2>
          <div className="mb-2">{address.firstname} {address.lastname}</div>
          <div className="mb-2">{address.street}{address.number ? `, ${address.number}` : ''}</div>
          <div className="mb-2">{address.city}, {address.region}, {address.postcode}</div>
          <div className="mb-2">{address.country_code}</div>
          <div className="mb-2">{getTranslated('phone_abrev', language)}: {address.telephone}</div>
          <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded" onClick={onClose}>
            {getTranslated('close', language)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded shadow w-full max-w-md"
        style={{
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-color)',
          borderRight: '1px solid var(--border-color)'
        }}
      >
        <h2 className="font-bold text-lg mb-4">{initialData ? getTranslated('edit_address', language) : getTranslated('new_address', language)}</h2>
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('first_name', language)} value={address.firstname} onChange={e => handleChange('firstname', e.target.value)} required />
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('last_name', language)} value={address.lastname} onChange={e => handleChange('lastname', e.target.value)} required />
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('street', language)} value={address.street} onChange={e => handleChange('street', e.target.value)} required />
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('number', language)} value={address.number || ''} onChange={e => handleChange('number', e.target.value)} />
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('city', language)} value={address.city} onChange={e => handleChange('city', e.target.value)} required />
        <div className="flex gap-2 mb-2">
          <select className="border rounded px-2 py-1 flex-1" value={String(address.region_id) || ''} onChange={e => handleChange('region_id', e.target.value)} required>
            <option className='text-black' value="">{getTranslated('select_state', language)}</option>
            {regions.map(region => (
              <option className='text-black' key={region.id} value={region.id} data-code={region.code} data-name={region.name}>
                {region.name}
              </option>
            ))}
          </select>
        </div>
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('postcode', language)} value={address.postcode} onChange={e => handleChange('postcode', e.target.value)} required />
        <input className="border rounded px-2 py-1 w-full mb-2" type='hidden' value={address.country_code} onChange={e => handleChange('country_code', e.target.value)} required />
        <input className="border rounded px-2 py-1 w-full mb-2" type='text' placeholder={getTranslated('phone', language)} value={address.telephone} onChange={e => handleChange('telephone', e.target.value)} required />
        {showDefaultCheckboxes && (
          <>
            <div className="mb-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={address.default_shipping} onChange={e => handleChange('default_shipping', e.target.checked)} />
                {getTranslated('use_as_default_shipping', language)}
              </label>
            </div>
            <div className="mb-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={address.sameForBilling} onChange={e => handleChange('sameForBilling', e.target.checked)} />
                {getTranslated('same_as_shipping_address', language)}
              </label>
            </div>
            {!address.sameForBilling && (
              <div className="mb-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={address.default_billing} onChange={e => handleChange('default_billing', e.target.checked)} />
                  {getTranslated('use_as_default_billing', language)}
                </label>
              </div>
            )}
          </>
        )}
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
        <div className="flex gap-2 mt-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            {loading ? getTranslated('saving', language) : getTranslated('save', language)}
          </button>
          <button
            type="button"
            className="text-gray-600 underline"
            onClick={onClose}
          >
           {getTranslated('cancel', language)}
          </button>
        </div>
      </form>
    </div>
  );
}