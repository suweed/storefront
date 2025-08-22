import axios from 'axios';

export async function getAddresses(token) {
    const { data } = await axios.post('/graphql', {
      query: `
        query {
          customer {
            addresses {
              id
              firstname
              lastname
              street
              city
              region {
                region
                region_id
                region_code
              }
              postcode
              country_code
              telephone
              default_shipping
              default_billing
            }
          }
        }
      `
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (data.errors) {
        const isAuthError = data.errors.some(
            err =>
                err.message?.toLowerCase().includes("isn't authorized") ||
                err.extensions?.category === 'graphql-authorization'
        );
        if (isAuthError) {
            throw new Error('SESSION_EXPIRED');
        }
        throw new Error(data.errors[0].message);
    }

    return data.data.customer.addresses;
}