import { useState, useRef, useEffect } from 'react'
import Menu from '../components/menu/Menu'
import MiniAccount from '../components/account/MiniAccount'
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { getTranslated } from '../components/common/getTranslated';
import Cart from '../components/cart/Cart'
import { Bars3Icon, ShoppingBagIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import LoginModal from '../components/account/LoginModal';

function MainLayout({ children, view, setView, setCategory, searchTerm, setSearchTerm }) {
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMiniAccountOpen, setIsMiniAccountOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false)
  const accountBtnRef = useRef(null);
  const [isSticky, setIsSticky] = useState(false);
  const headerRef = useRef(null);
  const { cart } = useCart();
  const [showLogin, setShowLogin] = useState(false);
  const [search, setSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const { language } = useLanguage();

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      setSearchTerm(search.trim());
      setView('result');
      setIsSearching(true);
      setCategory(null);
      setSearch('');
    }
  };

  const clearSearch = () => {
    setIsSearching(false);
    setSearchTerm('');
    setSearch('');
  };

  useEffect(() => {
    if (view !== 'result') {
      setIsSearching(false);
      setSearchTerm('');
    }
  }, [view]);
  
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrollThreshold = 100;
      if (scrollY > scrollThreshold && !isSticky) {
        setIsSticky(true);
      }
      else if (scrollY <= scrollThreshold && isSticky) {
        setIsSticky(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isSticky]);

  useEffect(() => {
    if (view === 'myProfile') {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [view]);

  return (
    <div className="relative min-h-screen flex flex-col">
        <header
          ref={headerRef}
          className={`
            transition-all duration-300 ease-in-out
            max-w-2xl flex items-center justify-between p-3 shadow-lg z-20
            ${
              view === 'myProfile' ||
              view === 'orderDetail' ||
              view === 'result' ||
              view === 'checkout' ||
              view === 'productDetail' ||
              view === 'success'
                ? 'w-[100vw] fixed top-0 left-1/2 transform -translate-x-1/2'
                : isSticky
                  ? 'w-[100vw] fixed top-4 left-1/2 transform -translate-x-1/2'
                  : 'w-[90vw] fixed bottom-1/3 left-1/2 transform rounded-md -translate-x-1/2 -translate-y-1/1'
            }
          `}
          style={{
            background: 'var(--header-bg)',
            color: 'var(--header-text)',
            border: '1px solid var(--border-color)'
          }}
        >
          {/* Carrito */}
          <button onClick={() => setCartOpen(!cartOpen)} className="text-xl mr-2 relative">
            <ShoppingBagIcon className="w-6 h-6" style={{ color: 'var(--header-text)' }} />
            {cartCount > 0 && (
              <span
                className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center"
                style={{ fontSize: '0.75rem', lineHeight: '1rem' }}
              >
                {cartCount}
              </span>
            )}
          </button>
          {/* Buscador */}
          <input
            type="text"
            placeholder={getTranslated('search_input_placeholder', language)}
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            className="flex-1 mx-2 px-3 py-1 rounded border border-gray-300 focus:outline-none"
            style={{ background: 'var(--bg-color)', color: 'var(--text-color)' }}
          />
          {/* Mi cuenta */}
          <div className="relative mx-2" ref={accountBtnRef}>
            <button
              onClick={() => setIsMiniAccountOpen((v) => !v)}
              className="openMiniAccount focus:outline-none"
            >
              <UserCircleIcon className="w-6 h-6" style={{ color: 'var(--header-text)' }} />
            </button>
            {/* Dropdown solo si no hay scroll */}
            {isMiniAccountOpen && (
              <div
                className="absolute left-1/2 top-full z-30"
                style={{
                  transform: 'translateX(-60%)',
                  minWidth: 180,
                  background: 'var(--bg-color)',
                  color: 'var(--text-color)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.12)'
                }}
              >
                <MiniAccount
                  isOpen={isMiniAccountOpen}
                  onClose={() => setIsMiniAccountOpen(false)}
                  setView={setView}
                  asDropdown
                  onShowLogin={() => setShowLogin(true)}
                />
              </div>
            )}
          </div>
          {/* Menú hamburguesa */}
          <button
            className="ml-2"
            onClick={() => setIsMenuOpen(true)}
          >
            <Bars3Icon className="w-6 h-6" style={{ color: 'var(--header-text)' }} />
          </button>
        </header>
        <div className={`flex-1 min-h-screen ${view === 'myProfile' ? 'pt-15' : ''}`}>
          {children}
        </div>
        {/* Menú lateral */}
        <Menu
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          view={view}
          setView={setView}
          setCategory={setCategory}
          onClearSearch={clearSearch}
        />
        {/* carrito */}
        {cartOpen && <Cart onClose={() => setCartOpen(false)} setView={setView} />}
        {/* Modal de login */}
        <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
      </div>
  );
}

export default MainLayout;