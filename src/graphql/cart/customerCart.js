import axios from 'axios';

export async function fetchCustomerCart(token) {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        customerCart {
          id
        }
      }
    `
  }, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return data.data.customerCart.id;
}