import { useEffect, useState } from "react";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categories";
import { jwtDecode } from "jwt-decode"; 
import { useNavigate } from 'react-router-dom';
import TokenService from '../api/token';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [updatedCategoryName, setUpdatedCategoryName] = useState("");
const navigate = useNavigate(); 
  useEffect(() => {
    const checkUserAccess = () => {
            const token = TokenService.getAccessToken();
            // 1. If no token, redirect to login
            if (!token) {
                navigate('/login');
                return;
            }

            // 2. Decode the token and check for expiration
            const decodedToken = jwtDecode(token);
            const currentTime = Date.now() / 1000;
            if (decodedToken.exp < currentTime) {
                TokenService.clear();
                navigate('/login'); // Redirect if token is expired
                return;
            }

            // 3. If user doesn't have "admin" role, redirect to /accessDenied
           if (!decodedToken.roles || !decodedToken.roles.includes("ADMIN")) {
  navigate('/accessDenied');
  return;
            }
        };

        checkUserAccess();
  const getCategories = async () => {
    try {
      const data = await fetchCategories();
      console.log("Fetched categories:", data);  
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };
  getCategories();
}, []);



  const handleCreateCategory = async () => {
    if (!newCategory.trim()) return;

    try {
      const created = await createCategory({ categoryName: newCategory.trim() });
      setCategories([...categories, created]);
      setNewCategory("");
    } catch (error) {
      console.error("Error creating category:", error);
    }
  };


  const startEditing = (category) => {
    setEditingCategory(category);
    setUpdatedCategoryName(category.categoryName);
  };

  const cancelEditing = () => {
    setEditingCategory(null);
    setUpdatedCategoryName("");
  };


  const handleUpdateCategory = async () => {
    if (!updatedCategoryName.trim() || !editingCategory) return;

    try {
      const updated = await updateCategory(editingCategory.id, {
        categoryName: updatedCategoryName.trim(),
      });
      setCategories(
        categories.map((cat) => (cat.id === updated.id ? updated : cat))
      );
      cancelEditing();
    } catch (error) {
      console.error("Error updating category:", error);
    }
  };

  // Delete category
  const handleDeleteCategory = async (id) => {
    try {
      await deleteCategory(id);
      setCategories(categories.filter((cat) => cat.id !== id));
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  };

  if (categories.length === 0) return <p>No categories available</p>;

  return (
    <div>
      <h1>Categories</h1>

      <table style={{ margin: "0 auto", borderCollapse: "collapse", width: "80%" }}>
        <thead>
          <tr style={{ backgroundColor: "#6a0dad", color: "white" }}>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>ID</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Name</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>{category.id}</td>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                {editingCategory && editingCategory.id === category.id ? (
                  <input
                    type="text"
                    value={updatedCategoryName}
                    onChange={(e) => setUpdatedCategoryName(e.target.value)}
                  />
                ) : (
                  category.categoryName
                )}
              </td>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                {editingCategory && editingCategory.id === category.id ? (
                  <>
                    <button onClick={handleUpdateCategory} style={{ marginRight: "10px" }}>
                      Save
                    </button>
                    <button onClick={cancelEditing}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEditing(category)}
                      style={{ marginRight: "10px" }}
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDeleteCategory(category.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px" }}>
        <input
          type="text"
          placeholder="New category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          style={{ padding: "0.5rem", fontSize: "1rem", width: "200px" }}
        />
        <button onClick={handleCreateCategory} style={{ marginLeft: "10px" }}>
          Add Category
        </button>
      </div>
    </div>
  );
};

export default Categories;
