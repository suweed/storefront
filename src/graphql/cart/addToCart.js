import axios from 'axios';

export async function addToCart(cartId, parentSku, simpleSku, quantity = 1, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data } = await axios.post('/graphql', {
    query: `
      mutation {
        addProductsToCart(
          cartId: "${cartId}"
          cartItems: [
            {
              quantity: "${quantity}"
              parent_sku: "${parentSku}"
              sku: "${simpleSku}"
            }
          ]
        ) {
          cart {
            itemsV2 {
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
              total_count
              page_info {
                page_size
                current_page
                total_pages
              }
            }
            prices {
              discounts {
                amount {
                  value
                }
                applied_to
                label
              }
              grand_total {
                value
              }
            }
          }
          user_errors {
            code
            message
          }
        }
      }
    `
  }, { headers });

  if (data.errors && data.errors.length > 0) {
    throw new Error(data.errors.map(e => e.message).join(', '));
  }

  return data.data.addProductsToCart.cart.itemsV2;
}