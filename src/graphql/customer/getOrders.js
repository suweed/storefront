import axios from 'axios';

export async function getOrders(token, filter = {}) {

  const filterStr = filter.number
    ? `number: { eq: "${filter.number}" }`
    : '';
  const query = `
    query {
      customer {
        orders(
          filter: { ${filterStr} }
        ) {
          items {
            order_number
            created_at
            status
            shipping_address {
              firstname
              lastname
              street
              city
              region
              region_id
              postcode
              country_code
              telephone
            }
            payment_methods {
              name
            }
            items {
              product_name
              product_sku
              product_sale_price {
                value
                currency
              }
              quantity_ordered
              product {
                name
                image {
                  url
                }
              }
            }
            grand_total
            total {
                subtotal {
                    value
                }
                discounts {
                    label
                    amount {
                        value
                    }
                }
                total_shipping {
                    value
                }
                total_tax {
                    value
                }
            }
          }
          total_count
          page_info {
            current_page
            page_size
            total_pages
          }
        }
      }
    }
  `;
  const { data } = await axios.post('/graphql', { query }, {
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
  
  return data.data.customer.orders;
}