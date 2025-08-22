import axios from 'axios';

export async function addAddress(token, address) {
  const regionBlock = `
    region: {
      region_id: ${address.region.region_id},
      region: "${address.region.region}",
      region_code: "${address.region.region_code}"
    }
  `;

  const streetArray = address.street.map(s => `"${s}"`).join(', ');

  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        createCustomerAddress(
          input: {
            firstname: "${address.firstname}"
            lastname: "${address.lastname}"
            street: [${streetArray}]
            city: "${address.city}"
            ${regionBlock}
            postcode: "${address.postcode}"
            country_code: MX
            telephone: "${address.telephone}"
            default_shipping: ${!!address.default_shipping}
            default_billing: ${!!address.default_billing}
          }
        ) {
          id
        }
      }
    `
  }, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.createCustomerAddress;
}