import axios from "axios";
import config from "../../config.json";
import TokenService from "../api/token";

export const fetchNotifications = async (filter, page, pageSize) => {
  try {
    const token = TokenService.getAccessToken(); // Retrieve the raw JWT
    if (!token) {
      throw new Error("Token is missing");
    }

    const userId = TokenService.getClaims()?.userId;

    const response = await axios.get(`${config.baseUrl}/notifications/users/${userId}`, {
      params: {
        status: filter,
        page,
        size: pageSize,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response && response.data) {
      console.log("Notifications fetched successfully:", response.data);
      return {
        notifications: response.data.content,
        totalPages: response.data.totalPages,
      };
    } else {
      console.error("No response data found.");
      throw new Error("No response data found.");
    }
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw error; // Let the caller handle the error
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const token = TokenService.getAccessToken(); // Retrieve the raw JWT
    if (!token) {
      throw new Error("Token is missing");
    }

    const response = await axios.post(
      `${config.baseUrl}/notifications/${notificationId}/mark-as-read`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      console.log("Notification marked as read successfully");
      return true;
    } else {
      console.error("Failed to mark notification as read.");
      throw new Error("Failed to mark notification as read.");
    }
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

// Fetch the count of unread notifications for a user
export const fetchUnreadCount = async (userId) => {
  try {
    const token = TokenService.getAccessToken();
    if (!token) throw new Error("Token is missing");

    const response = await axios.get(`${config.baseUrl}/notifications/unread-count`, {
      params: { userId },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response?.data !== undefined) {
      console.log("Unread count fetched successfully:", response.data);
      return response.data; 
    } else {
      throw new Error("No response data found.");
    }
  } catch (error) {
    console.error("Error fetching unread count:", error);
    throw error;
  }
};