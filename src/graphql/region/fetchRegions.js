import axios from 'axios';

export async function fetchRegions(countryCode = "MX") {
  const { data } = await axios.post('/graphql', {
    query: `
      query {
        country(id: "${countryCode}") {
          available_regions {
            id
            code
            name
          }
        }
      }
    `
  });
  return data.data.country?.available_regions || [];
}