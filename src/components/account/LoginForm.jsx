import { useContext, useState } from 'react';
import { loginCustomer } from '../../graphql/customer/loginCustomer';
import { mergeCarts } from '../../graphql/cart/mergeCarts';
import { fetchCustomerCart } from '../../graphql/cart/customerCart';
import { useUser } from '../../context/UserContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';
import { NotificationsContext } from '../../context/NotificationsContext';

export default function LoginForm({ onSuccess, onCancel, inline = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setToken } = useUser();
  const { fetchCart, updateCartId } = useCart();
  const { language } = useLanguage();
  const notifications = useContext(NotificationsContext);

  const getLoginErrorMessage = (message, language) => {
    const errorMap = {
      "The account sign-in was incorrect or your account is disabled temporarily. Please wait and try again later.": "login_incorrect_or_disabled",
    };
    const errorKey = errorMap[message];
    return errorKey
      ? getTranslated(errorKey, language)
      : (message || getTranslated('loginError', language));
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = await loginCustomer(email, password);
      setToken(token);

      const guestCartId = sessionStorage.getItem('cartId');
      const customerCartId = await fetchCustomerCart(token);

      let finalCartId = customerCartId;

      if (guestCartId && customerCartId && guestCartId !== customerCartId) {
        try {
          await mergeCarts(guestCartId, customerCartId, token);
          finalCartId = customerCartId;
        } catch (err) {
          sessionStorage.removeItem('cartId');
          finalCartId = customerCartId;
        }
      }

      sessionStorage.setItem('cartId', finalCartId);
      updateCartId(finalCartId);

      await fetchCart();
      if (onSuccess) {
        onSuccess();
        notifications.createNotification('success', getTranslated('loginSuccess', language));
      }
    } catch (err) {
      const errorMsg = getLoginErrorMessage(err.message, language);
      setError(errorMsg);
      notifications.createNotification('error', getTranslated('loginError', language));
      
    }
    setLoading(false);
  };

  return (
    <form
      className={`p-6 rounded shadow min-w-[320px] ${inline ? 'bg-white border' : ''}`}
      style={inline ? {} : {
        backgroundColor: 'var(--bg-color)',
        color: 'var(--text-color)',
        border: '1px solid var(--border-color)'
      }}
      onSubmit={handleLogin}
    >
      <h2 className="font-bold text-lg mb-4">{getTranslated('login', language)}</h2>
      <label className="block mb-2 text-sm">{getTranslated('email', language)}</label>
      <input
        type="email"
        title={getTranslated('email', language)}
        className="w-full mb-3 px-2 py-1 border rounded"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
      />
      <label className="block mb-2 text-sm">{getTranslated('password', language)}</label>
      <input
        type="password"
        title={getTranslated('password', language)}
        className="w-full mb-3 px-2 py-1 border rounded"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />
      {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded mt-2"
        disabled={loading}
      >
        {loading ? getTranslated('loggingIn', language) : getTranslated('Enter', language)}
      </button>
      {onCancel && (
        <button
          type="button"
          className="w-full mt-2 text-gray-600 underline"
          onClick={onCancel}
        >
          {getTranslated('cancel', language)}
        </button>
      )}
    </form>
  );
}