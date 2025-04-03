import config from "../../config.json";

// Fetch categories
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

// Create category
export const createCategory = async (category) => {
  try {
    const response = await fetch(`${config.baseUrl}/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(category),
    });
    if (!response.ok) {
      throw new Error("Failed to create category: " + response.statusText);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating category:", error);
    throw error;
  }
};

// Update category
export const updateCategory = async (id, updatedCategory) => {
  try {
    const response = await fetch(`${config.baseUrl}/categories/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedCategory),
    });
    if (!response.ok) {
      throw new Error("Failed to update category: " + response.statusText);
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
};

// Delete category
export const deleteCategory = async (id) => {
  try {
    const response = await fetch(`${config.baseUrl}/categories/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete category: " + response.statusText);
    }
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
};
