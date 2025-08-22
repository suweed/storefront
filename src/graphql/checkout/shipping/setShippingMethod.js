import axios from 'axios';

export async function setShippingMethod(cartId, carrierCode, methodCode, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        setShippingMethodsOnCart(
          input: {
            cart_id: "${cartId}"
            shipping_methods: [
              {
                carrier_code: "${carrierCode}"
                method_code: "${methodCode}"
              }
            ]
          }
        ) {
          cart {
            shipping_addresses {
              selected_shipping_method {
                carrier_code
                method_code
              }
            }
          }
        }
      }
    `
  }, { headers });
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.setShippingMethodsOnCart.cart;
}