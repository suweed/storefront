import { useState, useEffect } from 'react';
import { TrashIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { useUser } from '../../context/UserContext';
import { useCart } from '../../context/CartContext';
import { useConfigurables } from '../../context/ConfigurablesContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';
import { getAddresses } from '../../graphql/customer/address/getAddresses';
import { addAddress } from '../../graphql/customer/address/addAddress';
import { useNotifications } from '../../context/NotificationsContext';
import AddressFormModal from './AddressFormModal';
import { fetchShippingMethods } from '../../graphql/checkout/address/fetchShippingMethods';
import { setShippingAddress } from '../../graphql/checkout/address/setShippingAddress';
import { setBillingAddress } from '../../graphql/checkout/address/setBillingAddress';
import { updateAddress } from '../../graphql/customer/address/updateAddress';
import { deleteAddress } from '../../graphql/customer/address/deleteAddress';
import { fetchPaymentMethods } from '../../graphql/checkout/payments/fetchPaymentMethods';
import { setPaymentMethod } from '../../graphql/checkout/payments/setPaymentMethod';
import { setShippingMethod } from '../../graphql/checkout/shipping/setShippingMethod';
import { getOrders } from '../../graphql/customer/getOrders';
import LoginForm from '../account/LoginForm';
import CartPromoAlert from '../cart/CartPromoAlert';
import { createOrder } from '../../graphql/checkout/createOrder';
import CheckoutTotals from './CheckoutTotals';
import SuccessPage from './SuccessPage';
import Swal from 'sweetalert2';

export default function Checkout({ onClose, setView, setOrder }) {
    const { isLoggedIn, token } = useUser();
    const { cart, cartId, resetCart, fetchCart } = useCart();
    const [step, setStep] = useState(1);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [loading, setLoading] = useState(false);
    const [addError, setAddError] = useState('');
    const [addLoading, setAddLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [shippingMethods, setShippingMethods] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);
    const [shippingLoading, setShippingLoading] = useState(false);
    const [editAddress, setEditAddress] = useState(null);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const { configurables } = useConfigurables();
    const [orderSuccess, setOrderSuccess] = useState(null);
    const [orderError, setOrderError] = useState('');
    const [orderLoading, setOrderLoading] = useState(false);
    const [sameAsShipping, setSameAsShipping] = useState(true);
    const { language } = useLanguage();
    const { createNotification } = useNotifications();
    const [showLoginModal, setShowLoginModal] = useState(false);

    useEffect(() => {
        if (!isLoggedIn) return;
        setLoading(true);
        getAddresses(token)
            .then(res => setAddresses(res))
            .catch(() => setAddresses([]))
            .finally(() => setLoading(false));
    }, [isLoggedIn, token]);

    useEffect(() => {
        if (!cart || !addresses.length) return;
        const shippingAddr = cart.shipping_addresses?.[0];
        if (!shippingAddr) return;

        const match = addresses.find(addr =>
            addr.street.join(',') === shippingAddr.street.join(',') &&
            addr.city === shippingAddr.city &&
            addr.postcode === shippingAddr.postcode &&
            addr.country_code === shippingAddr.country?.code
        );
        if (match) {
            setSelectedAddress(match.id);
        }
    // eslint-disable-next-line
    }, [cart, addresses]);

    useEffect(() => {
        const shippingMethod = cart?.shipping_addresses?.[0]?.selected_shipping_method;
        if (shippingMethod) {
            setSelectedShipping({
                carrier_code: shippingMethod.carrier_code,
                method_code: shippingMethod.method_code,
                carrier_title: shippingMethod.carrier_title,
                method_title: shippingMethod.method_title,
                amount: shippingMethod.amount
            });
        }
    }, [cart]);

    const handleEditAddress = (addr) => {
        setEditAddress(addr);
    };

    const handleSelectAddress = async (addressId) => {
        setSelectedAddress(addressId);
        setShippingLoading(true);
        setSelectedShipping(null);
        try {
            const addr = addresses.find(a => a.id === addressId);
            if (!cartId || !addr) {
                setShippingMethods([]);
                setShippingLoading(false);
                return;
            }

            await setShippingAddress(cartId, { customer_address_id: addr.id }, token);
            if (sameAsShipping) {
                await setBillingAddress(cartId, { customer_address_id: addr.id }, token);
            }

            const methods = await fetchShippingMethods(cartId, { customer_address_id: addr.id }, token);
            setShippingMethods(methods);
        } catch (err) {
            console.log(err, "Error fetching shipping methods");
            setShippingMethods([]);
        }
        setShippingLoading(false);
    };

    const shippingCost = cart?.shipping_addresses?.[0]?.selected_shipping_method?.amount?.value || 0;
    const cartSubTotal = cart?.prices?.subtotal_including_tax?.value || 0;
    const cartTotal = cart?.prices?.grand_total?.value || 0;
    const discount = cart?.prices?.discounts?.[0]?.amount?.value || 0;
    const discountLabel = cart?.prices?.discounts?.[0]?.label || '';
    const totalWithShipping = cartTotal;

    const handleSaveAddress = async (address,  useForBilling = true) => {
        setAddError('');
        setAddLoading(true);
        try {
            setSameAsShipping(!!useForBilling);
            await addAddress(token, address);
            setModalOpen(false);
            const updated = await getAddresses(token);
            setAddresses(updated);
            createNotification('success', getTranslated('address_created_success', language));
        } catch (err) {
            setAddError(err.message || getTranslated('error_save_address', language));
            createNotification('error', err.message || getTranslated('error_save_address', language));
        }

        setAddLoading(false);
    };

    const handleUpdateAddress = async (address) => {
        setAddError('');
        setAddLoading(true);
        try {
            await updateAddress(token, address);
            setEditAddress(null);
            const updated = await getAddresses(token);
            setAddresses(updated);
            createNotification('success', getTranslated('address_updated_success', language));
        } catch (err) {
            setAddError(err.message || getTranslated('error_update_address', language));
            createNotification('error', err.message || getTranslated('error_update_address', language));
        }

        setAddLoading(false);
    };

    const handleDeleteAddress = async (addressId) => {
        const result = await Swal.fire({
            title: getTranslated('confirm_remove_title_address', language),
            text: getTranslated('confirm_remove_text_address', language),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: getTranslated('confirm_remove_yes', language),
            cancelButtonText: getTranslated('confirm_remove_no', language),
        });

        if (result.isConfirmed) {
            try {
                await deleteAddress(token, addressId);
                const updated = await getAddresses(token);
                setAddresses(updated);
                if (selectedAddress === addressId) setSelectedAddress(null);
                createNotification('success', getTranslated('address_delete_success', language));
            } catch (err) {
                createNotification('error', err.message || getTranslated('error_delete_address', language));
            }
        }
    }

    useEffect(() => {
        if (step !== 2) return;
        setPaymentLoading(true);
        fetchPaymentMethods(cartId, token)
            .then(setPaymentMethods)
            .finally(() => setPaymentLoading(false));
    }, [step, cartId, token]);

    const handleSelectPayment = async (method) => {
        setSelectedPayment(method);
        try {
        await setPaymentMethod(cartId, method.code, token);
        } catch (err) {
            await Swal.fire({
                icon: 'warning',
                title: getTranslated('no_selected_payment_title', language),
                text: getTranslated('no_selected_payment_text', language),
                confirmButtonText: getTranslated('ok', language),
            });
        }
    };

    const renderConfigurableOptions = (item, configurables) => {
        const configurable = configurables.find(cfg =>
            Array.isArray(cfg.variants) &&
            cfg.variants.some(v => v.product.sku === item.product.sku)
        );
        if (!configurable) return null;
        const variant = configurable.variants.find(v => v.product.sku === item.product.sku);
        if (!variant) return null;
        const COLOR_MAP = {
            Black: '#222',
            Purple: '#800080',
            Red: '#e53935',
            Blue: '#1976d2',
            Yellow: '#ffd600',
        };
        return (
            <div className="flex gap-2 mt-1">
                {variant.attributes.map(attr => {
                    const option = configurable.configurable_options.find(opt => opt.attribute_code === attr.code);
                    const value = option?.values.find(v => v.value_index === attr.value_index);
                    if (!option || !value) return null;
                    return (
                        <span key={option.attribute_code + '-' + value.value_index}>
                            {option.attribute_code === 'color'  ?
                                <button
                                    key={value.value_index}
                                    type="button"
                                    style={{
                                        backgroundColor: COLOR_MAP[value.label] || value.label || '#eee',
                                        color: value.label === 'Yellow' ? '#333' : '#fff'
                                    }}
                                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition`}
                                />
                            :
                                <button
                                    key={value.value_index}
                                    type="button"
                                    className={`px-3 py-1 rounded border text-sm font-medium transition border-gray-300 bg-white text-gray-800`}
                                >
                                    {value.label}
                                </button>
                            }
                        </span>
                    );
                })}
            </div>
        );
    }

    const handleCreateOrder = async () => {
        setOrderLoading(true);
        setOrderError('');
        try {
            const shippingAddr = addresses.find(a => a.id === selectedAddress);
            if (shippingAddr && shippingAddr.id) {
                await setBillingAddress(cartId, { customer_address_id: shippingAddr.id }, token);
            }
            const orderResponse = await createOrder(cartId, token);

            if (Object.keys(orderResponse.errors).length) {
                setOrderError(orderResponse.errors[0].message);
                createNotification('error', orderResponse.errors[0].message || getTranslated('error_create_order', language));
                setOrderLoading(false);
                return;
            }

            const orderNumber = orderResponse.orderV2?.number || orderResponse.orderV2?.increment_id;

            let orderDetail = null;
            if (orderNumber) {
                const orders = await getOrders(token, { number: orderNumber });
                orderDetail = orders?.items?.[0] || null;
            }

            setOrder(orderDetail);
            await resetCart();
            await fetchCart();
            createNotification('success', getTranslated('order_created', language));
            setView('success');
        } catch (err) {
            if (err.message && err.message.includes("cart isn't active")) {
                createNotification('error', getTranslated('session_expired', language));
                sessionStorage.removeItem('cartId');
                //setView('home');
                setShowLoginModal(true);
                return;
            }
            setOrderError(err.message || getTranslated('error_create_order', language));
            createNotification('error', err.message || getTranslated('error_create_order', language));
        }

        setOrderLoading(false);
    };

    const handleSelectShipping = async (method) => {
        setSelectedShipping(method);
        try {
            await setShippingMethod(cartId, method.carrier_code, method.method_code, token);
            await fetchCart();
        } catch (err) {
            await Swal.fire({
                icon: 'warning',
                title: getTranslated('no_selected_shipping_title', language),
                text: getTranslated('no_selected_shipping_text', language),
                confirmButtonText: getTranslated('ok', language),
            });
        }
    };

    if (!isLoggedIn) {
        return (
            <div className="p-6 max-w-lg mx-auto mt-10 rounded shadow">
                <h2 className="text-xl font-bold mb-4">{getTranslated('login', language)}</h2>
                <p className="mb-4">{getTranslated('login_message', language)}</p>
                <LoginForm
                    inline={true}
                    onSuccess={() => {
                        console.log('Login exitoso');
                    }}
                    onCancel={() => setView('home')}
                />
            </div>
        );
    }

    if (step === 1) {
        return (
            <div
                className="p-6 max-w-lg mx-auto mt-20 rounded shadow"
                style={{
                    backgroundColor: 'var(--bg-color)',
                    color: 'var(--text-color)',
                    borderRight: '1px solid var(--border-color)'
                }}
            >
                <h2 className="text-xl font-bold mb-4">{getTranslated('checkout_step1_title', language)}</h2>
                {loading && <div>{getTranslated('loading_addresses', language)}</div>}
                <button
                    className="mb-4 bg-blue-500 text-white px-3 py-1 rounded"
                    onClick={() => setModalOpen(true)}
                >
                    + {getTranslated('new_address', language)}
                </button>
                <AddressFormModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    onSave={(address) => handleSaveAddress(address, sameAsShipping)}
                    loading={addLoading}
                    error={addError}
                    sameAsShipping={sameAsShipping}
                    setSameAsShipping={setSameAsShipping}
                />
                {editAddress && (
                    <AddressFormModal
                        isOpen={!!editAddress}
                        onClose={() => setEditAddress(null)}
                        onSave={handleUpdateAddress}
                        loading={addLoading}
                        error={addError}
                        sameAsShipping={sameAsShipping}
                        setSameAsShipping={setSameAsShipping}
                        initialData={editAddress}
                    />
                )}
                {!editAddress && addresses.length === 0 && (
                    <div className="text-gray-500 mb-4">
                        {getTranslated('no_saved_addresses', language)}
                    </div>
                )}
                {!loading && addresses.length !== 0 && (
                    <div
                        className="space-y-3 mb-4"
                        style={{
                            maxHeight: '320px',
                            overflowY: 'auto',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '8px'
                        }}
                    >
                        {addresses.map(addr => (
                            <div
                                key={addr.id}
                                className={`border rounded p-3 cursor-pointer flex justify-between items-center ${selectedAddress === addr.id ? 'border-blue-600' : 'border-gray-300'}`}
                                onClick={() => handleSelectAddress(addr.id)}
                            >
                            <div>
                                <div className="font-semibold">{addr.firstname} {addr.lastname}</div>
                                <div>{addr.street.join(', ')}, {addr.city}, {addr.region?.region}, {addr.postcode}</div>
                                <div>{addr.country_code} - {getTranslated('phone_abrev', language)}: {addr.telephone}</div>
                            </div>
                            <div className="flex flex-col gap-1 ml-2">
                                <button
                                    className="text-blue-600 text-xs underline"
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleEditAddress(addr);
                                    }}
                                >
                                    <PencilSquareIcon className="w-5 h-5" />
                                </button>
                                <button
                                    className="text-red-600 text-xs underline"
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleDeleteAddress(addr.id);
                                    }}
                                >
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                            </div>
                        ))}
                    </div>
                )}
                {selectedAddress && (
                    <div className="mb-4">
                        <h3 className="font-semibold mb-2">{getTranslated('shipping_method', language)}</h3>
                        {shippingLoading && <div>{getTranslated('loading', language)}</div>}
                        {!shippingLoading && shippingMethods.length === 0 && (
                            <div className="text-gray-500 mb-2">{getTranslated('no_shipping_methods', language)}</div>
                        )}
                        <div className="space-y-2">
                            {shippingMethods.map(method => (
                                <div
                                    key={method.carrier_code + method.method_code}
                                    className={`border rounded p-2 flex justify-between items-center cursor-pointer ${selectedShipping?.method_code === method.method_code ? 'border-blue-600' : 'border-gray-300'}`}
                                    onClick={() => handleSelectShipping(method)}
                                >
                                    <div>
                                        <div className="font-semibold">{method.carrier_title} - {method.method_title}</div>
                                        <div className="text-xs text-gray-600">{method.carrier_code}/{method.method_code}</div>
                                    </div>
                                    <div className="font-bold">
                                        {method.amount.value} {method.amount.currency}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {selectedShipping && (
                    <CheckoutTotals
                        subtotal={cartSubTotal}
                        shipping={shippingCost}
                        total={totalWithShipping}
                        discount={discount}
                        discountLabel={discountLabel}
                    />
                )}
                <button
                    className={`w-full bg-blue-600 text-white py-2 rounded ${!selectedShipping ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!selectedShipping}
                    onClick={() => setStep(2)}
                >
                    {getTranslated('continue', language)}
                </button>
                <button
                    className="w-full mt-2 text-gray-600 underline"
                    onClick={() => setView('home')}
                >
                    {getTranslated('cancel', language)}
                </button>
            </div>
        );
    }

    if (step === 2) {
        return (
            <div className="p-6 max-w-lg mx-auto mt-20 rounded shadow">
                <h2 className="text-xl font-bold mb-4">{getTranslated('checkout_step2_title', language)}</h2>
                {paymentLoading && <div>{getTranslated('loading_payment_methods', language)}</div>}
                {!paymentLoading && paymentMethods.length === 0 && (
                    <div className="text-gray-500 mb-2">{getTranslated('no_payment_methods_found', language)}</div>
                )}
                <div className="space-y-2 mb-4">
                    {paymentMethods.map(method => (
                        <div
                            key={method.code}
                            className={`border rounded p-2 flex items-center cursor-pointer ${selectedPayment?.code === method.code ? 'border-blue-600' : 'border-gray-300'}`}
                            onClick={() => handleSelectPayment(method)}
                        >
                            <input
                                type="radio"
                                checked={selectedPayment?.code === method.code}
                                onChange={() => handleSelectPayment(method)}
                                className="mr-2"
                            />
                            <span className="font-semibold">{method.title}</span>
                        </div>
                    ))}
                </div>
                <CheckoutTotals
                    subtotal={cartSubTotal}
                    shipping={shippingCost}
                    total={totalWithShipping}
                    discount={discount}
                    discountLabel={discountLabel}
                />
                <button
                    className={`w-full bg-blue-600 text-white py-2 rounded ${!selectedPayment ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!selectedPayment}
                    onClick={() => setStep(3)}
                >
                    {getTranslated('continue', language)}
                </button>
                <button
                    className="w-full mt-2 text-gray-600 underline"
                    onClick={() => setStep(1)}
                >
                    {getTranslated('back', language)}
                </button>
            </div>
        );
    }

    if (step === 3) {
        return (
            <div className="p-6 max-w-lg mx-auto mt-20 rounded shadow">
            <h2 className="text-xl font-bold mb-4">{getTranslated('checkout_step3_title', language)}</h2>
            <div className="mb-4">
                <h3 className="font-semibold mb-2">{getTranslated('products', language)}</h3>
                <ul
                    className="overflow-y-auto"
                    style={{ maxHeight: '320px', minHeight: '60px' }}
                >
                    {cart?.items?.map(item => {
                        const itemTotal = item.prices?.price.value * item.quantity;
                        const itemDiscount = item.prices?.total_item_discount.value * item.quantity;
                        const hasDiscount = item.prices?.total_item_discount.value > 0;
                        return (
                            <li key={item.id} className="mb-2 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-300 flex-shrink-0 bg-white">
                                    <img
                                        src={item.product.image?.url || 'https://via.placeholder.com/48'}
                                        alt={item.product.name}
                                        className="object-cover w-full h-full"
                                    />
                                </div>
                                <div className="flex-1">
                                    <div className='font-semibold text-base leading-6'>{item.product.name}</div>
                                    {renderConfigurableOptions(item, configurables)}
                                    <div className="font-semibold flex gap-3 items-center">
                                        <span>
                                            x {item.quantity}
                                        </span>
                                        <span className="font-bold text-gray-500 text-sm">
                                            $ {(itemTotal).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex items-center mt-1 justify-start">
                                        <span className="font-bold text-green-700 text-lg">
                                            $ {(itemTotal - (hasDiscount ? itemDiscount : 0)).toFixed(2)}
                                        </span>
                                        {hasDiscount && (
                                            <span className="ml-2 text-xs text-green-700 font-semibold">
                                                -${itemDiscount.toFixed(2)} {getTranslated('discount', language)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className='font-bold text-sm'>
                                    $ {item.prices?.price.value}
                                    <span className="ml-1 text-xs text-gray-500">{getTranslated('each', language)}</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
            <div className="mb-4">
                {cart && (
                    <CartPromoAlert
                        subtotal={cart.prices?.grand_total?.value + (cart.prices?.discounts?.[0]?.amount.value || 0)}
                        total={cart.prices?.grand_total?.value}
                        discountApplied={!!(cart.prices?.discounts && cart.prices?.discounts.length > 0)}
                    />
                )}
            </div>
            <div className="mb-4">
                <h3 className="font-semibold mb-2">{getTranslated('shipping_address', language)}</h3>
                {(() => {
                    const addr = addresses.find(a => a.id === selectedAddress);
                    return addr ? (
                        <div>
                            <div>{addr.firstname} {addr.lastname}</div>
                            <div>{addr.street.join(', ')}, {addr.city}, {addr.region?.region}, {addr.postcode}</div>
                            <div>{addr.country_code} - {getTranslated('phone_abrev', language)}: {addr.telephone}</div>
                        </div>
                    ) : <div>{getTranslated('no_shipping_methods_found', language)}</div>;
                })()}
            </div>
            {(() => {
                const shippingAddr = addresses.find(a => a.id === selectedAddress);
                const billingAddr = addresses.find(a => a.default_billing);
                // Compara campos clave para saber si son diferentes
                const isDifferent = billingAddr &&
                    (
                    billingAddr.firstname !== shippingAddr.firstname ||
                    billingAddr.lastname !== shippingAddr.lastname ||
                    billingAddr.street.join(',') !== shippingAddr.street.join(',') ||
                    billingAddr.city !== shippingAddr.city ||
                    billingAddr.region?.region !== shippingAddr.region?.region ||
                    billingAddr.postcode !== shippingAddr.postcode ||
                    billingAddr.country_code !== shippingAddr.country_code ||
                    billingAddr.telephone !== shippingAddr.telephone
                    );
                return isDifferent ? (
                    <div className="mb-4">
                        <h3 className="font-semibold mb-2">{getTranslated('billing_address', language)}</h3>
                        <div>
                            <div>{billingAddr.firstname} {billingAddr.lastname}</div>
                            <div>{billingAddr.street.join(', ')}, {billingAddr.city}, {billingAddr.region?.region}, {billingAddr.postcode}</div>
                            <div>{billingAddr.country_code} - {getTranslated('phone_abrev', language)}: {billingAddr.telephone}</div>
                        </div>
                    </div>
                ) : <div>{getTranslated('no_billing_methods_found', language)}</div>;
            })()}
            <div className="mb-4">
                <h3 className="font-semibold mb-2">{getTranslated('shipping_method', language)}</h3>
                {selectedShipping ? (
                <div>
                    {selectedShipping.carrier_title} - {selectedShipping.method_title} (${selectedShipping.amount.value} {selectedShipping.amount.currency})
                </div>
                ) : <div>{getTranslated('no_selected_shipping_method', language)}</div>}
            </div>
            <div className="mb-4">
                <h3 className="font-semibold mb-2">{getTranslated('payment_method', language)}</h3>
                {selectedPayment ? (
                <div>{selectedPayment.title}</div>
                ) : <div>{getTranslated('no_selected_payment_method', language)}</div>}
            </div>
            <CheckoutTotals
                subtotal={cartSubTotal}
                shipping={shippingCost}
                total={totalWithShipping}
                discount={discount}
                discountLabel={discountLabel}
            />
            <button
                className="w-full bg-green-600 text-white py-2 rounded"
                onClick={handleCreateOrder}
                disabled={orderLoading}
            >
                {orderLoading ? getTranslated('creating_order', language) : getTranslated('place_order', language)}
            </button>
            {orderError && <div className="text-red-600 text-center mt-2">{orderError}</div>}
            <button
                className="w-full mt-2 text-gray-600 underline"
                onClick={() => setStep(2)}
            >
                {getTranslated('back', language)}
            </button>
            </div>
        );
    }

    {showLoginModal && (
        <LoginModal
            onSuccess={async () => {
                setShowLoginModal(false);
                await fetchCart();
                await getAddresses(token).then(setAddresses);
                setOrderError('');
            }}
            onCancel={() => setShowLoginModal(false)}
        />
    )}

    if (orderSuccess && view === 'success') {
        return (
            <SuccessPage
                setView={view}
                order={orderSuccess}
                onGoHome={() => setView('home')}
            />
        );
    }
}