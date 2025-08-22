import axios from 'axios';

export async function loginCustomer(email, password) {
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        generateCustomerToken(email: "${email}", password: "${password}") {
          token
        }
      }
    `
  });
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.generateCustomerToken.token;
}