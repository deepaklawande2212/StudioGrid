const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Request failed');
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getUsers: () => request('/auth/users'),

  getStudios: ({ city = '', setType = '', maxRate = '' } = {}) => {
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (setType && setType !== 'ALL') params.set('setType', setType);
    if (String(maxRate).trim()) params.set('maxRate', String(maxRate).trim());
    const qs = params.toString();
    return request(`/studios${qs ? `?${qs}` : ''}`);
  },
  getOwnerStudios: (ownerId) => request(`/studios/owner/${ownerId}`),
  createStudio: (data) => request('/studios', { method: 'POST', body: JSON.stringify(data) }),
  deleteStudio: (id) => request(`/studios/${id}`, { method: 'DELETE' }),

  createBooking: (data) => request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  payBooking: (id, paymentMethod = 'UPI') =>
    request(`/bookings/${id}/pay`, { method: 'POST', body: JSON.stringify({ paymentMethod }) }),
  getCreatorBookings: (creatorId) => request(`/bookings/creator/${creatorId}`),
  getOwnerBookings: (ownerId) => request(`/bookings/owner/${ownerId}`),
  getAllBookings: () => request('/bookings'),
  updateBookingStatus: (id, status) =>
    request(`/bookings/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};