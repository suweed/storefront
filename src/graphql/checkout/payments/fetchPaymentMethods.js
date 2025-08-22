import axios from 'axios';

export async function fetchPaymentMethods(cartId, token) {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        cart(cart_id: "${cartId}") {
          available_payment_methods {
            code
            title
          }
        }
      }
    `
  }, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.cart.available_payment_methods || [];
}