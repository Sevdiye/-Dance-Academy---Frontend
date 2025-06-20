import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Categories from "./pages/Categories";
import Login from "./pages/Login";
import Account from "./pages/Account";
import Users from "./pages/Users";
import DanceClasses from "./pages/DanceClasses";
import MyBookings from "./pages/MyBookings";
import RegisterPage from "./pages/Register";
import AccessDenied from "./pages/AccessDenied";
import ManageDanceClasses from "./pages/ManageDanceClasses";
import Notifications from "./pages/Notifications";
import Stats from "./pages/Stats";


import "./App.css";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import {
  fetchMemberships,
  createMembership,
  updateMembership,
  deleteMembership,
} from "./api/memberships";


function Home() {
  const { user } = useContext(AuthContext);
  const [memberships, setMemberships] = useState([]);
  const [newMembership, setNewMembership] = useState({ name: "", price: "" });
  const [editMembership, setEditMembership] = useState(null);

  useEffect(() => {
    const getData = async () => {
      const data = await fetchMemberships();
      setMemberships(data);
    };
    getData();
  }, []);

  const reloadMemberships = async () => {
    const data = await fetchMemberships();
    setMemberships(data);
  };

  const handleCreate = async () => {
    if (!newMembership.name || !newMembership.price) return;
    await createMembership(newMembership);
    setNewMembership({ name: "", price: "" });
    reloadMemberships();
  };

  const handleUpdate = async () => {
    if (!editMembership?.id) return;
    await updateMembership(editMembership.id, editMembership);
    setEditMembership(null);
    reloadMemberships();
  };

  const handleDelete = async (id) => {
    await deleteMembership(id);
    reloadMemberships();
  };


  return (
    <div className="home-container">
      <h2 className="welcome-msg">Welcome to the Dance Academy 🎵</h2>

      <div className="memberships">
        {memberships.length === 0 ? (
          <p>Loading memberships...</p>
        ) : (
          memberships.map((membership) => (
            <div className="membership-card" key={membership.id}>
              <h3>{membership.name}</h3>
              <p>{membership.price} €/month</p>
              {user?.userRole === "ADMIN" && (
                <>
                  <button onClick={() => setEditMembership(membership)}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(membership.id)}>
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {user?.userRole === "ADMIN" && (
        <div className="admin-controls">
          <h3>{editMembership ? "Edit Membership" : "Create New Membership"}</h3>

          <input
            type="text"
            placeholder="Name"
            value={editMembership ? editMembership.name : newMembership.name}
            onChange={(e) =>
              editMembership
                ? setEditMembership({ ...editMembership, name: e.target.value })
                : setNewMembership({ ...newMembership, name: e.target.value })
            }
          />
          <input
            type="number"
            placeholder="Price"
            value={editMembership ? editMembership.price : newMembership.price}
            onChange={(e) =>
              editMembership
                ? setEditMembership({ ...editMembership, price: e.target.value })
                : setNewMembership({ ...newMembership, price: e.target.value })
            }
          />
          <button onClick={editMembership ? handleUpdate : handleCreate}>
            {editMembership ? "Update" : "Create"}
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<RegisterPage />} />
            <Route path="/account" element={<Account />} />
            <Route path="/users" element={<Users />} />
            <Route path="/classes" element={<DanceClasses />} />
            <Route path="/my-bookings" element={<MyBookings/>}/>
            <Route path="/accessDenied" element={<AccessDenied/>}/>
            <Route path="/manageClasses" element={<ManageDanceClasses/>}/>
            <Route path="/notifications" element={<Notifications/>}/>
            <Route path="/stats" element={<Stats />} /> 
            
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;
