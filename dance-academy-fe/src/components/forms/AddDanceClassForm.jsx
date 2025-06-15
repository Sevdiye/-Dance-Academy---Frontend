import React, { useState, useEffect } from "react";
import { createDanceClass } from "../api/classes";
import { fetchCategories } from "../api/categories";
import "./AddDanceClass.css";

const initialState = {
  name: "",
  categoryId: "",
  startTime: "",
  endTime: "",
  capacity: "",
};

function AddDanceClassForm({ onSuccess }) {
  const [form, setForm] = useState(initialState);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await fetchCategories();
        setCategories(cats);
      } catch (err) {
        setError("Failed to load categories.");
      }
    };
    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
    setMessage("");
  };

  const validate = () => {
    if (!form.name.trim()) return "Class name is required.";
    if (!form.categoryId) return "Category is required.";
    if (!form.startTime || !form.endTime) return "Start and end time are required.";
    if (new Date(form.endTime) <= new Date(form.startTime))
      return "End time must be after start time.";
    if (!form.capacity || isNaN(form.capacity) || Number(form.capacity) <= 0)
      return "Capacity must be a positive number.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    try {
      await createDanceClass({
        name: form.name,
        categoryId: form.categoryId,
        startTime: form.startTime,
        endTime: form.endTime,
        capacity: Number(form.capacity),
      });
      setMessage("Dance class created successfully!");
      setForm(initialState);
      if (onSuccess) onSuccess();
    } catch (err) {
      let msg = "Failed to create dance class.";
      if (err.response && typeof err.response.data === "string") {
        msg = err.response.data;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-dance-class-form-container">
      <form className="add-dance-class-form" onSubmit={handleSubmit}>
        <h2>Add New Dance Class</h2>
        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}
        <label>
          Class Name:
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Enter class name"
          />
        </label>
        <label>
          Category:
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start Time:
          <input
            type="datetime-local"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          End Time:
          <input
            type="datetime-local"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Capacity:
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            min="1"
            onChange={handleChange}
            required
            placeholder="Enter capacity"
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Add Class"}
        </button>
      </form>
    </div>
  );
}

export default AddDanceClassForm;
