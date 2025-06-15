import axios from 'axios';
import config from '../../config.json'; 
import TokenService from './token';

export const fetchDanceClasses = async () => {
  try {
    const response = await axios.get(`${config.baseUrl}/dance-classes`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch dance classes", error);
    return [];
  }
};

export const fetchAvailableSpots = async (danceClassId) => {
  try {
    const response = await axios.get(`${config.baseUrl}/dance-classes/${danceClassId}/available-spots`);
    return response.data; 
  } catch (error) {
    console.error("Failed to fetch available spots", error);
    return 0;
  }
};

export const bookDanceClass = async (userId, danceClassId) => {
  try {
    const token = TokenService.getAccessToken();
    if (!token) throw new Error('No token available');

    const response = await axios.post(`${config.baseUrl}/bookings`, {
      userId,
      danceClassId
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Failed to book dance class", error);
    throw error;
  }
};

export const notifyMeForClass = async (userId, danceClassId) => {
  try {
    const token = TokenService.getAccessToken();
    if (!token) throw new Error('No token available');

    const response = await axios.post(`${config.baseUrl}/bookings/waiting`, {
       userId,
      danceClassId
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Failed to create waiting booking", error);
    throw error;
  }
};

export const createDanceClass = async (classData) => {
  try {
    const token = TokenService.getAccessToken();
    if (!token) throw new Error('No token available');

    const response = await axios.post(`${config.baseUrl}/dance-classes`, classData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    console.error("Failed to create dance class", error);
    throw error;
  }
};

export const updateDanceClass = async (id, data) => {
  const res = await fetch(`/api/dance-classes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update class');
};

export const deleteDanceClass = async (id) => {
  const res = await fetch(`/api/dance-classes/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete class');
};

export const fetchDanceClassById = async (danceClassId) => {
  try {
    const response = await axios.get(`${config.baseUrl}/dance-classes/${danceClassId}`);
    return response.data; 
  } catch (error) {
    console.error("Failed to fetch dance class", error);
    return 0;
  }
};
