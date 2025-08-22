import { createContext, useContext, useEffect, useState } from 'react';
import { createCart as createCartApi } from '../graphql/cart/createEmptyCart';
import { fetchCart as fetchCartApi } from '../graphql/cart/fetchCart';
import { addToCart as addToCartApi } from '../graphql/cart/addToCart';
import { removeFromCart as removeFromCartApi } from '../graphql/cart/removeItemFromCart';
import Swal from 'sweetalert2';

export const CartContext = createContext();

export const CartProvider = ({ children, token, isLoggedIn }) => {
  const [cartId, setCartId] = useState(null);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const ensureCart = async () => {
    if (!cartId) {
      if (!isLoggedIn) {
        const newCartId = await createCartApi();
        updateCartId(newCartId);
        return newCartId;
      } else {
        const newCartId = await createCartApi(token);
        updateCartId(newCartId);
        return newCartId;
      }
    }
    return cartId;
  };

  useEffect(() => {
    const storedCartId = sessionStorage.getItem('cartId');
    if (storedCartId) {
      setCartId(storedCartId);
    } else {
      handleCreateCart();
    }
  }, [isLoggedIn, token]);

  useEffect(() => {
    if (cartId) {
      fetchCart();
    }
    // eslint-disable-next-line
  }, [cartId, token]);

  const handleCreateCart = async () => {
    setLoading(true);
    const newCartId = isLoggedIn && token
    ? await createCartApi(token)
    : await createCartApi();
    updateCartId(newCartId);
    await fetchCartApi(newCartId, token).then(setCart);
    setLoading(false);
  };

  const fetchCart = async () => {
    const id = await ensureCart();
    if (!id) return;
    const cartData = await fetchCartApi(id, token);
    setCart(cartData);
  };

  const addToCart = async (parentSku, simpleSku, quantity = 1) => {
    let id = cartId;

    if (!id && isLoggedIn && token) {
      id = await createCartApi(token);
      updateCartId(id);
    }

    try {
      const updatedCart = await addToCartApi(id, parentSku, simpleSku, quantity, token);
      setCart(updatedCart);
      if ((!cartId || cartId === null) && updatedCart.id) {
        updateCartId(updatedCart.id);
      }
      await fetchCart();
    } catch (error) {
      if (
        error.message.includes('cannot perform operations on cart') ||
        error.message.includes('Could not find a cart')
      ) {
        sessionStorage.removeItem('cartId');
        setCartId(null);
        setCart(null);
        try {
          let newId = null;
          if (isLoggedIn && token) {
            newId = await createCartApi(token);
            updateCartId(newId);
          }
          const updatedCart = await addToCartApi(newId, parentSku, simpleSku, quantity, token);
          setCart(updatedCart);
          if (updatedCart.id) updateCartId(updatedCart.id);
          await fetchCart();
        } catch (e) {
          await Swal.fire({
              icon: 'warning',
              title: getTranslated('no_cannot_add_to_cart_title', language),
              text: getTranslated('no_cannot_add_to_cart_text', language),
              confirmButtonText: getTranslated('ok', language),
          });
        }
      } else {
        await Swal.fire({
            icon: 'warning',
            title: getTranslated('no_cannot_add_to_cart_title', language),
            text: getTranslated('no_cannot_add_to_cart_text', language),
            confirmButtonText: getTranslated('ok', language),
        });
      }
    }
  };

  const removeFromCart = async (itemId) => {
    const id = await ensureCart();
    if (!id) return;
    try {
      const updatedCart = await removeFromCartApi(id, itemId, token);
      setCart(updatedCart);
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  const updateCartId = (newCartId) => {
    sessionStorage.setItem('cartId', newCartId);
    setCartId(newCartId);
  };

  const resetCart = async () => {
    sessionStorage.removeItem('cartId');
    setCartId(null);
    setCart(null);
    await handleCreateCart();
  };

  return (
    <CartContext.Provider value={{
      cartId,
      setCartId,
      cart,
      loading,
      fetchCart,
      addToCart,
      removeFromCart,
      updateCartId,
      resetCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);