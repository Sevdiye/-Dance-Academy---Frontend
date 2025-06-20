import TokenService from "./token";
import config from "../../config.json";

// Fetch number of bookings per category
export const fetchBookingCountPerCategory = async () => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories/statistics/bookings-per-category`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to fetch booking count per category: " + errorText);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching booking count per category:", error);
    throw error;
  }
};

// Fetch average class occupancy per category
export const fetchAverageOccupancyPerCategory = async () => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories/statistics/average-occupancy-per-category`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to fetch average occupancy per category: " + errorText);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching average occupancy per category:", error);
    throw error;
  }
};

