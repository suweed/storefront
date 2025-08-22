import axios from 'axios';

export async function removeFromCart(cartId, itemId, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        removeItemFromCart(
          input: {
            cart_id: "${cartId}"
            cart_item_id: ${itemId}
          }
        ) {
          cart {
            items {
              id
              uid
              prices {
                total_item_discount {
                  value
                }
                price {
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
              }
              quantity
            }
            applied_coupons {
              code
            }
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
                value
              }
            }
          }
        }
      }
    `
  }, { headers });
  return data.data.removeItemFromCart.cart;
}