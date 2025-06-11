import TokenService from "./token";
import config from "../../config.json";


export const fetchCategories = async () => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to fetch categories: " + errorText);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};

export const fetchCategoryById = async (categoryId) => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories/${categoryId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to fetch category: " + errorText);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching category:", error);
    throw error;
  }
};

// Other functions (already present)
export const createCategory = async (category) => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(category),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to create category: " + errorText);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating category:", error);
    throw error;
  }
};

export const updateCategory = async (id, updatedCategory) => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(updatedCategory),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to update category: " + errorText);
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
};

export const deleteCategory = async (id) => {
  const token = TokenService.getAccessToken();
  try {
    const response = await fetch(`${config.baseUrl}/categories/${id}`, {
      method: "DELETE",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Failed to delete category: " + errorText);
    }
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
};
