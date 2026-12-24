/**
 * Shared helper for calling the backend API.
 * REACT_APP_API_BASE_URL must be set when building for production. Without it,
 * the public pages show the content bundled with the site.
 */
const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000/api/v1');

// An error without a status means the backend could not be reached at all
export const request = async (path, { method = 'GET', body, token } = {}) => {
  if (!API_BASE_URL) throw new Error('The backend address is not configured.');

  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: isForm ? body : body && JSON.stringify(body)
    });
  } catch (err) {
    throw new Error('Cannot reach the server. Please check that the backend is running.');
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(payload?.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    error.details = payload?.errors || [];
    throw error;
  }
  return payload?.data;
};
