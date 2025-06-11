import config from "../../config.json";
import TokenService from "./token";
import axios from 'axios';

export const UserService = {
  getUserById: async (id) => {
    const token = TokenService.getAccessToken();
    if (!token) {
      throw new Error("Token is missing");
    }
    const response = await fetch(`${config.baseUrl}/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch account: ${response.statusText}`);
    }
    return response.json();
  }
};
export const fetchUsers = async () => {
  try {
    const response = await axios.get(`${config.baseUrl}/users`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch users", error);
    return [];
  }
};
 
