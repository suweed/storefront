import { useEffect, useRef, useState, useContext } from 'react';
import { UserCircleIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useUser } from '../../context/UserContext';
import { useCart } from '../../context/CartContext';
import { NotificationsContext } from '../../context/NotificationsContext';
import LoginModal from './LoginModal';
import { validateSession } from '../../graphql/customer/validateSession';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

function MiniAccount({ isOpen, onClose, view, setView, asDropdown, onShowLogin }) {
    const menuRef = useRef();
    const { isLoggedIn, logout, token } = useUser();
    const [showLogin, setShowLogin] = useState(false);
    const { resetCart } = useCart();
    const { language } = useLanguage();
    const notifications = useContext(NotificationsContext);

    useEffect(() => {
        if (isOpen && isLoggedIn && token) {
            validateSession(token).then(valid => {
                if (!valid) {
                    logout();
                    resetCart();
                }
            });
        }
    }, [isOpen, isLoggedIn, token, logout, resetCart]);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);
    
    return (
        <>
            {showLogin && (
                <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
            )}
            <div
                ref={menuRef}
                className={`w-40 rounded-md shadow-lime-300transition-transform duration-300 ${
                    isOpen ? 'translate-y-0' : '-translate-y-2 pointer-events-none opacity-0'
                }`}
            >
                <div className="py-1">
                    {isLoggedIn ? (
                        <>
                            <button
                                onClick={() => {
                                    setView && setView('myProfile');
                                    onClose();
                                }}
                                className="w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                            >
                                <UserCircleIcon className="w-5 h-5 mr-2" />
                                {getTranslated('my_profile', language)}
                            </button>
                            <button
                                onClick={async () => {
                                    logout();
                                    await resetCart();
                                    onClose();
                                    notifications.createNotification('success', getTranslated('logout_message_success', language));
                                }}
                                className="w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                            >
                                <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                                {getTranslated('logout', language)}
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => {
                                if (onShowLogin) onShowLogin();
                                onClose();
                            }}
                            className="w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                        >
                            <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                            {getTranslated('login', language)}
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}

export default MiniAccount;