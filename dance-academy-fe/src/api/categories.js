import config from "../../config.json";  

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${config.baseUrl}/categories`); 
    if (!response.ok) {
      throw new Error("Failed to fetch categories: " + response.statusText);
    }
    const data = await response.json();
    return data; 
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};
