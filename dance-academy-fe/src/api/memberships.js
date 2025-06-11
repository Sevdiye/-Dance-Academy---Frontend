import axios from 'axios';

import config from "../../config.json";

export const fetchMemberships = async () => {
  try {
    const response = await axios.get(`${config.baseUrl}/memberships`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch memberships", error);
    return [];
  }
};
export const createMembership = async (membership) => {
  const response = await axios.post(config.baseUrl, membership);
  return response.data;
};

export const updateMembership = async (id, membership) => {
  await axios.put(`${config.baseUrl}/${id}`, membership);
};

export const deleteMembership = async (id) => {
  await axios.delete(`${config.baseUrl}/${id}`);
};