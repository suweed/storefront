import axios from 'axios';

export async function fetchCart(cartId, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        cart(cart_id: "${cartId}") {
          email
          id
          is_virtual
          items {
            id
            uid
            prices {
              total_item_discount {
                value
              }
              price {
                currency
                value
              }
              discounts {
                label
                amount {
                  value
                }
              }
            }
            product {
              name
              sku
              image {
                url
                label
              }
              price_range {
                minimum_price {
                  regular_price { value currency }
                  final_price { value currency }
                }
              }
            }
            errors {
              message
            }
            quantity
          }
          applied_coupons {
            code
          }
          total_quantity
          prices {
            discounts {
              amount {
                value
              }
              applied_to
              label
            }
            subtotal_excluding_tax {
              currency
              value
              __typename
            }
            subtotal_including_tax {
              currency
              value
              __typename
            }
            grand_total {
              currency
              value
            }
          }
          shipping_addresses {
            firstname
            lastname
            street
            city
            region {
              code
              label
            }
            country {
              code
              label
            }
            postcode
            telephone
            available_shipping_methods {
                amount {
                    currency
                    value
                }
                available
                carrier_code
                carrier_title
                method_code
                method_title
                price_excl_tax {
                    value
                    currency
                }
                price_incl_tax {
                    value
                    currency
                }
            }
            selected_shipping_method {
              amount {
                value
                currency
              }
              carrier_code
              carrier_title
              method_code
              method_title
            }
          }
          billing_address {
            firstname
            lastname
            street
            city
            region {
              code
              label
            }
            country {
              code
              label
            }
            postcode
            telephone
          }
          selected_payment_method {
            code
            title
          }
        }
      }
    `
  }, { headers });
  return data.data.cart;
}