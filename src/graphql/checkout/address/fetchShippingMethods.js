import axios from 'axios';

export async function fetchShippingMethods(cartId, address, token) {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        cart(cart_id: "${cartId}") {
          shipping_addresses {
            available_shipping_methods {
              carrier_code
              method_code
              carrier_title
              method_title
              amount {
                value
                currency
              }
            }
          }
        }
      }
    `
  }, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  return data.data.cart.shipping_addresses[0]?.available_shipping_methods || [];
}