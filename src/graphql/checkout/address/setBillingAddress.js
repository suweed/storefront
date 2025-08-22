import axios from 'axios';

export async function setBillingAddress(cartId, address, token) {
    let query = '';

    if (address.customer_address_id) {
        query = `
          mutation {
            setBillingAddressOnCart(
              input: {
                cart_id: "${cartId}"
                billing_address: {
                  customer_address_id: ${address.customer_address_id}
                }
              }
            ) {
              cart {
                billing_address {
                  firstname
                  lastname
                  street
                  city
                  region {
                    code
                    label
                  }
                  postcode
                  telephone
                  country {
                    code
                    label
                  }
                }
              }
            }
          }
        `;
    } else {
        const regionId = Number(address.region?.region_id);
        const countryCode = String(address.country_code).toUpperCase();
        const streetArray = address.street.map(s => `"${s}"`).join(', ');

        query = `
          mutation {
            setBillingAddressOnCart(
              input: {
                cart_id: "${cartId}"
                billing_address: {
                  address: {
                    firstname: "${address.firstname}"
                    lastname: "${address.lastname}"
                    street: [${streetArray}]
                    city: "${address.city}"
                    region_id: ${regionId}
                    postcode: "${address.postcode}"
                    country_code: "${countryCode}"
                    telephone: "${address.telephone}"
                  }
                }
              }
            ) {
              cart {
                billing_address {
                  firstname
                  lastname
                  street
                  city
                  region {
                    code
                    label
                  }
                  postcode
                  telephone
                  country {
                    code
                    label
                  }
                }
              }
            }
          }
        `;
    }

    const { data } = await axios.post('/graphql', { query }, {
        headers: { Authorization: `Bearer ${token}` }
    });

    if (data.errors) throw new Error(data.errors[0].message);
    return data.data.setBillingAddressOnCart.cart.billing_address;
}