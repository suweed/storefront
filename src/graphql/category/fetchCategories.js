import axios from 'axios';

export async function fetchCategories() {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        category(id: 42) {
          id
          uid
          name
          url_path
          children {
            id
            uid
            name
            url_path
            children {
              id
              uid
              name
              url_path
              products {
                total_count
              }
            }
            products {
              total_count
            }
          }
          products {
            total_count
          }
        }
      }
    `
  });
  
  // Transformamos la respuesta para mantener la estructura esperada
  return data.data.category ? [data.data.category] : [];
}