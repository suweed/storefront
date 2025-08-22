import { useState } from 'react';
import { UserCircleIcon, ShoppingBagIcon, MapIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import CustomerInfo from './CustomerInfo';
import Addresses from './Addresses';
import Orders from './Orders';
import { useLanguage } from '../../../context/LanguageContext';
import { getTranslated } from '../../common/getTranslated';

const menuOptions = [
    { key: 'information', icon: UserCircleIcon },
    { key: 'addresses', icon: MapIcon },
    { key: 'orders', icon: ShoppingBagIcon  },
];
function ProfilePage({ setView, setSelectedOrder }) {
    const [selected, setSelected] = useState('information');
    const [menuOpen, setMenuOpen] = useState(false);
    const { language } = useLanguage();

    const handleMenuClick = (key) => {
        setSelected(key);
        setMenuOpen(false);
    };

    return (
        <div className="flex min-h-[100vh]">
            <aside
                className={`
                    relative flex flex-col shadow rounded-l-lg pt-4 pb-4
                    transition-all duration-300
                    ${menuOpen ? 'w-44 md:w-56' : 'w-14'}
                `}
                style={{
                    background: 'var(--bg-color-dark)',
                    color: 'var(--header-text)',
                    borderLeft: '1px solid var(--border-color)'
                }}
            >
                <button
                    className={`
                        absolute top-2 -right-3 z-10 bg-blue-600 text-white rounded-full pl-[0.5px] shadow
                        border border-blue-700 transition
                        ${menuOpen ? '' : ''}
                    `}
                    style={{ width: 24, height: 24 }}
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label={menuOpen ? 'Minimizar menú' : 'Expandir menú'}
                >
                    {menuOpen ? <ChevronLeftIcon className="w-5 h-5" /> : <ChevronRightIcon className="w-5 h-5" />}
                </button>
                <nav className="flex flex-col gap-1 mt-6">
                    {menuOptions.map(opt => (
                        <button
                        key={opt.key}
                        onClick={() => handleMenuClick(opt.key)}
                        className={`
                            flex items-center justify-center md:justify-start
                            px-2 py-2 rounded mb-1 font-medium transition
                            ${selected === opt.key
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-blue-200 dark:hover:bg-gray-700'}
                            ${menuOpen ? 'w-full' : 'w-10 mx-auto'}
                        `}
                        style={{
                            color: 'var(--text-color)',
                            minHeight: 40,
                        }}
                        >
                        <opt.icon className="w-5 h-5" />
                        {menuOpen && <span className="ml-3">{getTranslated(opt.key, language)}</span>}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Contenedor de contenido */}
            <section
                className="flex-1 p-4 md:p-8 rounded-r-lg shadow"
                style={{
                    background: 'var(--header-bg)',
                    color: 'var(--header-text)',
                    borderRight: '1px solid var(--border-color)'
                }}
            >
                {selected === 'information' && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">{getTranslated('information', language)}</h2>
                        <CustomerInfo />
                    </div>
                )}
                {selected === 'addresses' && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">{getTranslated('addresses', language)}</h2>
                        <Addresses />
                    </div>
                )}
                {selected === 'orders' && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">{getTranslated('orders', language)}</h2>
                        <Orders setView={setView} setSelectedOrder={setSelectedOrder} />
                    </div>
                )}
            </section>
        </div>
    );
}

export default ProfilePage;