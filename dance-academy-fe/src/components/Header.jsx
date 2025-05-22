import React, { useContext, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";
import { AuthContext } from "../context/AuthContext";

const Header = () => {
  const { claims, signOut } = useContext(AuthContext);
  return (
    <header className="main-header">

      <nav className="nav-left">

        <NavLink to="/">Home</NavLink>

        {claims ? (
          <div>
            {claims.roles.includes("ADMIN") ? (
              <div>
                <NavLink to="/users" style={{ marginRight: "12px" }}>Users</NavLink>
                <NavLink to="/categories">Category</NavLink>
              </div>

            ) : (null)
            }
            {claims.roles.includes("STUDENT") ? (
              <NavLink to="/classes" style={{ marginRight: "12px" }}>Classes</NavLink>
            ) :
              claims.roles.includes("ADMIN") ? (
                <NavLink to="/addClasses" style={{ marginRight: "12px" }}>Classes</NavLink>
              ) : (null)
            }
            <NavLink to="/account" style={{ marginRight: "12px" }}>Account</NavLink> {/* add bookings */}
            <NavLink to="/login">
              <button onClick={signOut}>
                Log Out
              </button>
            </NavLink>
          </div>
        ) : (
          <div>
            <NavLink to="/login" style={{ marginRight: "12px" }}>Login</NavLink>

            <NavLink to="/signup">Sign up</NavLink>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
