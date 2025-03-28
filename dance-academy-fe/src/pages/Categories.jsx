import { useEffect, useState } from "react";
import { fetchCategories } from "../api/categories";  

const Categories = () => {
  const [categories, setCategories] = useState([]);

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

  if (categories.length === 0) return <p>No categories available</p>;

  return (
    <div>
      <h1>Categories</h1>
      <ul>
        {categories.map(({ id, name }) => (
          <li key={id}>{name}</li>
        ))}
      </ul>
    </div>
  );
};

export default Categories;
