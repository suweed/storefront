import axios from 'axios';

export async function setPaymentMethod(cartId, code, token) {
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        setPaymentMethodOnCart(
          input: {
            cart_id: "${cartId}"
            payment_method: {
              code: "${code}"
            }
          }
        ) {
          cart {
            selected_payment_method {
              code
            }
          }
        }
      }
    `
  }, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.setPaymentMethodOnCart.cart.selected_payment_method;
}