import axios from 'axios';

export async function deleteAddress(token, addressId) {
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        deleteCustomerAddress(id: ${addressId})
      }
    `
  }, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.deleteCustomerAddress;
}