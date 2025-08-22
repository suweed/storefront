import { getCustomerInfo } from './getCustomerInfo';

export async function validateSession(token) {
  try {
    await getCustomerInfo(token);
    return true;
  } catch (err) {
    if (err.message === 'SESSION_EXPIRED') return false;
    return true; // Otros errores no invalidan la sesión
  }
}