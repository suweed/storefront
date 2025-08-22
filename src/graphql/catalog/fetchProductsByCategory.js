import axios from 'axios';

export async function fetchProductsByCategory(categoryId, page = 1) {
  const pageSize = 5;
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        products(
          filter: { category_id: { eq: "${categoryId}" } }
          pageSize: ${pageSize},
          currentPage: ${page},
          sort: {name: DESC}
        ) {
          items {
            id
            name
            sku
            image { url }
            price_range {
              minimum_price {
                regular_price { value currency }
                final_price { value currency }
              }
            }
            type_id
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
    `
  });
  return data.data.products;
}