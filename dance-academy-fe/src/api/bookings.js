import axios from 'axios';
import config from '../../config.json';
import TokenService from './token';

export const getBookingsByUserId = async (userId) => {
  const token = TokenService.getAccessToken();
  const response = await axios.get(`${config.baseUrl}/bookings/user/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const cancelBooking = async (bookingId) => {
  const token = TokenService.getAccessToken();
  await axios.put(`${config.baseUrl}/bookings/cancel`, { bookingId }, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
