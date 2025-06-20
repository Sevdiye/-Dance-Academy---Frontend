import React, { useEffect, useState } from 'react';
import {
  fetchDanceClasses,
  createDanceClass,
  updateDanceClass,
  fetchDanceClassById,
} from '../api/classes';
import { fetchCategories } from '../api/categories'; //
import TokenService from '../api/token';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import config from '../../config.json';
import axios from 'axios';

function ManageDanceClasses() {
  const [classes, setClasses] = useState([]);
  const [categories, setCategories] = useState([]); 
  const [editingClass, setEditingClass] = useState(null);
  const [newClass, setNewClass] = useState({
    name: '',
    description: '',
    categoryId: '', 
    startTime: '',
    endTime: '',
    capacity: 0,
  });

  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminAccess = () => {
      const token = TokenService.getAccessToken();
      if (!token) {
        navigate('/login');
        return;
      }
      const decoded = jwtDecode(token);
      if (!decoded.roles?.includes('ADMIN')) {
        navigate('/accessDenied');
      }
    };
    checkAdminAccess();
    loadClasses();
    loadCategories();
  }, [navigate]);

  const loadClasses = async () => {
    try {
      const data = await fetchDanceClasses();
      setClasses(data);
    } catch (err) {
      alert('Failed to load dance classes.');
    }
  };

const loadCategories = async () => {
  try {
    console.log("Fetching categories...");
    const data = await fetchCategories();
    console.log("Categories loaded:", data);
    setCategories(data);
  } catch (err) {
    console.error("Failed to load categories:", err);
    alert('Failed to load categories.');
  }
};

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createDanceClass(newClass);
      alert('Dance class created!');
      setNewClass({
        name: '',
        description: '',
        categoryId: '',
        startTime: '',
        endTime: '',
        capacity: 0,
      });
      loadClasses();
    } catch (err) {
      alert('Failed to create dance class.');
      console.error(err);
    }
  };

  const handleEdit = async (id) => {
    try {
      const data = await fetchDanceClassById(id);

      setEditingClass({
        ...data,
        categoryId: data.categoryId || '', 
      });
    } catch (err) {
      alert('Failed to load dance class for editing.');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = TokenService.getAccessToken();
      await axios.put(`${config.baseUrl}/dance-classes/${editingClass.id}`, editingClass, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      alert('Dance class updated!');
      setEditingClass(null);
      loadClasses();
    } catch (err) {
      alert('Failed to update dance class.');
    }
  };

  const handleCancelClass = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this class?')) return;
    try {
      const token = TokenService.getAccessToken();
      await axios.put(`${config.baseUrl}/dance-classes/${id}/cancel`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert('Dance class cancelled!');
      loadClasses();
    } catch (err) {
      alert('Failed to cancel dance class.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Admin - Manage Dance Classes</h2>

      <h3>Create New Dance Class</h3>
      <form onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Name"
          value={newClass.name}
          onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={newClass.description}
          onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
          required
        />

        {/* ✅ CATEGORY DROPDOWN */}
        <select
          value={newClass.categoryId}
          onChange={(e) => setNewClass({ ...newClass, categoryId: e.target.value })}
          required
        >
          <option value="">-- Select Category --</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          type="datetime-local"
          placeholder="Start Time"
          value={newClass.startTime}
          onChange={(e) => setNewClass({ ...newClass, startTime: e.target.value })}
          required
        />
        <input
          type="datetime-local"
          placeholder="End Time"
          value={newClass.endTime}
          onChange={(e) => setNewClass({ ...newClass, endTime: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Capacity"
          value={newClass.capacity}
          onChange={(e) => setNewClass({ ...newClass, capacity: parseInt(e.target.value) })}
          required
        />
        <button type="submit">Create</button>
      </form>

      {editingClass && (
        <>
          <h3>Edit Dance Class</h3>
          <form onSubmit={handleUpdate}>
            <input
              type="text"
              value={editingClass.name}
              onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
              required
            />
            <input
              type="text"
              value={editingClass.description}
              onChange={(e) => setEditingClass({ ...editingClass, description: e.target.value })}
              required
            />

            {/* ✅ CATEGORY DROPDOWN */}
            <select
              value={editingClass.categoryId}
              onChange={(e) => setEditingClass({ ...editingClass, categoryId: e.target.value })}
              required
            >
              <option value="">-- Select Category --</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              type="datetime-local"
              value={editingClass.startTime}
              onChange={(e) => setEditingClass({ ...editingClass, startTime: e.target.value })}
              required
            />
            <input
              type="datetime-local"
              value={editingClass.endTime}
              onChange={(e) => setEditingClass({ ...editingClass, endTime: e.target.value })}
              required
            />
            <input
              type="number"
              value={editingClass.capacity}
              onChange={(e) => setEditingClass({ ...editingClass, capacity: parseInt(e.target.value) })}
              required
            />
            <button type="submit">Update</button>
            <button type="button" onClick={() => setEditingClass(null)}>Cancel</button>
          </form>
        </>
      )}

      <h3>All Dance Classes</h3>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Start</th>
            <th>End</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {classes.map(c => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.categoryName}</td> {/* Assuming backend returns name for display */}
              <td>{new Date(c.startTime).toLocaleString()}</td>
              <td>{new Date(c.endTime).toLocaleString()}</td>
              <td>{c.capacity}</td>
              <td>{c.cancelled ? 'Cancelled' : 'Active'}</td>
              <td>
                <button onClick={() => handleEdit(c.id)}>Edit</button>
                {!c.cancelled && <button onClick={() => handleCancelClass(c.id)}>Cancel</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ManageDanceClasses;
