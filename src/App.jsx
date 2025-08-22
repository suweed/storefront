import { useState, useRef, useEffect, useContext } from 'react';
import MainLayout from './layouts/MainLayout';
import { LoadingProvider } from './context/LoadingContext';
import { useTheme } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { useUser, UserProvider } from './context/UserContext';
import { useCart } from './context/CartContext';
import { CartProvider } from './context/CartContext';
import { ConfigurablesProvider } from './context/ConfigurablesContext';
import { CategoriesProvider } from './context/CategoriesContext';
import LoadingOverlay from './components/common/LoadingOverlay';
import Home from './components/Home';
import ProfilePage from './components/account/myProfile/ProfilePage';
import OrderDetail from './components/account/myProfile/OrderDetail';
import { createCart } from './graphql/cart/createEmptyCart';
import ResultPage from './components/catalog/ResultPage';
import { fetchProductsByCategory } from './graphql/catalog/fetchProductsByCategory';
import { fetchProductsBySearch } from './graphql/catalog/fetchProductsBySearch';
import Checkout from './components/checkout/Checkout';
import ProductDetail from './components/catalog/ProductDetail';
import SuccessPage from './components/checkout/SuccessPage';
import { validateSession } from './graphql/customer/validateSession';
import { NotificationsProvider } from './context/NotificationsContext';

import './App.css';

function AppContent() {
  const [view, setView] = useState('home');
  const [category, setCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [backView, setBackView] = useState('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [order, setOrder] = useState(null);
  const cartProviderRef = useRef();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { token, setUser, isLoggedIn } = useUser();
  const { cartId, setCartId, fetchCart } = useCart();

  useEffect(() => {
    const cartId = sessionStorage.getItem('cartId');
    if (!isLoggedIn && !cartId) {
      createCart().then(newCartId => {
        if (cartProviderRef.current && cartProviderRef.current.updateCartId) {
          cartProviderRef.current.updateCartId(newCartId);
        }
      });
    }
  }, [isLoggedIn]);

  useEffect(() => {
    async function initSession() {
      if (token) {
        try {
          const user = await validateSession(token);
          setUser(user);
          await fetchCart(token);
        } catch {
          setUser(null);
          const guestCartId = await createCart();
          setCartId(guestCartId);
        }
      } else {
        const guestCartId = await createCart();
        setCartId(guestCartId);
      }
    }
    initSession();
  }, [token, setUser, setCartId]);

  return (
    <MainLayout
      view={view}
      setView={setView}
      setCategory={setCategory}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
    >
      {view === 'home' && (
        <Home
          setView={setView}
          setSelectedProduct={setSelectedProduct}
          setBackView={() => setBackView('home')}
        />
      )}
      {view === 'myProfile' && (
        <ProfilePage setView={setView} setSelectedOrder={setSelectedOrder} />
      )}
      {view === 'orderDetail' && selectedOrder && (
        <OrderDetail order={selectedOrder} setView={setView} />
      )}
      {view === 'result' && (
        <ResultPage
          categoryId={category?.id}
          categoryName={category?.name}
          fetcher={(searchTerm) ? fetchProductsBySearch : fetchProductsByCategory}
          setView={setView}
          setSelectedProduct={setSelectedProduct}
          setBackView={() => setBackView('result')}
          search={searchTerm}
        />
      )}
      {view === 'productDetail' && selectedProduct && (
        <ProductDetail
          productId={selectedProduct}
          setView={setView}
          backView={backView}
        />
      )}
      {view === 'checkout' && (<Checkout setView={setView} setOrder={setOrder} />)}
      {view === 'success' && (<SuccessPage setView={setView} order={order} />)}
    </MainLayout>
  );
}

function AppProviders({ children }) {
  const { token, isLoggedIn } = useUser();
  const cartProviderRef = useRef();

  return (
    <CartProvider ref={cartProviderRef} token={token} isLoggedIn={isLoggedIn}>
      <ConfigurablesProvider>
        <CategoriesProvider>
          {children}
        </CategoriesProvider>
      </ConfigurablesProvider>
    </CartProvider>
  );
}

function App() {
  const { theme } = useTheme();

  return (
    <LoadingProvider>
      <UserProvider>
        <LanguageProvider>
          <NotificationsProvider theme={theme}>
            <AppProviders>
              <LoadingOverlay />
              <AppContent />
            </AppProviders>
          </NotificationsProvider>
        </LanguageProvider>
      </UserProvider>
    </LoadingProvider>
  );
}

export default App;