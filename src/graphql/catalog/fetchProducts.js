import axios from 'axios';

export async function fetchProducts(page = 1) {
  const pageSize = 5;
  const query = `
    {
      products(
        filter: {category_id: {eq: 41}},
        pageSize: ${pageSize},
        currentPage: ${page},
        sort: {name: DESC}
      ) {
        items {
          id
          sku
          name
          type_id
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
          ... on ConfigurableProduct {
            configurable_options {
              attribute_id
              attribute_code
              label
              values {
                value_index
                label
              }
            }
            variants {
              product {
                sku
                name
                id
              }
              attributes {
                code
                value_index
              }
            }
          }
        }
        page_info {
          total_pages
          current_page
        }
      }
    }
  `;

  const response = await axios.post('/graphql', {
    query,
  }, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response.data.data.products;
}