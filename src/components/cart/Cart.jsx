import { XMarkIcon, TrashIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';
import { useState, useEffect } from 'react';
import { useConfigurables } from '../../context/ConfigurablesContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationsContext';
import { getTranslated } from '../common/getTranslated';
import EditCartItemModal from './EditCartItemModal';
import CartPromoAlert from './CartPromoAlert';
import CheckoutTotals from './../checkout/CheckoutTotals';
import Swal from 'sweetalert2';

export default function Cart({ onClose, setView }) {
  const { cart, loading, removeFromCart, fetchCart, addToCart } = useCart();
  const [editingItem, setEditingItem] = useState(null);
  const { configurables } = useConfigurables();
  const [open, setOpen] = useState(false);
  const { language } = useLanguage();
  const { createNotification } = useNotifications();

  useEffect(() => {
    setOpen(true);
    return () => setOpen(false);
  }, []);

  const handleEdit = (item) => {
    const configurable = configurables.find(cfg =>
      Array.isArray(cfg.variants) &&
      cfg.variants.some(v => v.product.sku === item.product.sku)
    );
    if (configurable) {
      setEditingItem({ ...item, configurable });
    } else {
      setEditingItem(item);
    }
  };

  const handleSaveEdit = async (selectedOptions, quantity) => {
    if (!editingItem || !editingItem.configurable) return;

    await removeFromCart(editingItem.id);

    const variant = editingItem.configurable.variants.find(v =>
      Object.entries(selectedOptions).every(
        ([code, value]) =>
          v.attributes.some(attr => attr.code === code && attr.value_index === Number(value))
      )
    );
    const simpleSku = variant?.product?.sku;
    if (!simpleSku) {
      await Swal.fire({
        icon: 'warning',
        title: getTranslated('no_selected_varian_title', language),
        text: getTranslated('no_selected_varian_text', language),
        confirmButtonText: getTranslated('ok', language),
      });
      return;
    }

    await addToCart(editingItem.configurable.sku, simpleSku, quantity);
    await fetchCart();
    setEditingItem(null);
    createNotification('success', getTranslated('update_cart_success', language));
  };

  const errorMap = {
    "The cart doesn't contain the item": 'cart_item_not_found_or_session_expired',
    "The current user cannot perform operations on cart": 'cart_item_not_found_or_session_expired',
    "Could not find a cart": 'cart_item_not_found_or_session_expired',
    "authorization": 'cart_fail_authorized',
    "not authorized": 'cart_fail_authorized',
  };

  const handleRemove = async (itemId) => {
    const result = await Swal.fire({
      title: getTranslated('confirm_remove_title', language),
      text: getTranslated('confirm_remove_text', language),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: getTranslated('confirm_remove_yes', language),
      cancelButtonText: getTranslated('confirm_remove_no', language),
    });

    if (result.isConfirmed) {
      const removeResult = await removeFromCart(itemId);
      if (removeResult.success) {
        createNotification('success', getTranslated('remove_cart_success', language));
      } else {
        let errorKey = null;
        if (removeResult.error?.message) {
          errorKey = Object.keys(errorMap).find(key =>
            removeResult.error.message.includes(key)
          );
        }
        if (errorKey) {
          createNotification('error', getTranslated(errorMap[errorKey], language));
        } else {
          createNotification('error', removeResult.error?.message || getTranslated('cart_item_not_found_or_session_expired', language));
        }
      }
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
      Gray: '#9e9e9e',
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
  
  const shippingCost = cart?.shipping_addresses?.[0]?.selected_shipping_method?.amount?.value || 0;
  const cartSubTotal = cart?.prices?.subtotal_including_tax?.value || 0;
  const cartTotal = cart?.prices?.grand_total?.value || 0;
  const discount = cart?.prices?.discounts?.[0]?.amount?.value || 0;
  const discountLabel = cart?.prices?.discounts?.[0]?.label || '';
  const totalWithShipping = cartTotal;

  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity duration-300 ${
        open ? 'bg-black/40' : 'pointer-events-none opacity-0'
      }`}
      style={{
        backgroundColor: 'var(--overlay-bg)',
      }}
    >
      <div
        className={`
          fixed top-0 left-0 h-full w-3/4 shadow-lg z-20 p-4
          bg-white dark:bg-gray-800
          transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-color)',
          borderRight: '1px solid var(--border-color)'
        }}
      >
        <button
          onClick={() => {
            setOpen(false);
            setTimeout(onClose, 300);
          }}
          className="mb-4 text-lg float-right"
        >
          <XMarkIcon className="w-6 h-6" style={{ color: 'var(--text-color)' }} />
        </button>
        <div className='content-cart flex flex-col h-full mt-10'>
          <h2 className="text-lg font-semibold mb-2">{getTranslated('cart_title', language)}</h2>
          {loading && <p>{getTranslated('loading', language)}</p>}
          {!loading && (!cart || cart.items.length === 0) && <p>({getTranslated('mini_cart_empty', language)})</p>}
          {!loading && cart && cart.items.length > 0 && (
            <ul
              className="overflow-y-auto"
              style={{ maxHeight: '540px', minHeight: '60px' }}
            >
              {cart.items.map(item => {
                const itemTotal = item.prices?.price.value * item.quantity;
                const itemDiscount = item.prices?.total_item_discount.value * item.quantity;
                const hasDiscount = item.prices?.total_item_discount.value > 0;
                return (
                  <li key={item.id} className="w-[60vw] mb-2 flex items-center">
                    <img
                      src={item.product.image?.url || 'https://picsum.photos/200/300?random=1'}
                      alt={item.product.name}
                      className="w-20 h-20 mr-2"
                    />
                    <div className="flex-1">
                      <div className='font-semibold text-base leading-6'>{item.product.name}</div>
                      {renderConfigurableOptions(item, configurables)}
                      <div className='flex justify-between text-sm text-gray-600'>
                        <div>x {item.quantity}</div>
                        <div className='font-bold text-sm'>
                          $ {item.prices?.price.value}
                          <span className="ml-1 text-xs text-gray-500">{getTranslated('each', language)}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="font-bold text-gray-500 text-sm">
                          $ {(itemTotal).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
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
                    <button
                      className="ml-2 text-blue-600"
                      title={ getTranslated('edit', language) }
                      onClick={() => handleEdit(item)}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="ml-2 text-red-600"
                      title={ getTranslated('remove', language) }
                      onClick={() => handleRemove(item.id)}
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          
          {cart && (
            <CartPromoAlert
              subtotal={cartSubTotal}
              total={totalWithShipping}
              discountApplied={discount}
            />
          )}

          <div className="mt-4">
            {!loading && (cart && cart.items.length !== 0) &&
              <CheckoutTotals
                  subtotal={cartSubTotal}
                  shipping={shippingCost}
                  total={totalWithShipping}
                  discount={discount}
                  discountLabel={discountLabel}
              />
            }
          </div>

          {cart && cart.items.length > 0 && (
            <button
              className="w-full mt-4 bg-green-600 text-white py-2 rounded"
              onClick={() => {
                  setView('checkout');
                  setOpen(false);
                }
            }
            >
              {getTranslated('checkout_button_text', language)}
            </button>
          )}
        </div>
        {editingItem && (
          <EditCartItemModal
            open={!!editingItem}
            onClose={() => setEditingItem(null)}
            item={editingItem}
            configurable={editingItem.configurable}
            onSave={handleSaveEdit}
          />
        )}
      </div>
    </div>
  )
}