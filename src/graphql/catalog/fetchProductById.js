import axios from 'axios';

export async function fetchProductById(sku) {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        products(filter: { sku: { eq: "${sku}" } }) {
          items {
            id
            sku
            name
            type_id
            description { html }
            image { url }
            price_range {
              minimum_price {
                regular_price { value currency }
                final_price { value currency }
              }
            }
            media_gallery {
              url
              label
              position
              disabled
              ... on ProductVideo {
                video_content {
                  media_type
                  video_provider
                  video_url
                  video_title
                  video_description
                  video_metadata
                }
              }
            }
            ... on ConfigurableProduct {
              configurable_options {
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
        }
      }
    `
  });
  return data.data.products.items[0];
}