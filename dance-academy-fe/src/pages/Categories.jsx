import { useEffect, useState } from "react";
import { fetchCategories } from "../api/categories";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [updatedCategoryName, setUpdatedCategoryName] = useState("");

  useEffect(() => {
    const getCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    getCategories();
  }, []);

  const handleCreateCategory = async () => {
    if (!newCategory) return;

    console.log("Creating category:", newCategory);

    setCategories([...categories, { categoryName: newCategory }]);
    setNewCategory(""); 
  };

  const handleUpdateCategory = async () => {
    if (!updatedCategoryName || !editingCategory) return;

    console.log("Updating category:", updatedCategoryName);
    
    setCategories(
      categories.map((category) =>
        category.categoryName === editingCategory
          ? { categoryName: updatedCategoryName }
          : category
      )
    );
    setUpdatedCategoryName(""); 
    setEditingCategory(null); 
  };

  const handleDeleteCategory = async (categoryName) => {
    
    console.log("Deleting category:", categoryName);

    setCategories(categories.filter((category) => category.categoryName !== categoryName));
  };

  if (categories.length === 0) return <p>No categories available</p>;

  return (
    <div>
      <h1>Categories</h1>
      <ul>
        {categories.map((category, index) => (
          <li key={index} style={{ color: "black", fontSize: "1.2rem" }}>
            {category.categoryName}
            <button onClick={() => setEditingCategory(category.categoryName)}>Edit</button>
            <button onClick={() => handleDeleteCategory(category.categoryName)}>Delete</button>
          </li>
        ))}
      </ul>

      <div className="create-form">
        <input
          type="text"
          placeholder="New category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button onClick={handleCreateCategory}>Create</button>
      </div>

 
      {editingCategory && (
        <div className="update-form">
          <input
            type="text"
            value={updatedCategoryName}
            onChange={(e) => setUpdatedCategoryName(e.target.value)}
            placeholder="Update category"
          />
          <button onClick={handleUpdateCategory}>Update</button>
        </div>
      )}
    </div>
  );
};

export default Categories;
