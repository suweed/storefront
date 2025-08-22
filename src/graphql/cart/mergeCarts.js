import axios from 'axios';

export async function mergeCarts(sourceCartId, destinationCartId, token) {
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        mergeCarts(
          source_cart_id: "${sourceCartId}",
          destination_cart_id: "${destinationCartId}"
        ) {
          id
        }
      }
    `
  }, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return data.data.mergeCarts.id;
}