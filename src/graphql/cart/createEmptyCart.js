// filepath: [createEmptyCart.js](http://_vscodecontentref_/2)
import axios from 'axios';

export async function createCart(token = null) {
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const { data } = await axios.post(
    '/graphql',
    {
      query: `mutation { createEmptyCart }`
    },
    { headers }
  );
  return data.data.createEmptyCart;
}