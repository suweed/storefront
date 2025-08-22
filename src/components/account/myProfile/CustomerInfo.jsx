import { useEffect, useState } from 'react';
import { useUser } from '../../../context/UserContext';
import LoginModal from '../LoginModal';
import { getCustomerInfo } from '../../../graphql/customer/getCustomerInfo';
import { useLanguage } from '../../../context/LanguageContext';
import { getTranslated } from '../../common/getTranslated';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function CustomerInfo() {
  const { token } = useUser();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { language } = useLanguage();
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    getCustomerInfo(token)
    .then(res => setInfo(res))
    .catch(err => setError(err.message))
    .finally(() => setLoading(false));
  }, [token]);

  if (!token) return <div className="text-red-500">{getTranslated('not_logged_in', language)}</div>;
  if (loading) return <div>{getTranslated('loading_info', language)}</div>;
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
  if (error) return <div className="text-red-500">{error}</div>;
  if (!info) return null;

  return (
    <div>
      <div className="mb-2"><b>{getTranslated("name", language)}:</b> {info.firstname} {info.lastname}</div>
      <div className="mb-2"><b>{getTranslated("email", language)}:</b> {info.email}</div>
      {info.date_of_birth && <div className="mb-2"><b>{getTranslated("date_of_birth", language)}:</b> {info.date_of_birth}</div>}
      {info.gender && <div className="mb-2"><b>{getTranslated("gender", language)}:</b> {info.gender === 1 ? 'Hombre' : info.gender === 2 ? 'Mujer' : 'Otro'}</div>}
      <div className="mb-2"><b>{}{getTranslated("is_subscribed_newsletter", language)}:</b> {info.is_subscribed ? 'Sí' : 'No'}</div>
      {info.created_at && <div className="mb-2"><b>{getTranslated("created_at", language)}:</b> {formatDate(info.created_at)}</div>}
    </div>
  );
}

export default CustomerInfo;