import axios from 'axios';

export async function setShippingAddress(cartId, address, token) {
    console.log('Setting shipping address:', cartId, address);

    let query = '';

    if (address.customer_address_id) {
        query = `
          mutation {
            setShippingAddressesOnCart(
              input: {
                cart_id: "${cartId}"
                shipping_addresses: [
                  {
                    customer_address_id: ${address.customer_address_id}
                  }
                ]
              }
            ) {
              cart {
                shipping_addresses {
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
                  available_shipping_methods{
                    carrier_code
                    carrier_title
                    method_code
                    method_title
                  }
                }
              }
            }
          }
        `;
    } else {
        const regionId = Number(address.region.region_id);
        const countryCode = String(address.country_code).toUpperCase();
        const streetArray = address.street.map(s => `"${s}"`).join(', ');

        query = `
          mutation {
            setShippingAddressesOnCart(
              input: {
                cart_id: "${cartId}"
                shipping_addresses: [
                  {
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
                ]
              }
            ) {
              cart {
                shipping_addresses {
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
                  available_shipping_methods{
                    carrier_code
                    carrier_title
                    method_code
                    method_title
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
    return data.data.setShippingAddressesOnCart.cart.shipping_addresses;
}