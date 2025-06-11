import React, { useState, useEffect, useContext } from "react";

import { AuthContext } from "../context/AuthContext";
import { createDanceClass,
  fetchDanceClasses,
  deleteDanceClass,
  updateDanceClass,
  bookDanceClass } from "../api/classes";
  import { fetchCategories } from "../api/categories";

import { useNavigate } from "react-router-dom";
import TokenService from "../api/token";
import { jwtDecode } from "jwt-decode";

function AddDanceClasses() {
  const [classes, setClasses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newClass, setNewClass] = useState({
    name: '',
    startTime: '',
    endTime: '',
    capacity: '',
    categoryId: ''
  });
  const { claims } = useContext(AuthContext); 
  const userId = TokenService.getClaims()?.userId;

  const navigate = useNavigate(); 

  useEffect(() => {
    const checkUserAccess = () => {
      const token = TokenService.getAccessToken();

      if (!token) {
        navigate('/login');
        return;
      }

      const decodedToken = jwtDecode(token);
      const currentTime = Date.now() / 1000;

      if (decodedToken.exp < currentTime) {
        TokenService.clear();
        navigate('/login');
        return;
      }

      if (!decodedToken.roles?.includes("STUDENT") && !decodedToken.roles?.includes("ADMIN")) {
        navigate('/accessDenied');
        return;
      }
    };

    checkUserAccess();

    const loadInitialData = async () => {
      try {
        const [classData, categoryData] = await Promise.all([
          fetchDanceClasses(),
          fetchCategories()
        ]);
        setClasses(classData);
        setCategories(categoryData);
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    };

    loadInitialData();
  }, []);

  const handleBooking = async (danceClassId) => {
    if (!userId) {
      alert('You need to be logged in to book a class.');
      return;
    }

    try {
      await bookDanceClass(userId, danceClassId);
      alert('Successfully booked the class!');
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Failed to book the class.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewClass(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddClass = async (e) => {
    e.preventDefault();

    try {
      const formattedData = {
        ...newClass,
        capacity: parseInt(newClass.capacity),
        categoryId: parseInt(newClass.categoryId),
        startTime: new Date(newClass.startTime).toISOString(),
        endTime: new Date(newClass.endTime).toISOString()
      };

      await createDanceClass(formattedData);
      alert("Class added successfully!");
      setNewClass({ name: '', startTime: '', endTime: '', capacity: '', categoryId: '' });

      const updatedClasses = await fetchDanceClasses();
      setClasses(updatedClasses);
    } catch (error) {
      alert("Failed to add class.");
    }
  };

  const handleDeleteClass = async (id) => {
    try {
      await deleteDanceClass(id);
      const updated = await fetchDanceClasses();
      setClasses(updated);
    } catch (error) {
      alert("Failed to delete class.");
    }
  };

  const handleUpdateClass = async (updatedClass) => {
    try {
      await updateDanceClass(updatedClass.id, updatedClass);
      const updated = await fetchDanceClasses();
      setClasses(updated);
    } catch (error) {
      alert("Failed to update class.");
    }
  };

  return (
    <div>
      {/* <h2>Available Dance Classes</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Capacity</th>
            <th>Book</th>
          </tr>
        </thead>
        <tbody>
          {classes.length === 0 ? (
            <tr><td colSpan="6">Loading classes...</td></tr>
          ) : (
            classes.map(danceClass => (
              <tr key={danceClass.id}>
                <td>{danceClass.name}</td>
                <td>{danceClass.categoryName}</td>
                <td>{new Date(danceClass.startTime).toLocaleString()}</td>
                <td>{new Date(danceClass.endTime).toLocaleString()}</td>
                <td>{danceClass.capacity}</td>
                <td>
                  <button onClick={() => handleBooking(danceClass.id)}>Book</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <hr /> */}
      <h3>Add New Dance Class</h3>
      <form onSubmit={handleAddClass}>
        <input type="text" name="name" placeholder="Name" value={newClass.name} onChange={handleInputChange} required />
        <input type="datetime-local" name="startTime" value={newClass.startTime} onChange={handleInputChange} required />
        <input type="datetime-local" name="endTime" value={newClass.endTime} onChange={handleInputChange} required />
        <input type="number" name="capacity" placeholder="Capacity" value={newClass.capacity} onChange={handleInputChange} required />
        <select name="categoryId" value={newClass.categoryId} onChange={handleInputChange} required>
          <option value="">Select Category</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <button type="submit">Add Class</button>
      </form>

      <hr />
      <h3>Manage All Dance Classes</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Start</th>
            <th>End</th>
            <th>Capacity</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {classes.map(d => (
            <tr key={d.id}>
              <td><input defaultValue={d.name} onBlur={(e) => handleUpdateClass({ ...d, name: e.target.value })} /></td>
              <td><input type="datetime-local" defaultValue={d.startTime.slice(0, 16)} onBlur={(e) => handleUpdateClass({ ...d, startTime: new Date(e.target.value).toISOString() })} /></td>
              <td><input type="datetime-local" defaultValue={d.endTime.slice(0, 16)} onBlur={(e) => handleUpdateClass({ ...d, endTime: new Date(e.target.value).toISOString() })} /></td>
              <td><input type="number" defaultValue={d.capacity} onBlur={(e) => handleUpdateClass({ ...d, capacity: parseInt(e.target.value) })} /></td>
              <td>{d.categoryName}</td>
              <td><button onClick={() => handleDeleteClass(d.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AddDanceClasses;

