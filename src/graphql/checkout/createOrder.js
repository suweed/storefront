import axios from 'axios';

export async function createOrder(cartId, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data } = await axios.post('/graphql', {
    query: `mutation {
      placeOrder(
        input: {
          cart_id: "${cartId}"
        }
      ) {
        orderV2 {
          number
          token
        }
        errors {
          message
          code
        }
      }
    }`
  }, { headers });

  if (Object.keys(data.data.placeOrder.errors).length) throw new Error(data.data.placeOrder.errors[0].message);
  return data.data.placeOrder;
}