import axios from 'axios';

export async function getCustomerInfo(token) {
    const { data } = await axios.post('/graphql', {
        query: `
            query {
            customer {
                firstname
                lastname
                email
                date_of_birth
                gender
                created_at
                is_subscribed
            }
            }
        `
    },{
      headers: { Authorization: `Bearer ${token}` }
    });

    if (data.errors) {
        const isAuthError = data.errors.some(
            err =>
                err.message?.toLowerCase().includes("isn't authorized") ||
                err.extensions?.category === 'graphql-authorization'
        );
        console.log(isAuthError);
        if (isAuthError) {
            throw new Error('SESSION_EXPIRED');
        }

        throw new Error(data.errors[0].message);
    }

    return data.data.customer;
}